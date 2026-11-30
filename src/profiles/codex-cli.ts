/**
 * Codex's OAuth profile (CLI, app, and IDE extension — one MCP client), transcribed from the Codex
 * MCP guide, its live Client ID Metadata Document, and the tagged source the guide leaves out.
 *
 * **Its own profile, not a variant of ChatGPT's** (MCT02). Both are OpenAI's, and they disagree on
 * everything a server sees: ChatGPT is a hosted confidential client signing `private_key_jwt` with a
 * per-connection HTTPS callback; Codex is a native public client on a loopback port. It is closer to
 * Claude Code in shape and differs from it on scope selection, which is where a server tuned for one
 * native client fails the other.
 *
 * **What this profile drives, and what it does not.** Codex elects CIMD only when the authorization
 * server advertises both `client_id_metadata_document_supported` and the `none` token-endpoint
 * method; otherwise it registers dynamically. And it presents the shared document with the shared
 * `/callback` only when the server advertises RFC 9207 issuer identification; otherwise it presents
 * a server-specific document at `https://chatgpt.com/oauth/codex/<callback_id>/client.json`, whose
 * contents OpenAI does not publish. This profile is the shared form. A server that does not qualify
 * for it is told so, and is not driven through a document nobody can transcribe.
 */

import { VENDOR } from "../harness/specifications.js";
import {
  wellKnownInsertion,
  type VendorProfile,
} from "../harness/vendor-profile.js";

/** The two loopback hosts Codex's metadata document declares, portless. */
export const CODEX_LOOPBACK_HOSTS = ["127.0.0.1", "localhost"] as const;

/** A plausible ephemeral port for one login; the value is meant to be arbitrary. */
export const CODEX_SESSION_PORT = 49823;

/**
 * The redirect URI a Codex login sends on the shared-callback path.
 *
 * Codex binds `127.0.0.1` by default; `localhost` is the other host its document declares.
 */
export function codexRedirectUri(
  host: (typeof CODEX_LOOPBACK_HOSTS)[number] = "127.0.0.1",
  port: number = CODEX_SESSION_PORT,
): string {
  return `http://${host}:${port}/callback`;
}

/** Where the harness publishes Codex's metadata document. */
const CLIENT_METADATA_PATH = "/codex/oauth/client.json";

/**
 * Codex's Client ID Metadata Document as published, rehosted at the harness origin.
 *
 * Field for field from <https://chatgpt.com/oauth/codex/client.json>, retrieved 2026-11-30.
 * `client_id` necessarily names the harness URL instead — in CIMD the identifier IS the URL the
 * document is served from, and a server is required to check the document is self-referential.
 * The `redirect_uris` are portless in the published document; the port is supplied per login and
 * matched per RFC 8252 §7.3.
 *
 * @param clientIdUrl - The URL this document will be served from.
 * @returns The document to publish.
 */
export function codexClientMetadata(
  clientIdUrl: string,
): Readonly<Record<string, unknown>> {
  return Object.freeze({
    client_id: clientIdUrl,
    client_uri: "https://chatgpt.com/codex",
    application_type: "native",
    redirect_uris: ["http://127.0.0.1/callback", "http://localhost/callback"],
    token_endpoint_auth_method: "none",
    token_endpoint_auth_methods_supported: ["none"],
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
    client_name: "Codex",
    logo_uri: "https://persistent.oaistatic.com/sonic/misc/openai-logo.png",
  });
}

/**
 * Codex's profile.
 *
 * @param clientMetadataUrl - Where the harness serves the metadata document.
 * @param options - The scopes a user configured for the server entry, and the login's loopback
 *   host and port.
 * @returns The profile.
 */
export function codexCliProfile(
  clientMetadataUrl: string,
  options: {
    /** Scopes configured for the server entry; when present they are sent as given. */
    readonly configuredScopes?: string;
    readonly loopbackHost?: (typeof CODEX_LOOPBACK_HOSTS)[number];
    readonly loopbackPort?: number;
  } = {},
): VendorProfile {
  return {
    id: "codex-cli",
    displayName: "Codex (CLI / app / IDE extension)",
    documentation: VENDOR.OPENAI_CODEX_OAUTH,
    verifiedAgainst:
      "Codex MCP guide and the live Codex CIMD, read 2026-11-30; scope selection, `resource`, " +
      "callback host and discovery order read from `openai/codex` at `rust-v0.172.0` and the " +
      "`rmcp` revision it pins",

    registration: "client_id_metadata_document",
    redirectUri: codexRedirectUri(
      options.loopbackHost ?? "127.0.0.1",
      options.loopbackPort ?? CODEX_SESSION_PORT,
    ),
    clientMetadata: codexClientMetadata(clientMetadataUrl),
    clientMetadataPath: CLIENT_METADATA_PATH,

    // A public client on PKCE, and only that: the document lists `none` alone.
    tokenEndpointAuthMethod: "none",

    // Always — the discovered protected-resource identifier, or the server URL without one.
    sendsResourceParameter: true,
    sendsStateParameter: true,
    appendsOfflineAccessFromAuthorizationServerMetadata: true,

    /**
     * Codex's ladder for a first login.
     *
     * 1. Scopes configured for the server entry, sent as given;
     * 2. otherwise the **union** of the challenge's `scope` and the protected-resource
     *    `scopes_supported` — accumulated, not chosen between;
     * 3. otherwise the authorization server's whole `scopes_supported`.
     *
     * `offline_access` is appended when the authorization server lists it and anything was selected.
     */
    selectScope(inputs) {
      const challenged = inputs.challengeScope?.split(" ").filter(Boolean) ?? [];
      const selected = options.configuredScopes
        ? options.configuredScopes.split(" ").filter(Boolean)
        : [...new Set([...challenged, ...inputs.protectedResourceScopes])];
      const base = selected.length > 0 ? selected : [...inputs.authorizationServerScopes];
      if (
        base.length > 0 &&
        inputs.authorizationServerScopes.includes("offline_access") &&
        !base.includes("offline_access")
      ) {
        base.push("offline_access");
      }
      return base.length > 0 ? base.join(" ") : undefined;
    },

    authorizationServerProbeOrder(issuer) {
      const parsed = new URL(issuer);
      const path = parsed.pathname.replace(/^\/+|\/+$/g, "");
      if (!path) {
        return [
          wellKnownInsertion(issuer, "oauth-authorization-server"),
          wellKnownInsertion(issuer, "openid-configuration"),
        ];
      }
      return [
        wellKnownInsertion(issuer, "oauth-authorization-server"),
        wellKnownInsertion(issuer, "openid-configuration"),
        `${parsed.origin}/${path}/.well-known/openid-configuration`,
        `${parsed.origin}/.well-known/oauth-authorization-server`,
      ];
    },

    protectedResourceProbeOrder(mcpServerUrl) {
      const parsed = new URL(mcpServerUrl);
      const path = parsed.pathname.replace(/^\/+|\/+$/g, "");
      const root = `${parsed.origin}/.well-known/oauth-protected-resource`;
      if (!path) return [root];
      return [
        wellKnownInsertion(mcpServerUrl, "oauth-protected-resource"),
        `${parsed.origin}/${path}/.well-known/oauth-protected-resource`,
        root,
      ];
    },
  };
}
