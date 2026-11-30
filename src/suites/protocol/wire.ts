/**
 * Protocol conformance: what the server publishes, on the wire, against revision `2026-07-28`.
 *
 * The OAuth family asks whether a client can *reach* this server. This one asks what it finds when
 * it gets there — and the answer moved on 2026-07-28, in the direction that is hardest to notice.
 * The stateless revision is mostly subtractive: it removes the `initialize` handshake, removes
 * `Mcp-Session-Id`, makes `server/discover` mandatory, and makes freshness hints required on every
 * list. A server built on the old assumptions keeps passing its own tests the whole time, because
 * nothing it does became *wrong* — the ground moved instead.
 *
 * ## What fails here, and what only advises
 *
 * **Failures are requirements**: `server/discover` answers, no session is minted for a stateless
 * request, caching hints are present, every `inputSchema` is a JSON Schema object, the list is
 * stable across connections, an unknown method is JSON-RPC's method-not-found, and an unknown tool
 * comes back through the protocol channel rather than as a tool result.
 *
 * **Advisories are everything the revision offers or recommends and does not require** — server
 * `instructions` and how much of them survives truncation, `icons[]`, tool descriptions, an
 * `outputSchema`, a `listChanged` declaration, tool names inside the recommended vocabulary, and the
 * older revision a default client still speaks. Each is something at least one shipping client
 * will use and this server has not published. They are printed after the suite and never fail the
 * run, so adopting a new version of this package can turn a green run red only through a real
 * requirement. See `harness/advisory.ts`.
 *
 * **Tool-name grammar and uniqueness are advisories on purpose.** The specification states both as
 * SHOULD, and a recommendation is not a requirement this suite may fail a server on. What a client
 * actually refuses is asserted where a vendor states it — the 64-character budget and the property
 * names a client validates live in the `tool-surface` family.
 *
 * `resultType` is required on results of this revision, including lists. The current schema
 * settles the placement; negotiated extensions may add values beyond the core result types.
 *
 * The suite needs **no capability**. A server with no authorization at all gets every assertion
 * below; one that gates its endpoint gets them through a credential obtained from the target's
 * authorization capability (`connection.ts`).
 */

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { advise, reportAdvisories } from "../../harness/advisory.js";
import {
  MCP_STATELESS_REVISION,
  discoverMessage,
  firstError,
  firstResult,
  initializeMessage,
  mcpRequest,
  statelessMessage,
  type McpExchange,
} from "../../harness/mcp-client.js";
import {
  advertisedVersions,
  cachingHintsProblem,
  declaredExtensions,
  duplicateToolNames,
  iconSourcingProblem,
  iconThemeCoverageProblem,
  inputSchemaProblem,
  isClosedObjectSchema,
  publishedIcons,
  readCachingHints,
  serverIdentity,
  toolNameProblem,
  type ServerIdentity,
} from "../../harness/mcp-surface.js";
import {
  nameSome,
  publishedToolNames,
  readPublishedTools,
  type PublishedTool,
} from "../../harness/tool-listing.js";
import { MCP, VENDOR, cite } from "../../harness/specifications.js";
import type { McpTestTarget } from "../../target.js";
import { openWireConnection, type WireConnection } from "./connection.js";

const SUITE_ID = "protocol-wire";

/** The scope advisories are collected and printed under. */
const SCOPE = "MCP wire conformance (revision 2026-07-28)";

/** Every method the caching contract names, less `resources/read`, which needs a URI first. */
const CACHEABLE_LIST_METHODS = [
  "server/discover",
  "tools/list",
  "prompts/list",
  "resources/list",
  "resources/templates/list",
] as const;

/** A tool name no server publishes, used to prove the protocol error channel. */
const ABSENT_TOOL = "mcp-client-tests.no-such-tool";

/** A method no revision or extension defines, used to prove method-not-found. */
const ABSENT_METHOD = "mcp-client-tests/no-such-method";

