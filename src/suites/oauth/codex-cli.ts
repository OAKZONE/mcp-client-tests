/**
 * Vendor conformance: Codex (CLI, app, and IDE extension).
 *
 * Profile: `profiles/codex-cli.ts`, which says why this surface is not folded into ChatGPT's.
 *
 * **What is asserted here is what is different about Codex**, not the protocol spine the hosted
 * suites already exercise in full:
 *
 * - which metadata document it presents depends on two things the server advertises, and the
 *   documented one is presented only when both are there;
 * - a loopback redirect on a port that changes every login, on either host its document declares;
 * - a first request whose scope is the *union* of the challenge and the protected-resource metadata.
 *
 * A server that does not qualify for the documented path is not failed for it: dynamic registration
 * and a server-specific document are both things Codex does. The suite says which one this server
 * will get, and skips what it cannot drive.
 */

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { advise, reportAdvisories } from "../../harness/advisory.js";
import {
  deploymentMcpUrl,
  edgeTargetFor,
  readRunningDeployment,
  type RunningDeployment,
} from "../../harness/deployment.js";
import type { AccountHolder, McpTestTarget } from "../../target.js";
import { connectDocumentHost, type DocumentPublisher } from "../../harness/document-host.js";
import type { EdgeTarget } from "../../harness/edge-transport.js";
import {
  assertDeploymentIsServing,
  consentControls,
  completeAuthorization,
  discoverDeployment,
  openOAuthSession,
  publishClientMetadata,
  runAuthorizationLeg,
  selectedScope,
  type DiscoveredDeployment,
} from "../../harness/flow.js";
import { buildAuthorizationRequest, type OAuthSession } from "../../harness/oauth-client.js";
import { IETF, VENDOR, cite } from "../../harness/specifications.js";
import {
  CODEX_LOOPBACK_HOSTS,
  codexCliProfile,
  codexRedirectUri,
} from "../../profiles/codex-cli.js";
import type { VendorProfile } from "../../harness/vendor-profile.js";

const SUITE_ID = "codex-cli";

/** The scope this suite's advisories are collected and printed under. */
const SCOPE = "Codex connector conformance";

/** Where the harness serves Codex's metadata document. */
const METADATA_PATH = "/codex/oauth/client.json";

/**
 * Register this surface's conformance suite against one target.
 *
 * Skipped unless the target declares the authorization capability, because every assertion below
 * drives an authorization-code flow.
 *
 * @param mcpTarget - The MCP server under test.
 */