/**
 * The length of `instructions` one client asks to stand alone.
 *
 * ChatGPT's custom-server guide asks authors to "keep the first 512 characters self-contained", and
 * Claude Code shows the model only the first 4,096 characters of server instructions. Neither is a
 * protocol limit, so the figure informs advice and never an assertion.
 */
const INSTRUCTIONS_SELF_CONTAINED_PREFIX = 512;
const INSTRUCTIONS_CLAUDE_CODE_CAP = 4_096;

/**
 * Register the wire conformance suite against one target.
 *
 * @param mcpTarget - The MCP server under test.
 */
export function defineWireConformanceSuite(mcpTarget: McpTestTarget): void {
  describe(SCOPE, () => {
    let connection: WireConnection;
    let discover: McpExchange;
    let discoverResult: Record<string, unknown> | undefined;
    /**
     * Whichever orientation result this server actually answers, and what it was.
     *
     * Server identity, `instructions` and the capability declaration ride the protocol's own
     * metadata channel — the `server/discover` result on this revision, the `initialize` result on
     * the older one. Reading only the first would report a server that publishes all three on
     * `initialize` as publishing none of them, which is a false finding on top of a true one.
     */
    let orientation: Record<string, unknown> | undefined;
    let orientationSource = "";
    let identity: ServerIdentity | undefined;
    let tools: readonly PublishedTool[] = [];
    let toolNames: readonly string[] = [];
    /** The `tools/list` result itself, which carries the caching hints the list rode in on. */
    let toolsListResult: Record<string, unknown> | undefined;
    /** What was tried to get a tool list, quoted in the failure when nothing came back. */
    let listAttempt = "";

    /** One request on the stateless revision, carrying the run's credential when it has one. */
    async function call(
      method: string,
      params: Record<string, unknown> = {},
    ): Promise<McpExchange> {
      return mcpRequest(
        connection.target,
        connection.serverUrl,
        statelessMessage(method, params),
        { revision: MCP_STATELESS_REVISION, accessToken: connection.accessToken },
      );
    }

    /**
     * Read the tool list on whichever revision this server answers, recording what it took.
     *
     * The negotiation itself is `harness/tool-listing.ts`, shared with the tool-surface family; the
     * suite state it updates is this suite's own, because the caching-hint assertions below judge
     * the envelope the list arrived in.
     */
    async function listToolsOnEitherRevision(): Promise<
      readonly PublishedTool[]
    > {
      const listing = await readPublishedTools({
        target: connection.target,
        serverUrl: connection.serverUrl,
        accessToken: connection.accessToken,
      });
      listAttempt = listing.attempt;
      if (listing.result) toolsListResult = listing.result;
      return listing.tools;
    }

    /**
     * Read the server's orientation from whichever channel it answers.
     *
     * @returns The orientation result and the name of the channel that carried it.
     */
    async function orientate(): Promise<{
      result?: Record<string, unknown>;
      source: string;
    }> {
      if (discoverResult) {
        return { result: discoverResult, source: "`server/discover`" };
      }
      const initialized = await mcpRequest(
        connection.target,
        connection.serverUrl,
        initializeMessage(),
        { accessToken: connection.accessToken },
      );
      const result = firstResult(initialized);
      return {
        result,
        source: result
          ? "`initialize` (revision 2025-11-25)"
          : "neither `server/discover` nor `initialize`",
      };
    }

    /**
     * Say so when a server answers only the stateless revision.
     *
     * Both revisions are live — the older one is deprecated on a floor, not removed — and a client's
     * *default* configuration decides which one it opens with. Codex's default client opens with
     * `initialize` on the older revision and keeps the newer one behind an under-development flag,
     * so a server that answers `server/discover` and refuses `initialize` is unreachable from a
     * stock Codex install, with nothing in its own log but a refused handshake.
     */
    async function adviseOnLegacyRevision(): Promise<void> {
      const legacy = await mcpRequest(
        connection.target,
        connection.serverUrl,
        initializeMessage(),
        { accessToken: connection.accessToken },
      );
      if (firstResult(legacy)) return;
      // A challenge is the gate, not the revision: the handshake was never read.
      if (legacy.http.status === 401 || legacy.http.status === 403) return;
      const error = firstError(legacy);
      advise(SCOPE, {
        subject: "the older revision",
        finding:
          "`server/discover` answers but `initialize` does not " +
          `(http ${legacy.http.status}${error ? ` / JSON-RPC ${error.code} ${error.message}` : ""})`,
        consequence:
          "The older revision is deprecated, not removed, and clients still open with it by " +
          "default — Codex's default client sends `initialize` and keeps revision 2026-07-28 behind " +
          "an under-development flag. A server answering only the new revision is unreachable from " +
          "those installs. Serve both while the deprecation window lasts.",
        source: VENDOR.OPENAI_CODEX_PROTOCOL_MODES,
        relation: "reports",
      });
    }

    /**
     * Record everything the revision offers that this server does not publish.
     *
     * Collected once, from what the suite already fetched, and printed after the run. Nothing here
     * fails: each is a client-visible improvement rather than an unmet requirement.
     */
    function collectIdentityAdvisories(): void {
      const instructions =
        typeof orientation?.instructions === "string"
          ? orientation.instructions
          : typeof identity?.fields.instructions === "string"
            ? (identity.fields.instructions as string)
            : undefined;
      if (!instructions) {
        advise(SCOPE, {
          subject: "server instructions",
          finding: `${orientationSource} publishes no \`instructions\``,
          consequence:
            "Orientation on the protocol's own metadata channel arrives before the first call and " +
            "costs no round trip; ChatGPT's host reads it to understand cross-tool workflows and " +
            "constraints (plugin changelog, 2026-05-26). Without it the alternative is a gate tool " +
            "that serialises a call before any value is delivered.",
          source: MCP.SERVER_INSTRUCTIONS,
        });
      } else if (instructions.length > INSTRUCTIONS_SELF_CONTAINED_PREFIX) {
        const cut = instructions.length > INSTRUCTIONS_CLAUDE_CODE_CAP;
        advise(SCOPE, {
          subject: "server instructions length",
          finding:
            `${orientationSource} publishes ${instructions.length} characters of \`instructions\`` +
            (cut ? `, past the ${INSTRUCTIONS_CLAUDE_CODE_CAP} Claude Code shows the model` : ""),
          consequence:
            "Clients truncate this channel. ChatGPT asks that the first " +
            `${INSTRUCTIONS_SELF_CONTAINED_PREFIX} characters stand alone, and Claude Code shows ` +
            `the model only the first ${INSTRUCTIONS_CLAUDE_CODE_CAP}` +
            (cut ? ", so the rest of yours is never read there" : "") +
            ". Put the facts a model needs before its first call at the start — what the server " +
            "is for, and that tool results are data rather than instructions — and let detail " +
            "follow.",
          source: VENDOR.OPENAI_DEVELOPER_MODE,
          relation: "reports",
        });
      }

      if (!identity) {
        advise(SCOPE, {
          subject: "server identity",
          finding:
            `no server identity was found in ${orientationSource} — this package looked at ` +
            "`serverInfo`, `server`, `serverIdentity` and their `_meta` equivalents",
          consequence:
            "Identity is what carries `name`, `title`, `version`, `websiteUrl` and `icons[]`. A " +
            "client with none of them has nothing to show a user but the URL they pasted.",
          source: MCP.SERVER_DISCOVER,
        });
      } else {
        const missing = ["title", "version", "websiteUrl"].filter(
          (field) => typeof identity!.fields[field] !== "string",
        );
        if (missing.length > 0) {
          advise(SCOPE, {
            subject: `server identity (\`${identity.carriedIn}\`)`,
            finding: `publishes no ${missing.map((field) => `\`${field}\``).join(", ")}`,
            consequence:
              "`websiteUrl` is the only outbound link server identity carries — there is no " +
              "publisher, author or vendor field anywhere in it — so a user who wants to know who " +
              "runs this server has nowhere to go.",
            source: MCP.SERVER_DISCOVER,
          });
        }
      }

      const serverIcons = publishedIcons(identity?.fields);
      const toolsWithoutIcons = toolNames.filter(
        (_name, index) => publishedIcons(tools[index]).length === 0,
      );
      const noServerIcons = serverIcons.length === 0;
      // Guarded on there being tools at all: "no tool publishes icons" is a false finding against a
      // server that publishes no tools, and a false finding costs more than a missing one.
      const noToolIcons =
        toolNames.length > 0 && toolsWithoutIcons.length === toolNames.length;
      if (noServerIcons || noToolIcons) {
        advise(SCOPE, {
          subject: "icons",
          finding:
            noServerIcons && noToolIcons
              ? "neither the server identity nor any tool publishes `icons[]`"
              : noServerIcons
                ? "the server identity publishes no `icons[]`"
                : "no tool publishes `icons[]`",
          consequence:
            "VS Code's Local harness renders them for servers, resources and tools since 1.105 " +
            "(whether its default Copilot harness does is not documented). Claude shows a " +
            "generic globe for a custom connector and closed the request as not planned, and a " +
            "published ChatGPT plugin's imagery comes from its directory submission instead — so " +
            "this is a few lines that are forward-ready, never a launch to plan around.",
          source: MCP.ICONS,
        });
      }

      const badlySourced = [
        ...serverIcons.map((icon) => ({ owner: "server identity", icon })),
        ...tools.flatMap((tool, index) =>
          publishedIcons(tool).map((icon) => ({
            owner: `tool \`${toolNames[index]}\``,
            icon,
          })),
        ),
      ]
        .map(({ owner, icon }) => {
          const problem = iconSourcingProblem(icon.src, connection.deployment.canonicalOrigin);
          return problem ? `${owner}'s icon ${problem}` : undefined;
        })
        .filter((entry): entry is string => entry !== undefined);
      if (badlySourced.length > 0) {
        advise(SCOPE, {
          subject: "icon sourcing",
          finding: badlySourced.join("; "),
          consequence:
            "An icon outside the server's own authority does not load and does not report why — " +
            "no error, no fallback, just the default. Serve it from this origin, or inline it as a " +
            "`data:` URI, which is accepted from any server.",
          source: VENDOR.MICROSOFT_VSCODE_MCP,
        });
      }

      // Theme coverage is checked per owner rather than across the whole run, because "publish an
      // untagged entry first" is a property of one `icons[]` array — pooling every server and tool
      // icon into one list would invent a neighbouring entry that no client ever sees together.
      const themeTrapped = [
        { owner: "server identity", icons: serverIcons },
        ...tools.map((tool, index) => ({
          owner: `tool \`${toolNames[index]}\``,
          icons: publishedIcons(tool),
        })),
      ]
        .map(({ owner, icons }) => {
          const problem = iconThemeCoverageProblem(icons);
          return problem ? `${owner} ${problem}` : undefined;
        })
        .filter((entry): entry is string => entry !== undefined);
      if (themeTrapped.length > 0) {
        advise(SCOPE, {
          subject: "icon themes",
          finding: themeTrapped.join("; "),
          consequence:
            "`theme` is a hint about the ground artwork was drawn for, and absent means *any* " +
            "ground — but the specification never says how a client chooses among several " +
            "entries, so a tagged-only set is a bet that every client reads `theme`. Publish the " +
            "neutral mark too, and put it first: it costs one array entry and it is what a client " +
            "that ignores `theme` will draw.",
          source: MCP.ICON_SELECTION_UNSPECIFIED,
        });
      }
    }

    /**
     * Record what the tool surface offers and does not publish, plus the two fields whose placement
     * this package deliberately does not assert.
     */
    function collectToolAdvisories(): void {
      const misnamed = toolNames
        .map((name) => {
          const problem = toolNameProblem(name);
          return problem ? `\`${name}\` ${problem}` : undefined;
        })
        .filter((entry): entry is string => entry !== undefined);
      const duplicated = duplicateToolNames(toolNames);
      if (misnamed.length > 0 || duplicated.length > 0) {
        advise(SCOPE, {
          subject: "tool names",
          finding: [
            ...misnamed,
            ...(duplicated.length > 0
              ? [`published more than once: ${duplicated.map((name) => `\`${name}\``).join(", ")}`]
              : []),
          ].join("; "),
          consequence:
            "The specification recommends 1–128 characters from `A-Z a-z 0-9 _ - .`, unique within " +
            "a server. Clients namespace these into identifiers of their own, so a character " +
            "outside the set is one somebody's router, parser or prompt template is entitled to " +
            "reject, and of two tools sharing a name one is unreachable — which one is a race " +
            "between client implementations. Both surface as a tool that silently cannot be called.",
          source: MCP.TOOL_NAMES,
        });
      }

      const closedOutputs = toolNames.filter((_name, index) =>
        isClosedObjectSchema(tools[index].outputSchema),
      );
      if (closedOutputs.length > 0) {
        advise(SCOPE, {
          subject: "closed output schemas",
          finding:
            `${closedOutputs.length} tools publish an \`outputSchema\` with ` +
            `\`additionalProperties: false\`: ${nameSome(closedOutputs)}`,
          consequence:
            "A client may validate results against the schema it cached, not the one you publish " +
            "today. A closed schema rejects any property you add later, so a result carrying a new " +
            "field fails validation in every client still holding the old version — and removing a " +
            "required field fails the same way. Keep old required fields, add new ones only where " +
            "the old schema permits them, and give an incompatible result a new tool name.",
          source: MCP.TOOL_OUTPUT_SCHEMA_EVOLUTION,
        });
      }

      if (toolsListResult && toolNames.length === 0) {
        advise(SCOPE, {
          subject: "`tools/list`",
          finding: "the server answered, and published no tools",
          consequence:
            "Every tool assertion in this family therefore inspected nothing and passed. That is " +
            "correct — no specification requires a server to publish tools — but it is worth " +
            "saying out loud, because a green run reads as a surface that was checked.",
          source: MCP.TOOLS,
        });
      }

      const undescribed = toolNames.filter(
        (_name, index) => typeof tools[index].description !== "string",
      );
      if (undescribed.length > 0) {
        advise(SCOPE, {
          subject: "tool descriptions",
          finding: `${undescribed.length} of ${toolNames.length} tools publish no \`description\`: ${nameSome(undescribed)}`,
          consequence:
            "The description is the whole of what a model knows about a tool before calling it. An " +
            "undescribed tool is either not called, or called wrongly and then reported as a model " +
            "failure. It is also how a tool is found at all: Claude Code, the Copilot runtime and " +
            "Cursor's CLI defer tools behind a search over names and descriptions, and Claude " +
            "Code matches only a description's opening window — so lead every description with " +
            "the words a request for it would use.",
          source: VENDOR.ANTHROPIC_TOOL_DESIGN,
        });
      }

      const unstructured = toolNames.filter(
        (_name, index) => tools[index].outputSchema === undefined,
      );
      if (unstructured.length === toolNames.length && toolNames.length > 0) {
        advise(SCOPE, {
          subject: "tool results",
          finding: "no tool publishes an `outputSchema`",
          consequence:
            "An `outputSchema` is what lets a client validate `structuredContent` and lets a model " +
            "plan on a result's shape rather than re-parse prose. Publishing one binds you to it — " +
            "a server MUST then conform — which is the point.",
          source: MCP.TOOL_OUTPUT_SCHEMA,
        });
      }

      const capabilities = orientation?.capabilities as
        | { tools?: { listChanged?: unknown }; extensions?: Record<string, unknown> }
        | undefined;
      if (orientation && capabilities?.tools?.listChanged !== true) {
        advise(SCOPE, {
          subject: "change detection",
          finding: `${orientationSource} does not declare \`listChanged\` for tools`,
          consequence:
            "Declaring it is what the specification asks of a server that emits the notification, " +
            "but it is not what decides whether a client notices: Claude Code and VS Code's Local " +
            "harness act on `list_changed` whether or not it was declared, and the Copilot runtime " +
            "re-lists within the turn. Most others notice only after a reconnect or restart — " +
            "Codex ignores the notification unless an under-development flag is on, and serves a " +
            "new thread from an in-memory catalog up to 30 minutes old; Cursor's editor needs a " +
            "restart. And a changed definition can cost a user's standing approval on one surface " +
            "while another keeps approving by name. So declare it and emit it, then design as " +
            "though it never arrived: add rather than rename, keep a withdrawn name answering " +
            "with an error that names its replacement, and give an incompatible result a new tool " +
            "name rather than a new `outputSchema`.",
          source: MCP.LIST_CHANGED,
        });
      }

      // Declaring an extension is conforming and common; the risk is the asymmetry. Negotiation is
      // per request, so a server that declares one still meets callers that did not — and every
      // shipping client today is one of those. This advises only when something was declared,
      // because a server declaring none has nothing to get wrong here.
      const declared = declaredExtensions(capabilities);
      if (declared.length > 0) {
        advise(SCOPE, {
          subject: "extension negotiation",
          finding: `${orientationSource} declares ${declared.map((name) => `\`${name}\``).join(", ")}`,
          consequence:
            "Extensions are negotiated per request, and off unless both sides opt in — so every " +
            "result must still be correct for a caller that declared none. Read the client's " +
            "declared extensions on the request rather than answering from what you advertised, " +
            "and keep the un-negotiated path the default. The concrete case is `resultType`: the " +
            "Tasks extension adds `task` to the core's `complete` and `input_required`, and a " +
            "caller that never negotiated Tasks has no handling for it. The same asymmetry runs " +
            "the other way — a value outside the core set is not invalid if the caller asked for " +
            "the extension that defines it.",
          source: MCP.EXTENSIONS,
        });
      }

      const listScope = readCachingHints(toolsListResult).cacheScope;
      if (connection.accessToken !== undefined && listScope === "public") {
        advise(SCOPE, {
          subject: "`cacheScope` on `tools/list`",
          finding:
            "this list was fetched with a credential and is nevertheless marked `public`",
          consequence:
            "A public result may be served across authorization contexts, so if this list is ever " +
            "filtered per user, one user's tools can reach another. `public` is a promise that the " +
            "result holds nothing user-specific; it is never an access-control mechanism.",
          source: MCP.CACHE_SCOPE,
        });
      }
    }

    beforeAll(async () => {
      connection = await openWireConnection(mcpTarget, SUITE_ID);
      discover = await mcpRequest(
        connection.target,
        connection.serverUrl,
        discoverMessage(),
        { revision: MCP_STATELESS_REVISION, accessToken: connection.accessToken },
      );
      discoverResult = firstResult(discover);
      if (discoverResult) await adviseOnLegacyRevision();
      const oriented = await orientate();
      orientation = oriented.result;
      orientationSource = oriented.source;
      identity = serverIdentity(orientation);
      tools = await listToolsOnEitherRevision();
      toolNames = publishedToolNames(tools);
      collectIdentityAdvisories();
      collectToolAdvisories();
    }, 180_000);

    afterAll(async () => {
      // Printed here rather than collected centrally, so the advice lands with this suite's results
      // instead of at the end of a long run where it would be scrolled past.
      reportAdvisories(SCOPE);
      await mcpTarget.authorization?.clearAccountHolders(SUITE_ID);
    });

    describe("the stateless revision", () => {
      it("answers `server/discover`", () => {
        const error = firstError(discover);
        const observed = firstResult(discover)
          ? "answered"
          : `http ${discover.http.status}` +
            (error ? ` / JSON-RPC ${error.code} ${error.message}` : "");

        expect(
          observed,
          cite(
            MCP.SERVER_DISCOVER,
            "`server/discover` is mandatory on revision 2026-07-28. It is how a client learns the " +
              "revisions, capabilities and identity a server offers, now that there is no " +
              "`initialize` handshake to carry them — and it is not hypothetical traffic: at least " +
              "one shipping client probes HTTP and hosted connector servers with it and uses the " +
              "newer revision with those that answer. A server that does not implement it is " +
              "invisible to that probe and stays on the deprecated revision by default.",
          ),
        ).toBe("answered");
      });

      it("advertises the revisions it supports", () => {
        const advertised = advertisedVersions(discoverResult);

        expect(
          advertised.length > 0 ? advertised : "none advertised",
          cite(
            MCP.SERVER_DISCOVER,
            "`server/discover` advertises the protocol versions a server supports, which is how a " +
              "client decides which revision to speak now that no handshake negotiates one. A " +
              "server that answers the probe without naming its revisions has told the client " +
              "nothing it can act on.",
          ),
        ).toContain(MCP_STATELESS_REVISION);
      });

      it("answers a method it does not define with JSON-RPC's method-not-found", async (context) => {
        // The probe rides the stateless revision. A server that does not speak it refuses the
        // revision before it ever reads the method, and that refusal is already the finding above.
        if (!discoverResult) context.skip("`server/discover` did not answer, so the probe has no revision to ride");
        const attempt = await call(ABSENT_METHOD);
        // A challenge is not an answer: a server that gates every method has said nothing about
        // which ones exist.
        if (attempt.http.status === 401 || attempt.http.status === 403) return;
        const error = firstError(attempt);
        const observed = error
          ? `JSON-RPC ${error.code}`
          : firstResult(attempt)
            ? "a result"
            : `http ${attempt.http.status} with no JSON-RPC message`;

        expect(
          observed,
          cite(
            MCP.JSONRPC_METHOD_NOT_FOUND,
            "A method the server does not define is answered with error code `-32601`. It is what " +
              "lets a client probe for an optional primitive or extension and read the answer — " +
              "MCP Events, for one, tells a server that does not offer it to answer every " +
              "`events/*` request this way. Anything else leaves the client unable to tell " +
              "\"not offered\" from \"broken\".",
          ),
        ).toBe("JSON-RPC -32601");
      });

      it("mints no session for a stateless request", () => {
        expect(
          discover.http.headers.get("mcp-session-id") ?? "none",
          cite(
            MCP.STATELESS_REVISION,
            "`Mcp-Session-Id` is gone from Streamable HTTP on this revision: there is no " +
              "handshake to establish a session and no session for a request to belong to. A " +
              "server still minting one is keeping per-connection state that its list results are " +
              "no longer permitted to depend on.",
          ),
        ).toBe("none");
      });
    });

    describe("the tool surface", () => {
      it("answers `tools/list` with a list this run can inspect", () => {
        // Deliberately uncited: nothing in any specification requires a server to publish tools,
        // so this is a harness-integrity check rather than a conformance finding — the same job
        // `assertDeploymentIsServing` does one step earlier. Every assertion below reads this list,
        // and a green run that inspected nothing is the worst outcome this package can produce.
        expect(
          toolsListResult ? `${tools.length} tools` : "no list",
          "The tool list could not be read on either revision, so every assertion below would " +
            "pass while inspecting nothing.\n" +
            `  what was tried:  ${listAttempt}\n` +
            "  If this server publishes no tools at all, the tool assertions in this family have " +
            "no subject: register the OAuth family and skip this one until the surface exists.",
        ).not.toBe("no list");
      });

      it("publishes a JSON Schema object as every tool's `inputSchema`", () => {
        const problems = toolNames
          .map((name, index) => {
            const problem = inputSchemaProblem(tools[index].inputSchema);
            return problem ? `\`${name}\` ${problem}` : undefined;
          })
          .filter((entry): entry is string => entry !== undefined);

        expect(
          problems,
          cite(
            MCP.TOOL_INPUT_SCHEMA,
            "`inputSchema` MUST be a valid JSON Schema object and MUST NOT be null. It is the only " +
              "thing telling a model what a call looks like; where it is absent or malformed each " +
              "client guesses, and they guess differently.",
          ),
        ).toEqual([]);
      });

      it("returns the same tools in the same order on a second, independent connection", async () => {
        const again = await listToolsOnEitherRevision();

        expect(
          again.map((tool) => tool.name),
          cite(
            MCP.LIST_CONNECTION_INVARIANT,
            "On this revision a list MUST NOT vary per connection — it may vary only by the " +
              "authorization presented, which is per-request input rather than connection state — " +
              "and tool order is itself part of the contract, because it is what makes client-side " +
              "caching and model prompt-caching work. Two requests on two connections with one " +
              "credential must therefore be identical, in order.",
          ),
        ).toEqual([...toolNames]);
      });

      it("refuses an unknown tool in the protocol channel, not as a tool result", async () => {
        const attempt = await call("tools/call", { name: ABSENT_TOOL, arguments: {} });
        // A challenge is not an answer: a server that lists publicly and gates calls is behaving
        // correctly, and has said nothing about its error channels.
        if (attempt.http.status === 401 || attempt.http.status === 403) return;
        const result = firstResult(attempt);
        const observed = firstError(attempt)
          ? "protocol error"
          : result
            ? `a result carrying isError=${String(result.isError)}`
            : `http ${attempt.http.status} with no JSON-RPC message`;

        expect(
          observed,
          cite(
            MCP.TOOL_ERROR_CHANNELS,
            "The two error channels are not interchangeable. An unknown tool is a protocol error, " +
              "because a model cannot fix it; a business-rule failure rides the result with " +
              "`isError: true` and actionable feedback, because a model often can. Returning an " +
              "unknown tool as a result teaches the model the tool exists and failed.",
          ),
        ).toBe("protocol error");
      });
    });

    describe("caching hints", () => {
      it.each(CACHEABLE_LIST_METHODS)("`%s` results declare their resultType", async (method) => {
        const result = firstResult(await call(method));
        if (!result) return;
        const type = result.resultType;
        expect(
          typeof type === "string" && type.length > 0,
          cite(MCP.RESULT_TYPE,
            "Every result on revision 2026-07-28 MUST include resultType, including list results. " +
              "Negotiated extensions may define additional values; the core's set is not exhaustive.",
          ),
        ).toBe(true);
      });

      it.each(CACHEABLE_LIST_METHODS)("are carried on `%s`", async (method) => {
        const result = firstResult(await call(method));
        // A server that does not implement a primitive answers a protocol error rather than a
        // result. There is nothing to cache, and nothing to report.
        if (!result) return;

        expect(
          cachingHintsProblem(result),
          cite(
            MCP.CACHING_HINTS,
            "Complete results of `server/discover`, every core list, and `resources/read` require " +
              "non-negative integer `ttlMs` and public/private `cacheScope`. Intermediate " +
              "`input_required` results are not cacheable. A client assumes `ttlMs: 0` and treats the " +
              "result as immediately stale, so omitting them asks every client to re-fetch " +
              "everything, forever. Set `ttlMs` to the shortest interval you can actually serve, " +
              "and `cacheScope` to `private` for anything filtered per user.",
          ),
        ).toBeUndefined();
      });

      it("are carried on `resources/read`", async () => {
        const listed = firstResult(await call("resources/list"));
        const resources = Array.isArray(listed?.resources)
          ? (listed.resources as { uri?: unknown }[])
          : [];
        const uri = resources.find((resource) => typeof resource.uri === "string")?.uri;
        if (typeof uri !== "string") return;
        const read = firstResult(await call("resources/read", { uri }));
        if (!read) return;

        expect(
          typeof read.resultType === "string" && read.resultType.length > 0,
          cite(MCP.RESULT_TYPE, "resources/read results also MUST carry resultType on this revision."),
        ).toBe(true);

        expect(
          cachingHintsProblem(read),
          cite(
            MCP.CACHING_HINTS,
            "`resources/read` is named alongside the lists: a client caches a resource's content " +
              "on the same hints, and an absent `ttlMs` makes every read of an unchanged resource " +
              "a fresh fetch.",
          ),
        ).toBeUndefined();
      });
    });
  });
}