export function defineCodexCliSuite(mcpTarget: McpTestTarget): void {
describe.skipIf(!mcpTarget.authorization)(SCOPE, () => {
  let deployment: RunningDeployment;
  let target: EdgeTarget;
  let documents: DocumentPublisher;
  let profile: VendorProfile;
  let holder: AccountHolder;
  let serverUrl: string;
  let discovered: DiscoveredDeployment;
  let session: OAuthSession;
  /** Why Codex would not present the documented metadata document here, when it would not. */
  let notDriven: string | undefined;

  // The callback body runs at collection time even when skipped, so a target without the capability
  // must not be dereferenced here. The placeholder is never read: every test inside is skipped.
  const authorization =
    mcpTarget.authorization ?? ({} as NonNullable<McpTestTarget["authorization"]>);

  /** Authorize once along the path Codex takes, with the scope it would select. */
  async function authorize(sessionProfile: VendorProfile = profile) {
    const pending = await buildAuthorizationRequest(discovered.as, sessionProfile, {
      clientId: session.client.client_id,
      scope: selectedScope(sessionProfile, discovered),
      resource: String(discovered.protectedResource.resource),
    });
    return runAuthorizationLeg({
      target,
      authorizationUrl: pending.url,
      sessionCookieName: holder.sessionCookieName,
      sessionCookieValue: holder.sessionCookieValue,
      ...consentControls(authorization),
    });
  }

  beforeAll(async () => {
    deployment = readRunningDeployment(mcpTarget.id);
    target = edgeTargetFor(deployment);
    documents = connectDocumentHost(
      deployment.documentOrigin!,
      deployment.documentControlOrigin!,
    );
    serverUrl = deploymentMcpUrl(deployment);
    holder = await authorization.createAccountHolder(SUITE_ID);

    await assertDeploymentIsServing(target, serverUrl);

    profile = codexCliProfile(documents.url(METADATA_PATH));
    const clientId = await publishClientMetadata(documents, profile);
    discovered = await discoverDeployment(target, profile, serverUrl);
    session = openOAuthSession(discovered, profile, clientId);

    const as = discovered.as as Record<string, unknown>;
    const methods = Array.isArray(as.token_endpoint_auth_methods_supported)
      ? (as.token_endpoint_auth_methods_supported as unknown[])
      : [];
    const electsCimd =
      as.client_id_metadata_document_supported === true && methods.includes("none");
    const issuerBound = as.authorization_response_iss_parameter_supported === true;

    if (!electsCimd) {
      notDriven = "the authorization server does not advertise both CIMD and the `none` method";
      advise(SCOPE, {
        subject: "how Codex will register",
        finding:
          "the authorization-server metadata does not advertise both " +
          "`client_id_metadata_document_supported: true` and `none` among " +
          "`token_endpoint_auth_methods_supported`",
        consequence:
          "Codex then registers dynamically on every login instead of presenting its metadata " +
          "document — which works where dynamic registration is offered, and leaves a new client " +
          "registration behind each time. This suite drives the metadata-document path only, so " +
          "its flow tests were skipped.",
        source: VENDOR.OPENAI_CODEX_OAUTH,
      });
    } else if (!issuerBound) {
      notDriven = "the authorization server does not advertise RFC 9207 issuer identification";
      advise(SCOPE, {
        subject: "which Codex document this server gets",
        finding:
          "the authorization-server metadata does not advertise " +
          "`authorization_response_iss_parameter_supported`",
        consequence:
          "Without issuer identification Codex presents a server-specific metadata document and a " +
          "`/callback/<callback_id>` redirect instead of its shared document and `/callback`. " +
          "OpenAI does not publish that document's contents, so this suite does not drive it. " +
          "Emitting `iss` puts every Codex user on the documented path.",
        source: VENDOR.OPENAI_CODEX_OAUTH,
      });
    }
  }, 120_000);

  afterAll(async () => {
    reportAdvisories(SCOPE);
    await authorization.clearAccountHolders(SUITE_ID);
  });

  describe("the loopback redirect", () => {
    it.for(CODEX_LOOPBACK_HOSTS)(
      "authorizes a login bound to an ephemeral port on %s",
      async (host, context) => {
        if (notDriven) context.skip(notDriven);
        const leg = await authorize({ ...profile, redirectUri: codexRedirectUri(host) });

        expect(
          leg.callbackUrl,
          cite(
            IETF.NATIVE_LOOPBACK_PORT_AGNOSTIC,
            "For a loopback redirect URI the authorization server MUST allow any port at the time " +
              "of the request. Codex's metadata document declares `http://127.0.0.1/callback` and " +
              "`http://localhost/callback` with no port, and each login binds a fresh one — so a " +
              "server matching the string exactly can never authorize Codex at all.",
          ),
        ).toContain("code=");
      },
    );

    it("authorizes a second login on a different port without re-registration", async (context) => {
      if (notDriven) context.skip(notDriven);
      const leg = await authorize({ ...profile, redirectUri: codexRedirectUri("127.0.0.1", 61207) });

      expect(
        leg.callbackUrl,
        cite(
          IETF.NATIVE_LOOPBACK_PORT_AGNOSTIC,
          "Port-agnostic matching is per request, not a value learned once: Codex asks the " +
            "operating system for a free port on every login.",
        ),
      ).toContain("code=");
    });
  });

  describe("scope selection", () => {
    it("authorizes the union of challenged and published scopes Codex requests first", async (context) => {
      if (notDriven) context.skip(notDriven);
      // Codex does not choose between the challenge and the protected-resource metadata the way
      // Claude Code does; it requests both at once. A server that grants only the narrower of the
      // two, or refuses a combination it advertised piecemeal, fails here and not for Claude Code.
      const completed = await completeAuthorization({
        target,
        profile,
        discovered,
        session,
        resource: String(discovered.protectedResource.resource),
        scope: selectedScope(profile, discovered),
        sessionCookieName: holder.sessionCookieName,
        sessionCookieValue: holder.sessionCookieValue,
        ...consentControls(authorization),
      });

      expect(
        completed.tokens.access_token,
        cite(
          VENDOR.OPENAI_CODEX_OAUTH_SOURCE,
          "With no scopes configured, Codex's first request is the union of the `401` challenge's " +
            "`scope` and the protected-resource `scopes_supported`, falling back to the " +
            "authorization server's whole catalogue only when both are empty, with " +
            "`offline_access` appended when the authorization server lists it. Every scope in that " +
            "request is one the server itself advertised.",
        ),
      ).toBeTypeOf("string");

      if (typeof completed.tokens.refresh_token !== "string") {
        advise(SCOPE, {
          subject: "refresh",
          finding: "the token response carried no refresh token",
          consequence:
            "Codex refreshes on its own and asks a person to sign in again only when refresh " +
            "fails. Without a refresh token every expiry is that failure — a browser round trip, " +
            "and a stalled run for any unattended Codex job.",
          source: VENDOR.OPENAI_CODEX_OAUTH,
          relation: "reports",
        });
      }
    });
  });

  describe("issuer identification", () => {
    it("returns the recorded issuer on the authorization response it advertises", async (context) => {
      if (notDriven) context.skip(notDriven);
      // Reaching this test means the server advertised issuer identification, which is what put
      // Codex on its shared document and `/callback` path in the first place.
      const leg = await authorize();

      expect(
        new URL(leg.callbackUrl).searchParams.get("iss"),
        cite(
          IETF.ISS_RESPONSE_PARAMETER,
          "An authorization server advertising `authorization_response_iss_parameter_supported` " +
            "MUST return `iss` on the authorization response, equal to the issuer the client " +
            "recorded. For Codex the advertisement is what selects its shared metadata document " +
            "and `/callback`, so advertising it without returning it puts every Codex login on a " +
            "path that then fails issuer validation.",
        ),
      ).toBe(discovered.as.issuer);
    });
  });
});
}
