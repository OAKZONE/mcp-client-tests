/**
 * The normative sources this conformance suite is written against, and nothing else.
 *
 * **Read this before adding an assertion.** Every expectation in
 * `src/suites/` must trace to a clause below. The suite exists to
 * check this deployment against what the specifications and the vendors publish — never against
 * what this repository happens to do. An assertion with no citation is an assertion about our own
 * implementation, which proves nothing: a test written from our own assumptions cannot catch a
 * wrong assumption.
 *
 * The citation travels into the failure message via {@link cite}, so a red test in six months tells
 * the next reader *which clause* is unmet and where to read it — including for a real-world incident
 * where the question is "is the vendor wrong or are we?".
 *
 * **Vendor rows are dated.** Client behaviour changes by version: Claude Code changed scope handling
 * in v2.1.196 and its redirect form in v2.1.229→231. When a vendor row is re-verified, update its
 * `verified` date in the same commit as any assertion that moves with it.
 */

/**
 * How well established the fact behind a clause is.
 *
 * **This is the axis that decides whether an expectation may fail a run.** A specification's own
 * text and a vendor's own documentation are things this package can hold a server to. A
 * reproduced field report, or a number circulating in a community issue log that no vendor has
 * ever published, is not — and asserting one would make a red test an opinion, which is the exact
 * failure mode `AGENTS.md` exists to prevent.
 *
 * The grades are the ones the distilled vendor documentation uses, kept verbatim so a reader can
 * move between that source and a failure message without re-learning a vocabulary:
 *
 * | Grade | What it means | What this package may do with it |
 * |:---|:---|:---|
 * | `strong` | A primary source read directly, or behaviour reproduced against a live deployment. | **Assert.** {@link cite} accepts it. |
 * | `moderate` | Vendor prose with no testable assertion, or a single field report. | Advise, via {@link reports}. |
 * | `thin` | An uncorroborated community report. | Advise, and say the number is not a fact. |
 * | `unverified` | A gap recorded rather than filled by guess. | Advise, or say nothing. Never assert. |
 *
 * A clause that declares no grade is `strong`: `verified` already means somebody read the primary
 * source on that date, so the interesting case — and the one that must be declared out loud — is a
 * fact this package is *not* certain of.
 */
export type EvidenceGrade = "strong" | "moderate" | "thin" | "unverified";

/** One normative clause: what it says, where to read it, and how well established it is. */
export interface SpecificationClause {
  /** Human-readable source and clause, e.g. `RFC 6750 §3.1`. */
  readonly clause: string;
  /** Direct link to the clause. */
  readonly url: string;
  /** ISO date this clause was last read against the live source. */
  readonly verified: string;
  /** How well established the fact is. Absent means {@link EvidenceGrade} `strong`. */
  readonly grade: EvidenceGrade;
  /**
   * Why the grade is below `strong`, in the reader's terms — what corroboration is missing, and
   * what they must therefore not conclude. Present only on a graded-down clause, where a bare
   * grade word would leave a reader to invent their own reason.
   */
  readonly caveat?: string;
}

function clause(
  clauseText: string,
  url: string,
  verified: string,
): SpecificationClause {
  return Object.freeze({ clause: clauseText, url, verified, grade: "strong" });
}

/**
 * A clause recording a fact this package is **not** certain enough of to assert.
 *
 * Kept as a separate constructor rather than a fourth argument to {@link clause}, so that grading a
 * fact down is a visible, deliberate act at the call site rather than a value someone can drift
 * past. Everything built with this is unusable by {@link cite} — see the guard there.
 *
 * @param clauseText - Human-readable source and clause.
 * @param url - Direct link.
 * @param verified - ISO date the source was last read.
 * @param grade - How well established the fact is.
 * @param caveat - What corroboration is missing, and what a reader must not conclude.
 * @returns The clause.
 */
function graded(
  clauseText: string,
  url: string,
  verified: string,
  grade: Exclude<EvidenceGrade, "strong">,
  caveat: string,
): SpecificationClause {
  return Object.freeze({ clause: clauseText, url, verified, grade, caveat });
}

const RFC = "https://www.rfc-editor.org/rfc";
const MCP_AUTHZ =
  "https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization";
const MCP_STATELESS = "https://modelcontextprotocol.io/specification/2026-07-28";

/** When the 2025-11-25-era sources below were last read against the live document. */
const READ = "2026-08-14";

/**
 * When the `2026-07-28` revision's sources were last read.
 *
 * A separate stamp because these clauses arrived with the revision that shipped on 2026-07-28 and
 * were read later than the rest; a single date would have back-dated them or aged the others.
 */
const READ_STATELESS = "2026-08-29";

/**
 * When the vendor rows re-read in the 2026-09-05 sweep were last verified.
 *
 * A third stamp rather than a bulk edit of the other two, because that sweep moved a small number
 * of vendor facts and left the rest standing. Sharing one date across all of them would claim a
 * re-read that did not happen for the clauses it did not touch — and this file's whole value is
 * that a `verified` date means somebody actually looked.
 */
const READ_VENDOR_SWEEP = "2026-09-05";

/**
 * When the WebMCP execution-shape sources were read, and when the browser observations recorded
 * beside them were made.
 *
 * A fourth stamp for the reason the third one exists: this pass read the WebMCP draft's own IDL and
 * Chrome's origin-trial documentation and left every other row standing. Dating the whole file to it
 * would claim a re-read that did not happen.
 */
const READ_WEBMCP_EXECUTION = "2026-09-06";

/**
 * When the WebMCP registration-timing sources were read, and when the browser observations recorded
 * beside them were made.
 *
 * Its own stamp, for the reason every other one has one: this pass re-read the draft's
 * `registerTool()` definition and Chrome's WebMCP page looking for a timing requirement, found that
 * neither states one, and left every other row standing.
 */
const READ_WEBMCP_REGISTRATION = "2026-09-10";

/**
 * When RFC 6761 was read.
 *
 * Its own stamp for the same reason every other one has one: this pass read that RFC and nothing
 * else, and borrowing a neighbouring date would claim a re-read of sources it never opened.
 */
const READ_RESERVED_NAMES = "2026-09-09";

/**
 * When the vendor client-gate sources re-read in this pass were last verified.
 *
 * A separate stamp from {@link READ_VENDOR_SWEEP} even though both name a vendor sweep, for the
 * reason that one is separate from the two before it: re-dating the older constant would claim a
 * re-read of every clause it covers, when this pass opened only the few rows that moved.
 */
const READ_VENDOR_GATES = "2026-09-22";

/** Only sources actually reopened during the October refresh use this stamp. */
const READ_OCTOBER = "2026-10-19";

/**
 * Only sources reopened during the November refresh use this stamp — the vendor references and
 * specification texts the agent toolkit's v0.80.0 knowledge base re-verified, and nothing else.
 */
const READ_NOVEMBER = "2026-11-30";

/**
 * IETF clauses. These bind every OAuth client, so an assertion citing one of these belongs in the
 * shared spine rather than a vendor profile.
 */
export const IETF = Object.freeze({
  /** `scope` is OPTIONAL; an omitting request is processed with a default or failed. */
  OAUTH2_SCOPE_OPTIONAL: clause(
    "RFC 6749 §3.3 (Access Token Scope) with §4.1.1 (Authorization Request)",
    `${RFC}/rfc6749#section-3.3`,
    READ,
  ),
  /** `state` is RECOMMENDED, not required, on the authorization request. */
  OAUTH2_STATE_RECOMMENDED: clause(
    "RFC 6749 §4.1.1 (Authorization Request) — `state` is RECOMMENDED",
    `${RFC}/rfc6749#section-4.1.1`,
    READ,
  ),
  /** The token endpoint takes `application/x-www-form-urlencoded`. */
  OAUTH2_TOKEN_FORM_ENCODED: clause(
    "RFC 6749 §4.1.3 (Access Token Request)",
    `${RFC}/rfc6749#section-4.1.3`,
    READ,
  ),
  /** `expires_in` is RECOMMENDED; `scope` is REQUIRED when it differs from the request. */
  OAUTH2_TOKEN_RESPONSE: clause(
    "RFC 6749 §5.1 (Successful Response)",
    `${RFC}/rfc6749#section-5.1`,
    READ,
  ),
  /** Token-endpoint errors are HTTP 400 with an RFC-defined `error` code (401 for `invalid_client`). */
  OAUTH2_TOKEN_ERROR: clause(
    "RFC 6749 §5.2 (Error Response)",
    `${RFC}/rfc6749#section-5.2`,
    READ,
  ),
  /** A revoked, expired, or already-used grant is `invalid_grant`. */
  OAUTH2_INVALID_GRANT: clause(
    "RFC 6749 §5.2 (Error Response) — `invalid_grant`",
    `${RFC}/rfc6749#section-5.2`,
    READ,
  ),
  /** An authorization code MUST be single-use; reuse SHOULD revoke the tokens issued from it. */
  OAUTH2_CODE_SINGLE_USE: clause(
    "RFC 6749 §4.1.2 (Authorization Response) and §10.5 (Authorization Codes)",
    `${RFC}/rfc6749#section-4.1.2`,
    READ,
  ),
  /** The Bearer challenge: `WWW-Authenticate` on a 401, with `error` and `scope` attributes. */
  BEARER_CHALLENGE: clause(
    "RFC 6750 §3 (The WWW-Authenticate Response Header Field)",
    `${RFC}/rfc6750#section-3`,
    READ,
  ),
  /** `invalid_token` ⇒ 401; `insufficient_scope` ⇒ 403 naming the required `scope`. */
  BEARER_ERROR_CODES: clause(
    "RFC 6750 §3.1 (Error Codes)",
    `${RFC}/rfc6750#section-3.1`,
    READ,
  ),
  /** Access tokens MUST NOT be sent in the URI query string. */
  BEARER_NO_QUERY_TOKEN: clause(
    "RFC 6750 §2.3 (URI Query Parameter) and §5.3, and MCP authorization",
    `${RFC}/rfc6750#section-2.3`,
    READ,
  ),
  /** Dynamic client registration takes `application/json`. */
  DCR_JSON_REQUEST: clause(
    "RFC 7591 §3.1 (Client Registration Request)",
    `${RFC}/rfc7591#section-3.1`,
    READ,
  ),
  /** Registration answers 201 with the issued `client_id`; the server MAY replace metadata values. */
  DCR_RESPONSE: clause(
    "RFC 7591 §3.2.1 (Client Information Response)",
    `${RFC}/rfc7591#section-3.2.1`,
    READ,
  ),
  /** PKCE: `S256` challenge, and a mismatched verifier is refused. */
  PKCE: clause(
    "RFC 7636 §4.2–§4.6 (Proof Key for Code Exchange)",
    `${RFC}/rfc7636#section-4.2`,
    READ,
  ),
  /** Loopback redirect URIs match with the port ignored. */
  NATIVE_LOOPBACK_PORT_AGNOSTIC: clause(
    "RFC 8252 §7.3 (Loopback Interface Redirection)",
    `${RFC}/rfc8252#section-7.3`,
    READ,
  ),
  /** Authorization-server metadata fields, including `code_challenge_methods_supported`. */
  AS_METADATA_FIELDS: clause(
    "RFC 8414 §2 (Authorization Server Metadata)",
    `${RFC}/rfc8414#section-2`,
    READ,
  ),
  /** For an issuer carrying a path, the well-known segment is INSERTED, never appended. */
  AS_METADATA_PATH_INSERTION: clause(
    "RFC 8414 §3.1 (Authorization Server Metadata Request)",
    `${RFC}/rfc8414#section-3.1`,
    READ,
  ),
  /** The returned `issuer` MUST equal the issuer the client asked about. */
  AS_METADATA_ISSUER_MATCH: clause(
    "RFC 8414 §3.3 (Authorization Server Metadata Validation)",
    `${RFC}/rfc8414#section-3.3`,
    READ,
  ),
  /** The `resource` indicator on authorization and token requests. */
  RESOURCE_INDICATOR: clause(
    "RFC 8707 §2 (Resource Parameter)",
    `${RFC}/rfc8707#section-2`,
    READ,
  ),
  /** An unacceptable `resource` is `invalid_target`. */
  RESOURCE_INVALID_TARGET: clause(
    "RFC 8707 §2 (Resource Parameter) — `invalid_target`",
    `${RFC}/rfc8707#section-2`,
    READ,
  ),
  /** The authorization response carries `iss` when the server advertises support. */
  ISS_RESPONSE_PARAMETER: clause(
    "RFC 9207 §2 (Authorization Response Issuer Identification)",
    `${RFC}/rfc9207#section-2`,
    READ,
  ),
  /** Protected-resource metadata: `resource`, `authorization_servers`, `scopes_supported`. */
  PRM_FIELDS: clause(
    "RFC 9728 §2 (Protected Resource Metadata)",
    `${RFC}/rfc9728#section-2`,
    READ,
  ),
  /** For a resource carrying a path, the well-known segment is INSERTED, never appended. */
  PRM_PATH_INSERTION: clause(
    "RFC 9728 §3.1 (Protected Resource Metadata Request)",
    `${RFC}/rfc9728#section-3.1`,
    READ,
  ),
  /** The 401 challenge points at the metadata document with `resource_metadata`. */
  PRM_WWW_AUTHENTICATE_POINTER: clause(
    "RFC 9728 §5.1 (Use of WWW-Authenticate)",
    `${RFC}/rfc9728#section-5.1`,
    READ,
  ),
  /** Public clients get rotating refresh tokens, or sender-constrained ones. */
  REFRESH_ROTATION: clause(
    "RFC 9700 §4.14 (Refresh Token Protection) — OAuth 2.0 Security BCP",
    `${RFC}/rfc9700`,
    READ,
  ),
  /** Token revocation endpoint semantics. */
  REVOCATION: clause(
    "RFC 7009 §2 (Token Revocation)",
    `${RFC}/rfc7009#section-2`,
    READ,
  ),
  /**
   * A Client ID Metadata Document is matched against what the server supports, never rejected for
   * listing more: the authorization server intersects the document's `grant_types` and
   * `response_types` with its own and returns `invalid_client` only when an intersection is empty.
   *
   * It matters because hosted clients publish grants a server may not offer — Claude's and
   * ChatGPT's live documents both list `urn:ietf:params:oauth:grant-type:jwt-bearer` — and a server
   * that rejects the whole document over one unsupported entry refuses every user of that client.
   */
  CIMD_GRANT_INTERSECTION: clause(
    "OAuth Client ID Metadata Document, draft-ietf-oauth-client-id-metadata-document-03 §6 " +
      "(intersect `grant_types` and `response_types`; `invalid_client` only when one is empty)",
    "https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-03#section-6",
    READ_NOVEMBER,
  ),
  /** `private_key_jwt` client authentication by signed assertion. */
  PRIVATE_KEY_JWT: clause(
    "RFC 7523 §2.2 (Using JWTs for Client Authentication) with OpenID Connect Core §9",
    `${RFC}/rfc7523#section-2.2`,
    READ,
  ),
  /**
   * Names that can never resolve on the public internet — which decides what a run may conclude
   * from the origin a deployment is driven under.
   *
   * `test.`, `localhost.` and `invalid.` are reserved precisely so they never reach the DNS, and
   * this package tells consumers to use one: an unroutable canonical origin is what keeps the
   * issuer HTTPS and port-free while the socket stays on loopback.
   *
   * **`example.` and `example.com` are deliberately not in that set.** RFC 6761 reserves them too,
   * but for documentation rather than for non-resolution — they resolve, and IANA serves them — so
   * the property this clause is cited for does not hold of them.
   */
  RESERVED_UNROUTABLE_NAMES: clause(
    "RFC 6761 §6.2, §6.3, §6.4 (Special-Use Domain Names — `test.`, `localhost.`, `invalid.` are " +
      "not looked up in the DNS and never resolve publicly)",
    `${RFC}/rfc6761#section-6.2`,
    READ_RESERVED_NAMES,
  ),
});

/**
 * Model Context Protocol clauses: authorization on revision `2025-11-25`, and the stateless
 * `2026-07-28` revision that replaced the handshake and the session.
 *
 * **Both revisions are live.** `2026-07-28` deprecates rather than deletes, on a twelve-month floor,
 * and the clients differ on which they speak — one probes for the newer revision and uses it where
 * it is offered, four are unverified. A server is therefore expected to serve both, and an
 * assertion here names the revision it comes from so a red test cannot be read as the wrong one.
 */
export const MCP = Object.freeze({
  /** An unauthenticated MCP request is refused with HTTP 401 plus a Bearer challenge. */
  UNAUTHENTICATED_401: clause(
    "MCP Authorization 2025-11-25 — Authorization Server Discovery / error handling",
    MCP_AUTHZ,
    READ,
  ),
  /** The client sends `resource` set to the canonical MCP server URL; the token is audience-bound. */
  CANONICAL_RESOURCE: clause(
    "MCP Authorization 2025-11-25 — Resource Parameter / canonical server URI",
    MCP_AUTHZ,
    READ,
  ),
  /** Tokens are validated for audience; a token for another resource MUST be refused. */
  AUDIENCE_VALIDATION: clause(
    "MCP Authorization 2025-11-25 — Access Token Validation",
    MCP_AUTHZ,
    READ,
  ),
  /** An MCP access token is never passed through to an upstream API. */
  NO_TOKEN_PASSTHROUGH: clause(
    "MCP Authorization 2025-11-25 — Security Considerations (token passthrough)",
    MCP_AUTHZ,
    READ,
  ),
  /** Registration priority: pre-registration, then CIMD, then dynamic registration. */
  CLIENT_REGISTRATION: clause(
    "MCP Authorization 2025-11-25 — Dynamic Client Registration / Client ID Metadata Documents",
    MCP_AUTHZ,
    READ,
  ),
  /** PKCE S256 is mandatory and MUST be advertised so a client can verify before starting. */
  PKCE_REQUIRED: clause(
    "MCP Authorization 2025-11-25 — PKCE requirement",
    MCP_AUTHZ,
    READ,
  ),
  /** `tools/list` publishes each tool's schema; `tools/call` executes one. */
  TOOLS: clause(
    "MCP 2025-11-25 — Server Tools",
    "https://modelcontextprotocol.io/specification/2025-11-25/server/tools",
    READ,
  ),

  // ---------------------------------------------------------------------------------------------
  // Revision 2026-07-28 — the stateless revision.
  //
  // Mostly subtractive, which is the dangerous kind: a server built on the removed assumptions
  // keeps passing its own tests while the ground moves. Deprecations run on a twelve-month floor,
  // so both revisions are live and a server is expected to serve both.
  // ---------------------------------------------------------------------------------------------

  /** No `initialize` handshake and no `Mcp-Session-Id`: each request carries its own `_meta`. */
  STATELESS_REVISION: clause(
    "MCP 2026-07-28 — Changelog (no handshake, no session, per-request `_meta`)",
    `${MCP_STATELESS}/changelog`,
    READ_STATELESS,
  ),
  /** `server/discover` is mandatory: supported revisions, capabilities, and server identity. */
  SERVER_DISCOVER: clause(
    "MCP 2026-07-28 — Changelog (`server/discover` is mandatory)",
    `${MCP_STATELESS}/changelog`,
    READ_STATELESS,
  ),
  /** List results MUST NOT vary per connection; they MAY vary by the authorization presented. */
  LIST_CONNECTION_INVARIANT: clause(
    "MCP 2026-07-28 — Changelog (list results must not vary per connection)",
    `${MCP_STATELESS}/changelog`,
    READ_STATELESS,
  ),
  /**
   * Every result carries `resultType` — `complete`, or `input_required` in the core revision.
   *
   * **The set is open, not exhaustive.** A negotiated extension may define further values, and the
   * Tasks extension's `task` is the one in circulation ({@link EXTENSION_TASKS}). Nothing here may
   * therefore assert that a value it does not recognise is invalid: a server that has negotiated an
   * extension is entitled to return that extension's value, and a suite treating the core's two as
   * the whole set would fail it for conforming.
   */
  RESULT_TYPE: clause(
    "MCP 2026-07-28 — Schema (`Result.resultType` is required; negotiated extensions may add values)",
    "https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/schema/2026-07-28/schema.ts",
    READ_OCTOBER,
  ),
  /**
   * `ttlMs` and `cacheScope` MUST be present on complete results of the named operations.
   * Intermediate `input_required` results are not cacheable. An absent `ttlMs` means stale.
   */
  CACHING_HINTS: clause(
    "MCP 2026-07-28 — Utilities: Caching (complete results require non-negative integer `ttlMs` " +
      "and `cacheScope`; intermediate `input_required` results carry neither)",
    `${MCP_STATELESS}/server/utilities/caching`,
    READ_OCTOBER,
  ),
  /** `cacheScope: "public"` permits a result to be served across authorization contexts. */
  CACHE_SCOPE: clause(
    "MCP 2026-07-28 — Utilities: Caching (`cacheScope` semantics)",
    `${MCP_STATELESS}/server/utilities/caching`,
    READ_STATELESS,
  ),
  /** Change notifications are opt-in: declare `listChanged`, emit over a subscribed stream. */
  LIST_CHANGED: clause(
    "MCP 2026-07-28 — Utilities: Caching (change notifications and `listChanged`)",
    `${MCP_STATELESS}/server/utilities/caching`,
    READ_STATELESS,
  ),
  /** Tool names: 1–128 characters from `A–Z a–z 0–9 _ - .`, unique within the server. */
  TOOL_NAMES: clause(
    "MCP 2026-07-28 — Server Tools (tool name constraints)",
    `${MCP_STATELESS}/server/tools`,
    READ_STATELESS,
  ),
  /** `inputSchema` MUST be a valid JSON Schema object, never null. */
  TOOL_INPUT_SCHEMA: clause(
    "MCP 2026-07-28 — Server Tools (`inputSchema` is a JSON Schema object)",
    `${MCP_STATELESS}/server/tools`,
    READ_STATELESS,
  ),
  /** `structuredContent` is result data paired with `outputSchema`; publishing one binds the server to it. */
  TOOL_OUTPUT_SCHEMA: clause(
    "MCP 2026-07-28 — Server Tools (`outputSchema` and `structuredContent`)",
    `${MCP_STATELESS}/server/tools`,
    READ_STATELESS,
  ),
  /**
   * A client may validate a result against the `outputSchema` it cached rather than the one
   * published now, so a result must stay valid against older versions too.
   *
   * Two halves with two grades. That a closed schema (`additionalProperties: false`) rejects a
   * property it does not name is JSON Schema itself. That shipping clients validate against a
   * *cached* version and rejected results once required fields were removed comes from one spec
   * issue thread — which is why the whole clause is graded down and only ever advises.
   */
  TOOL_OUTPUT_SCHEMA_EVOLUTION: graded(
    "MCP specification issue #3554 (clients rejecting results against a cached `outputSchema`), " +
      "with JSON Schema's `additionalProperties` semantics",
    "https://github.com/modelcontextprotocol/modelcontextprotocol/issues/3554",
    READ_NOVEMBER,
    "thin",
    "the closed-schema behaviour is JSON Schema's own, but that clients validate against a cached " +
      "schema version rests on one issue report — treat it as a risk to design around, not as a " +
      "documented client contract",
  ),
  /** Execution errors ride the result with `isError`; malformed requests and unknown tools are JSON-RPC errors. */
  TOOL_ERROR_CHANNELS: clause(
    "MCP 2026-07-28 — Server Tools (execution errors versus protocol errors)",
    `${MCP_STATELESS}/server/tools`,
    READ_STATELESS,
  ),
  /** Tool order is part of the contract: it is what makes client and prompt caching work. */
  TOOL_ORDER: clause(
    "MCP 2026-07-28 — Server Tools (deterministic tool ordering)",
    `${MCP_STATELESS}/server/tools`,
    READ_STATELESS,
  ),

  // ---------------------------------------------------------------------------------------------
  // The client-side gate.
  //
  // Authorization decides whether a client can REACH this server. These clauses are the separate
  // question of whether a reachable, authorized tool is offered to the model and allowed to run —
  // and a call can die at any of five layers (admission, enablement, approval, classification,
  // content scanning) without a message that reaches the server.
  //
  // `annotations` is the only one of those layers a server can steer from the wire, which is why
  // the clauses below are worth asserting at all: everything else is configured on the client and
  // is invisible from here.
  // ---------------------------------------------------------------------------------------------

  /**
   * A tool MAY carry `annotations`, and a client MUST treat them as untrusted unless the server is
   * a trusted one.
   *
   * The second half is the reason an annotation buys **less friction, never more authority**: a
   * client enforces its own policy regardless, so nothing declared here relaxes the server's own
   * obligation to authorize the call.
   */
  TOOL_ANNOTATIONS: clause(
    "MCP — Server Tools (`annotations`, and the untrusted-hint rule)",
    "https://modelcontextprotocol.io/specification/2025-11-25/server/tools",
    READ_VENDOR_SWEEP,
  ),
  /**
   * **The stated defaults for an unannotated tool**, and the single most consequential sentence in
   * this file for a tool surface: "a tool with no annotations is assumed to be non-read-only,
   * potentially destructive, non-idempotent, and open-world".
   *
   * Unannotated is therefore not neutral — it is *maximally suspicious*, and every gate downstream
   * acts on that reading. This is what makes the absence of an `annotations` object a finding
   * rather than a matter of taste.
   */
  TOOL_ANNOTATION_DEFAULTS: clause(
    "MCP 2026-07-28 — Schema (`ToolAnnotations` per-hint defaults: `readOnlyHint` false, " +
      "`destructiveHint` true, `idempotentHint` false, `openWorldHint` true)",
    `${MCP_STATELESS}/schema`,
    READ_NOVEMBER,
  ),
  /**
   * Inside a tool's `inputSchema`, keep `properties` at the root and let `oneOf` / `anyOf` branches
   * carry only presence assertions such as `required`.
   *
   * Authoring guidance on the schema reference (spec PR #3185), not a MUST — so it reaches a
   * consumer only as advice. The reason it exists is what makes it worth advising: a branch that
   * fails on a type constraint is indistinguishable from a branch that does not apply, so type
   * constraints placed inside branches silently go unenforced.
   */
  TOOL_SCHEMA_COMPOSITION: clause(
    "MCP 2026-07-28 — Schema (`Tool.inputSchema`: declare `properties` at the root, keep " +
      "composition branches to presence assertions such as `required`)",
    `${MCP_STATELESS}/schema`,
    READ_NOVEMBER,
  ),
  /** Tools, prompts, resources, templates and server identity may each carry `icons[]`. */
  ICONS: clause(
    "MCP 2026-07-28 — Server Tools (`icons[]` with `src`, `mimeType`, `sizes`, `theme`)",
    `${MCP_STATELESS}/server/tools`,
    READ_STATELESS,
  ),
  /**
   * `theme` names the ground the artwork is drawn for, and **absent is not a default of light**:
   * the schema's own words are that a client "should assume the icon can be used with any theme".
   * `sizes` reads the same way, with `"any"` the sentinel for scalable formats.
   */
  ICON_THEME: clause(
    "MCP 2026-07-28 — Schema (`Icon.theme` of `light` | `dark`, absent meaning any theme)",
    `${MCP_STATELESS}/schema`,
    READ_VENDOR_SWEEP,
  ),
  /**
   * **The specification states no rule for how a client chooses among several icons.**
   *
   * That silence is the whole constraint, and the reason the advice built on it is a hedge rather
   * than a requirement: a server publishing only `light` and `dark` variants cannot rely on any
   * client finding the one matching its ground. A client that ignores `theme`, or that simply takes
   * the first renderable entry, draws whichever came first — turning a mark that was merely untuned
   * into one drawn for the wrong ground, with no error and no fallback to report it.
   */
  ICON_SELECTION_UNSPECIFIED: clause(
    "MCP 2026-07-28 — Schema (no rule is given for choosing among several `icons[]` entries)",
    `${MCP_STATELESS}/schema`,
    READ_VENDOR_SWEEP,
  ),
  /**
   * The extensions layer: a client declares extensions per request in
   * `_meta["io.modelcontextprotocol/clientCapabilities"].extensions`, and a server declares them on
   * `server/discover` under `capabilities.extensions`.
   *
   * The registry the project maintains under `io.modelcontextprotocol/` holds MCP Apps (the UI
   * extension), Skills ({@link EXTENSION_SKILLS}), Tasks ({@link EXTENSION_TASKS}), Server Cards
   * ({@link EXTENSION_SERVER_CARD}), Events ({@link EXTENSION_EVENTS}), OAuth client credentials,
   * and Enterprise-Managed Authorization.
   *
   * **An identifier no longer names one text.** The extension lifecycle (SEP-3392, Final
   * 2026-10-27) moves an extension through Experimental → Beta → Stable, and lets a Beta extension
   * break under the same identifier, marking each break with a `revision` string in its settings
   * object. An absent `revision` is the initial one, and a peer that receives one it does not know
   * SHOULD NOT enable the extension. A suite judging an extension therefore needs its identifier
   * *and* its revision.
   *
   * **Both declarations are objects keyed by extension identifier, never arrays of names** — the
   * value is that extension's settings object, and an empty one means "supported, no settings"
   * (`"extensions": {"io.modelcontextprotocol/skills": {"directoryRead": true}}`). Worth stating
   * because a reader who assumes a list of strings writes a check that never matches anything a
   * conforming server sends, and a check that never fires looks exactly like a server with nothing
   * to declare.
   *
   * **Extensions are opt-in.** A server declaring none is conforming. Extension-specific MUSTs may
   * be asserted only after its declaration has been observed and the request declares client support;
   * absence alone is never a finding.
   */
  EXTENSIONS: clause(
    "MCP Extensions — capability negotiation (`capabilities.extensions` on `server/discover`), " +
      "with SEP-3392's stages and per-extension `revision`",
    "https://modelcontextprotocol.io/extensions",
    READ_NOVEMBER,
  ),
  /**
   * Server identity — and with it `instructions` — rides the protocol's own metadata channel:
   * the `server/discover` result on this revision, the `initialize` result on the older one.
   */
  SERVER_INSTRUCTIONS: clause(
    "MCP 2026-07-28 — Changelog (server identity and instructions on `server/discover`)",
    `${MCP_STATELESS}/changelog`,
    READ_STATELESS,
  ),
  /**
   * Roots, Sampling, Logging and DCR are deprecated on a twelve-month floor; the HTTP+SSE transport
   * is on a shorter clock.
   *
   * **Deprecated is not removed, and the distinction is the whole point of the floor.** The
   * deprecation registry's removed-feature section was still empty when re-read, so nothing asserted
   * against a deprecated feature has stopped being true — a server still speaking one is behind,
   * not broken. **HTTP+SSE is the exception to the twelve months**: its earliest removal is three
   * months after SEP-2596 reached Final (2026-06-03), so the next revision may drop it.
   */
  DEPRECATIONS: clause(
    "MCP 2026-07-28 — Deprecated features (twelve-month floor; HTTP+SSE eligible for removal " +
      "three months after SEP-2596 reached Final)",
    `${MCP_STATELESS}/deprecated`,
    READ_NOVEMBER,
  ),
  /**
   * The Tasks extension (`ext-tasks`) — durable handles for work that outlives one call.
   *
   * It adds `resultType: "task"` alongside the core's values, with `tasks/get` polling and
   * `tasks/update` / `tasks/cancel`. Carried here for one reason: it is why
   * {@link RESULT_TYPE}'s value set must be read as open. Nothing in this package asserts the
   * extension — it is negotiated and off unless both sides opt in, so a server that has never heard
   * of it is conforming and must not be advised about it.
   *
   * Its stage is **Beta, to Core**; a promotion into the core protocol is only a draft SEP, so the
   * extension is still negotiated. A request missing a client capability it needs answers
   * `-32021` ("Missing Required Client Capability"); the overview's earlier `-32003` was a
   * documentation error.
   */
  EXTENSION_TASKS: clause(
    "SEP-2663 — Tasks Extension (Final; Beta, to Core; `resultType: \"task\"`, `tasks/get`, " +
      "`tasks/update`, `tasks/cancel`)",
    "https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/seps/2663-tasks-extension.md",
    READ_NOVEMBER,
  ),
  /**
   * MCP Events (`io.modelcontextprotocol/events`, SEP-3415, Final, Beta) — server-sent event
   * subscriptions, negotiated like every other extension.
   *
   * Recorded so the registry is complete, and for the one sentence that binds a server that has
   * never heard of it: a server that does not offer Events "answers any `events/*` request with
   * `-32601`" — which is plain JSON-RPC method-not-found, asserted from {@link JSONRPC_METHOD_NOT_FOUND}
   * rather than from here. Events leaves `notifications/tools/list_changed` unaffected.
   */
  EXTENSION_EVENTS: clause(
    "SEP-3415 — Events Extension (Final; Beta; a server not offering it answers `events/*` with -32601)",
    "https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/seps/3415-events-extension.md",
    READ_NOVEMBER,
  ),
  /**
   * An unknown method is answered with JSON-RPC's own error: code `-32601`, "Method not found".
   *
   * The base the whole protocol stands on, and the reason a client can probe for an optional
   * primitive or extension and read the answer: a server that answers an unknown method with a
   * result, an HTTP error page or silence leaves the client unable to tell "not offered" from
   * "broken".
   */
  JSONRPC_METHOD_NOT_FOUND: clause(
    "JSON-RPC 2.0 — §5.1 Error object (`-32601` Method not found: the method does not exist or is " +
      "not available)",
    "https://www.jsonrpc.org/specification#error_object",
    READ_NOVEMBER,
  ),
  /**
   * Skills over MCP (`ext-skills`) — serving skills at run time over the wire.
   *
   * Two things a server author is likely to have wrong, both read from the specification rather than
   * from commentary about it. **The size figures are not hard limits**: a server *SHOULD NOT* serve a
   * skill exceeding 512 files or 16 MiB, while a host *MUST* support up to them and *MAY* support
   * more — so a larger skill is a server-side recommendation breached, never a client-side rejection
   * guaranteed. And **`skill://` is a SHOULD**, so a skill must not be identified by its URI scheme.
   *
   * **It is a Beta extension** (SEP-3392), so it may break under its identifier, marking the break
   * with a `revision` in its settings. The assertions citing this clause were read against the
   * initial revision and run only against a server declaring none.
   *
   * **The source path moves with the stage.** The specification moved from `specification/stable/`
   * to `specification/beta/` on 2026-10-29, and GitHub does not redirect a moved path — so this link
   * breaks again on the next stage change, and the overview page is the fallback.
   */
  EXTENSION_SKILLS: clause(
    "Skills over MCP (Beta) — Capability Negotiation and Listing / Getting a Skill " +
      "(advertised servers implement both methods and Resources; complete results require caching hints)",
    "https://github.com/modelcontextprotocol/ext-skills/blob/main/specification/beta/skills.mdx",
    READ_NOVEMBER,
  ),
  SKILL_MANIFEST: clause(
    "Skills over MCP (Beta) — Skill Entries and Resources (frontmatter, explicit file manifests or " +
      "`dynamic`, SHA-256 digests and byte sizes; no mandatory `skill://` scheme or name uniqueness)",
    "https://github.com/modelcontextprotocol/ext-skills/blob/main/specification/beta/skills.mdx#skill-entries",
    READ_NOVEMBER,
  ),
  EXTENSION_SERVER_CARD: clause(
    "SEP-2127 — MCP Server Cards (Final; optional static remote-connectivity metadata, " +
      "not an authoritative primitive listing or security decision)",
    "https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/seps/2127-mcp-server-cards.md",
    READ_OCTOBER,
  ),
});

/**
 * WebMCP — the browser-side tool API, which is **not** the Model Context Protocol.
 *
 * **Read this before adding an assertion here.** WebMCP lets a page hand its own functions to an
 * in-browser agent as typed tools. It borrows MCP's vocabulary — tools, descriptions, JSON Schema —
 * and none of its wire: no JSON-RPC, no transport, no server, no OAuth. Nothing in {@link MCP}
 * applies to it, and importing a rule across that gap is how a reader ends up carrying MCP's
 * security model onto a surface that has none of its controls.
 *
 * **What this package can and cannot reach.** Only the *declarative* API — forms carrying
 * `toolname` / `tooldescription` / `toolparamdescription` — is visible in served HTML, so it is the
 * half that crosses a socket and the only half asserted here. The *imperative* API
 * (`document.modelContext.registerTool`) is a JavaScript call in the user's tab; observing it needs
 * a real browser running the origin trial, which this package does not ship. That gap is stated in
 * every WebMCP suite rather than papered over, because a suite that silently checked nothing is
 * exactly the failure this package exists to prevent.
 *
 * **The declarative half is the less finished half**, by the explainer's own account: input-schema
 * synthesis is marked TBD, the response mechanism is "under debate", and `outputSchema` support and
 * declarative visibility through `getTools()` are unresolved. So most of what this package has to
 * say about it is advisory. Only what the specification *states* is asserted.
 */
export const WEBMCP = Object.freeze({
  /** `ModelContextTool` requires `name` and `description`; the page's tools are per-`Document`. */
  TOOL_SHAPE: clause(
    "WebMCP — Draft Community Group Report (`ModelContextTool` requires `name` and `description`)",
    "https://webmachinelearning.github.io/webmcp/",
    READ_VENDOR_SWEEP,
  ),
  /**
   * The declarative API: `toolname` and `tooldescription` on a form, `toolparamdescription` on each
   * control, and validation attributes (`required`, `min`, `max`, `step`) becoming schema
   * constraints.
   */
  DECLARATIVE_API: clause(
    "WebMCP — Declarative API explainer (`toolname`, `tooldescription`, `toolparamdescription`)",
    "https://github.com/webmachinelearning/webmcp/blob/main/declarative-api-explainer.md",
    READ_VENDOR_SWEEP,
  ),
  /**
   * `toolautosubmit` lets an agent submit a form without user review.
   *
   * That is a consent decision wearing the clothes of a convenience flag: the tool runs in the
   * user's tab, in their live authenticated session, called by a model reading text it did not
   * write.
   */
  AUTOSUBMIT_IS_CONSENT: clause(
    "WebMCP — Declarative API explainer (`toolautosubmit` submits without user review)",
    "https://github.com/webmachinelearning/webmcp/blob/main/declarative-api-explainer.md",
    READ_VENDOR_SWEEP,
  ),
  /**
   * The annotations are **hints**, and nothing requires an agent to honour any of them.
   *
   * `readOnlyHint` on a tool that writes is therefore not a mislabel; it is a shipped
   * vulnerability. Set them honestly and design as though the agent ignores them.
   */
  HINTS_ARE_NOT_ENFORCEMENT: clause(
    "WebMCP — Security and privacy questionnaire (annotations are hints, not guarantees)",
    "https://github.com/webmachinelearning/webmcp/blob/main/security-privacy-questionnaire.md",
    READ_VENDOR_SWEEP,
  ),
  /**
   * Over-parameterization leaks: a tool asking for a non-minimal set of personal data causes
   * leakage simply by being called.
   */
  MINIMAL_PARAMETERS: clause(
    "WebMCP — Security and privacy questionnaire (ask for the least the operation needs)",
    "https://github.com/webmachinelearning/webmcp/blob/main/security-privacy-questionnaire.md",
    READ_VENDOR_SWEEP,
  ),
  /** Secure context, `tools` Permissions Policy defaulting to `self`, `exposedTo` widening it. */
  EXPOSURE: clause(
    "WebMCP — Chrome for Developers (secure context, `tools` Permissions Policy, `exposedTo`)",
    "https://developer.chrome.com/docs/ai/webmcp",
    READ_VENDOR_SWEEP,
  ),
  /**
   * The object moved from `navigator.modelContext` to `document.modelContext`, deprecated in
   * Chrome 150.0.7861.0 and still the spelling in much third-party writing. Feature-detect; never
   * version-detect.
   */
  DOCUMENT_MODEL_CONTEXT: clause(
    "WebMCP — `navigator` → `document` migration (webmcp#184)",
    "https://github.com/webmachinelearning/webmcp/pull/184",
    READ_VENDOR_SWEEP,
  ),
  /**
   * How a browser is made to expose the API at all.
   *
   * Chrome states the flag and the origin trial: `chrome://flags/#enable-webmcp-testing` from
   * 146.0.7672.0, and an origin trial from Chrome 149 (trial id `4163014905550602241`). Both are
   * STRONG — Chrome's own documentation.
   *
   * **The command-line spelling of that flag is not in Chrome's documentation.** It is recorded by
   * a testing vendor as `--enable-features=WebMCPTesting,DevToolsWebMCPSupport`, which is a single
   * secondary source. The harness therefore uses it as a **default it can be overridden out of**,
   * never as a fact it asserts — and it verifies the API is present before drawing any conclusion,
   * so a wrong switch produces a named stop rather than a page reported as toolless.
   *
   * **Sources disagree on the testing surface's method name**, `getTools()` versus `listTools()`.
   * The harness probes both and reports which answered rather than picking one.
   */
  CHROME_ENABLEMENT: clause(
    "WebMCP — Chrome for Developers (the `#enable-webmcp-testing` flag and the Chrome 149 origin trial)",
    "https://developer.chrome.com/docs/ai/webmcp",
    READ_VENDOR_SWEEP,
  ),
  /**
   * The public schema is an optional object, reported as `null` when the page provided none.
   *
   * The draft's `RegisteredTool` dictionary became the `Tool` interface (webmcp#348): `inputSchema`
   * and `annotations` are `object?` and "can be null when their respective values are not
   * provided. They are never purely undefined now." Its provenance member `window` is renamed
   * `source` on Chrome's `main`, while 158 and 159 still spell it `window`. Internal string storage
   * from older Chrome builds is not the caller API.
   */
  INPUT_SCHEMA_SHAPE: clause(
    "WebMCP — Draft Community Group Report (`Tool.inputSchema` is `object?`, null when not " +
      "provided; legacy Chrome exposed a JSON string)",
    "https://github.com/webmachinelearning/webmcp/pull/348",
    READ_NOVEMBER,
  ),
  /**
   * `executeTool(tool, inputObject, options)` — the arguments go in as an IDL `object`, and the
   * result comes back as a `DOMString` holding the stringified result.
   *
   * The asymmetry is the draft's own: the input is typed as a structure and the output as text.
   */
  EXECUTE_TOOL: clause(
    "WebMCP — Draft Community Group Report §4.2 (`Promise<DOMString> executeTool(Tool " +
      "tool, optional object inputObject, optional ModelContextExecuteToolOptions options)`; " +
      "omitted input becomes an empty object)",
    "https://webmachinelearning.github.io/webmcp/#dom-modelcontext-executetool",
    READ_OCTOBER,
  ),
  /**
   * Nothing states **when** a page must have registered by — and the absence is the finding.
   *
   * The draft defines `registerTool()` as a script call and defines how a registration is taken
   * back; it says nothing about timing, and Chrome's WebMCP page does not either. So there is no
   * clause to hold a page to, and this package cannot assert one.
   *
   * What follows for the suites: the deadline they wait to is **their own number**, overridable per
   * consumer via `registrationTimeoutMs`. It never appears in a citation. It appears in the
   * *message* — "registered nothing within 5000 ms of load" is something a reader can act on, and
   * "registered none by load" is not, because at `load` the normal case cannot have happened yet:
   * the imperative API exists to publish a live application's own functions, and a live application
   * registers from a lifecycle hook that fires after hydration.
   *
   * **A page can now say it is not ready, and still sets no deadline by doing so.** The draft's
   * `waitForToolsUntil(promise)` (webmcp#373; Chrome from 160) tells tool consumers to wait until
   * the promise settles "or a timeout elapses", and leaves that timeout implementation-defined. It
   * is the readiness signal a late-registering page should send to the browser's own agent; it
   * changes nothing above, because it states no deadline either.
   *
   * Graded down deliberately. A page slower than the deadline is not violating anything, and a
   * package that asserted a timing number would eventually fail a correct page for being slow.
   */
  REGISTRATION_IS_UNTIMED: graded(
    "WebMCP — Draft Community Group Report §4.2 (`registerTool()` is defined as a script call " +
      "with no stated deadline), against Chrome for Developers' WebMCP page, which states none " +
      "either",
    "https://webmachinelearning.github.io/webmcp/#dom-modelcontext-registertool",
    READ_WEBMCP_REGISTRATION,
    "moderate",
    "the absence of a requirement is what is recorded here, so there is nothing to assert and " +
      "nothing that could be. The default deadline is this package's own, chosen against a " +
      "first-hand observation reported on 2026-09-10: a Next.js 16 production build in stock " +
      "Chrome 152.0.7977.83, four pages registering from a framework lifecycle hook, every one of " +
      "them completing 220–350 ms after `load` (345–478 ms after navigation start) and none of " +
      "them registered at `load` itself. Read the delay this run reports as a measurement of your " +
      "pages, never as a limit the platform imposes",
  ),
  /**
   * A registration belongs to one `Document`, and the only way to take it back is to abort.
   *
   * Each `Document` has an associated `ModelContext` holding its own tool map. There is no
   * `unregisterTool()` on the public API: `ModelContextRegisterToolOptions.signal` is an
   * `AbortSignal` that "unregisters the tool when aborted".
   *
   * Which makes the failure mode quiet and cumulative rather than loud: a registration that outlives
   * the document it was made for is never reported, it simply keeps taking up room.
   */
  PER_DOCUMENT_LIFETIME: clause(
    "WebMCP — Draft Community Group Report §4.1 and §4.2.3 (each `Document` has an associated " +
      "`ModelContext`; no `unregisterTool()`, and `ModelContextRegisterToolOptions.signal` " +
      "unregisters the tool when aborted)",
    "https://webmachinelearning.github.io/webmcp/#dictdef-modelcontextregistertooloptions",
    READ_WEBMCP_EXECUTION,
  ),
  /**
   * The draft and the shipping implementation disagree about the shapes an implementer touches on
   * every single call — and a page can be correct against one and broken against the other.
   *
   * Graded down deliberately. It is the most consequential thing this family knows and the least
   * established: nothing may fail a consumer's run over it, because a browser that agrees with the
   * draft instead would then be reported as the defect.
   */
  EXECUTION_SHAPE_DIVERGENCE: graded(
    "WebMCP — legacy Chrome string-schema/string-argument observation, superseded by the current object API",
    "https://webmachinelearning.github.io/webmcp/#dom-modelcontext-executetool",
    READ_OCTOBER,
    "moderate",
    "the Chrome 151 observation from 2026-09-06 remains historical compatibility evidence, not " +
      "today's contract. The draft now explicitly exposes object schemas and accepts object " +
      "arguments; only retain a string path for a detected legacy surface. No new browser " +
      "observation is claimed by this source re-read",
  ),
  /**
   * An empty DevTools WebMCP pane is not evidence of anything.
   *
   * The pane and the API ship on different switches, so the pane can be sitting there empty on a
   * browser that has no `document.modelContext` at all — which reads exactly like a page whose
   * tools failed to register, and sends the reader to debug the page instead of the browser.
   */
  DEVTOOLS_PANE_IS_NOT_EVIDENCE: graded(
    "Chrome DevTools — the WebMCP pane, against Chrome's own WebMCP page which documents only the " +
      "flag and the origin trial",
    "https://developer.chrome.com/docs/ai/webmcp",
    READ_WEBMCP_EXECUTION,
    "moderate",
    "Chrome's WebMCP documentation describes the `#enable-webmcp-testing` flag and the Chrome 149 " +
      "origin trial and mentions no DevTools pane at all; that the pane is present unflagged while " +
      "the API stays gated is one first-hand observation, stock Chrome 151.0.7922.138 on " +
      "2026-09-06. Conclude nothing from an empty pane in either direction",
  ),
  /**
   * A ceiling on how many tools one document may register — reported, never published.
   *
   * Recorded because the consequence is total and silent: past it, WebMCP reportedly stops working
   * for the whole document, with nothing thrown and nothing to feature-detect. Recorded as `thin`
   * because no vendor has ever published a number, and asserting one would eventually fail a page
   * doing nothing wrong.
   */
  DOCUMENT_TOOL_CEILING: graded(
    "WebMCP — community reports of a per-document registration ceiling",
    "https://github.com/webmachinelearning/webmcp/issues",
    READ_WEBMCP_EXECUTION,
    "thin",
    "an uncorroborated community report putting the ceiling somewhere near 296 tools, past which " +
      "WebMCP stops working for the entire document with no error raised. No vendor has published " +
      "a limit and none is feature-detectable, so treat this as a reason to keep registrations " +
      "bounded and released, never as a number to design up to",
  ),
  /**
   * How a production browser is told the API exists at all: a token, on the response.
   *
   * Delivered as an `Origin-Trial` response header or a `<meta http-equiv="origin-trial">` in the
   * document. Chrome ignores invalid or expired tokens, and uses the first valid one it finds.
   *
   * The consequence that catches deployments: the token is read from *the response that carried
   * it*. A response served without it is a response with no WebMCP — so a token attached to a rule
   * that can decline to match disables the API for exactly the visitors that rule declines, while
   * working perfectly for everyone else, including every developer.
   */
  ORIGIN_TRIAL_DELIVERY: clause(
    "Chrome — Get started with origin trials (`Origin-Trial` response header or " +
      "`<meta http-equiv=\"origin-trial\">`; Chrome ignores invalid or expired tokens and uses the " +
      "first valid token)",
    "https://developer.chrome.com/docs/web-platform/origin-trials",
    READ_WEBMCP_EXECUTION,
  ),
  /**
   * What is inside a trial token: version byte, signature, payload length, then a JSON payload
   * carrying `origin`, `feature`, `expiry` and `isSubdomain`.
   *
   * Graded down because Chrome's published origin-trial pages describe how to *obtain and serve* a
   * token and not how one is laid out. A token this package cannot decode is therefore reported as
   * unread rather than as a defect — the risk being a harness artefact presented as a consumer
   * finding, which is the one thing a conformance package must never do.
   */
  ORIGIN_TRIAL_TOKEN_PAYLOAD: graded(
    "Chrome — origin-trial token layout (version, signature, payload length, JSON payload)",
    "https://developer.chrome.com/docs/web-platform/origin-trials",
    READ_WEBMCP_EXECUTION,
    "moderate",
    "the binary layout is not in Chrome's published origin-trial documentation; it is read back " +
      "from live tokens and matches the fields those pages name in prose (`origin`, `feature`, " +
      "expiry, subdomain matching). A token that does not decode here means this parser did not " +
      "understand it — never that the token is bad",
  ),
});

/**
 * Vendor-published client behaviour.
 *
 * Sourced from the vendor documentation distilled in the agent toolkit
 * (`node_modules/@oakzone/agent-toolkit/docs/vendors/`), which carries the primary-source URL and a
 * per-fact strength grade. Only facts graded STRONG are asserted here; anything the vendor records
 * as Unverified is pinned as *our* behaviour with the uncertainty named in the test's docstring, per
 * that document's own instruction not to promote an unverified row into a requirement.
 */
export const VENDOR = Object.freeze({
  ANTHROPIC_AUTH: clause(
    "Anthropic — Authentication for connectors",
    "https://claude.com/docs/connectors/building/authentication",
    READ,
  ),
  ANTHROPIC_LAZY_AUTH: clause(
    "Anthropic — Lazy authentication for connectors",
    "https://claude.com/docs/connectors/building/lazy-authentication",
    READ,
  ),
  ANTHROPIC_TROUBLESHOOTING: clause(
    "Anthropic — Troubleshooting connectors",
    "https://claude.com/docs/connectors/building/troubleshooting",
    READ,
  ),
  ANTHROPIC_TESTING: clause(
    "Anthropic — Testing your connector",
    "https://claude.com/docs/connectors/building/testing",
    READ,
  ),
  ANTHROPIC_CIMD: clause(
    "Anthropic — live Client ID Metadata Document",
    "https://claude.ai/oauth/mcp-oauth-client-metadata",
    READ,
  ),
  /**
   * Claude's hosted surfaces have a **second** metadata document, for an authenticated client.
   *
   * "If your metadata lists `private_key_jwt`, Claude can instead present a second metadata
   * document, whose URL ends in `/confidential_client`, and authenticate with a signed client
   * assertion. On Enterprise Managed Auth exchanges it can do this even when `"none"` isn't
   * listed, and on other sign-ins only for some servers." And "adding or removing `private_key_jwt`
   * in `token_endpoint_auth_methods_supported` changes which client Claude presents". The document
   * signs ES256 against `https://claude.ai/v1/mcp/jwks`. Which servers get it outside Enterprise
   * Managed Auth is not stated.
   */
  ANTHROPIC_CONFIDENTIAL_CIMD: clause(
    "Anthropic — Authentication for connectors (the `/confidential_client` metadata document " +
      "Claude may present when the server lists `private_key_jwt`)",
    "https://claude.com/docs/connectors/building/authentication",
    READ_NOVEMBER,
  ),
  /**
   * Re-read 2026-09-05, when the redirect-URI guidance was found to have been recorded backwards.
   *
   * The **stable** `https://chatgpt.com/connector_platform_oauth_redirect` is the *recommended*
   * form for any authorization server that emits RFC 9207 `iss`; the per-connection
   * `{callback_id}` form is the **fallback** for servers that do not. This package previously
   * asserted the inverse, which is why the date moved on this clause alone.
   *
   * **Re-read on {@link READ_VENDOR_GATES}; the registration contract is re-affirmed unchanged.**
   * ChatGPT supports CIMD with either public-client token exchange (`none`) or signed client
   * assertion (`private_key_jwt`), and *"Dynamic client registration remains supported when
   * configured"* — so a deployment advertising both must keep both paths working. No behaviour
   * statement moved.
   *
   * **One source-hygiene fact worth carrying, because it is invisible from a working link.**
   * `platform.openai.com/docs/mcp` now answers `301 Moved Permanently` to
   * `developers.openai.com/api/docs/mcp`. Every OpenAI URL in this file already names the
   * `developers.openai.com` host, so nothing here needed rewriting — but an older link written
   * against the retired host still resolves through the redirect and will read as current.
   */
  OPENAI_PLUGIN_AUTH: clause(
    "OpenAI — Plugins, Authentication",
    "https://developers.openai.com/plugins/build/auth",
    READ_VENDOR_GATES,
  ),
  OPENAI_PLUGIN_BUILD: clause(
    "OpenAI — Plugins, Build an MCP server",
    "https://developers.openai.com/plugins/build/mcp-server",
    READ,
  ),
  OPENAI_TROUBLESHOOTING: clause(
    "OpenAI — Plugins, Troubleshooting",
    "https://developers.openai.com/plugins/deploy/troubleshooting",
    READ,
  ),

  /**
   * Claude Code's MCP reference: the `2026-07-28` probe, `list_changed` refresh, and the sign-in
   * failure on an unexpected `iss`.
   */
  ANTHROPIC_CLAUDE_CODE_MCP: clause(
    "Anthropic — Claude Code MCP reference",
    "https://code.claude.com/docs/en/mcp",
    READ_STATELESS,
  ),
  /**
   * Claude Code's published `CHANGELOG.md` — the primary source for the behaviour that moves
   * faster than the reference page describing it.
   *
   * Kept apart from {@link ANTHROPIC_CLAUDE_CODE_MCP} rather than folded into it, because they are
   * two documents read on two different days. Re-stamping the reference page for a fact read in the
   * changelog would claim a re-read that did not happen, which is the one thing the dates in this
   * file exist to prevent.
   *
   * What the entries establish, each quoted from the changelog itself, with version numbers as the
   * GitHub release bodies record them:
   *
   * - **The `2026-07-28` probe has no install carve-out left.** Bedrock, Vertex, Foundry and
   *   telemetry-disabled installs use the v2 MCP client and `2026-07-28` negotiation with direct
   *   HTTP servers by default, "as other installs already do" (v2.1.274). A user can still force
   *   the older negotiation with `MCP_PROTOCOL_NEGOTIATION=legacy`; since v2.1.323
   *   `MCP_SDK_GENERATION=v1` only runs the v2 client in a compatibility mode.
   * - **A `403 insufficient_scope` is diagnosed as itself**: it was reported to the user as an
   *   expired sign-in, and "the error now names the missing permissions and points to `/mcp`
   *   re-authentication" (v2.1.274). **The message is all that changed** — nothing states that the
   *   challenge's `scope` is now unioned into the re-authorization request.
   * - **Client registrations are no longer mishandled** (v2.1.271): "denying consent forced a new
   *   one, one for another redirect URI was reused, and a concurrent write could delete a valid one
   *   or keep a mismatched one".
   * - **`list_changed` is honoured for prompts and resources without a declared `listChanged`**
   *   (v2.1.274). Declaring the capability is still what the specification asks of a server that
   *   emits the notification.
   * - **Unattended runs gained a bound and a notice**: `CLAUDE_CODE_MCP_STARTUP_WAIT_MS` bounds
   *   "how long the first non-interactive turn waits for connecting MCP servers (`0` = don't wait)",
   *   and a mid-session disconnect whose automatic reconnection gives up raises a notification
   *   pointing at `/mcp`.
   * - **Server instructions are cut at 4,096 characters** (v2.1.296), the same cap as a tool
   *   description loaded up front; tool search matches only that opening window.
   * - **Annotations decide retries and parallelism** (v2.1.307): "only read-only or idempotent tools
   *   are now retried" — once, on a new connection — and `readOnlyHint` tools "run in parallel with
   *   other read-only calls". A mislabelled write can therefore run twice, or concurrently.
   * - **Managed-configuration fixes** — see {@link ANTHROPIC_MANAGED_MCP}.
   * - **Auto-mode classifier changes** — see {@link ANTHROPIC_AUTO_MODE}.
   */
  ANTHROPIC_CLAUDE_CODE_CHANGELOG: clause(
    "Anthropic — Claude Code `CHANGELOG.md`, through v2.1.332 (2026-07-28 negotiation by default; " +
      "4,096-character instructions cap; read-only and idempotent tools retried and run in parallel)",
    "https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md",
    READ_NOVEMBER,
  ),
  /** What a tool description is for, and why an error must be actionable to the model. */
  ANTHROPIC_TOOL_DESIGN: clause(
    "Anthropic — Writing tools for agents",
    "https://www.anthropic.com/engineering/writing-tools-for-agents",
    READ_STATELESS,
  ),
  /**
   * The one client documented to render `icons[]` — VS Code's Local harness — and the sourcing rule
   * that decides whether yours load: same authority as the server for HTTP, `file://` for stdio,
   * `data:` for anyone. Whether the default Copilot harness renders them is not documented.
   */
  MICROSOFT_VSCODE_MCP: clause(
    "Microsoft — VS Code MCP developer guide (`icons[]` since 1.105 on the Local harness, and their sourcing)",
    "https://code.visualstudio.com/api/extension-guides/ai/mcp",
    READ_STATELESS,
  ),
  /**
   * ChatGPT reads the server's MCP `instructions`, and from 2026-08-21 offers stable OAuth
   * redirect URLs to authorization servers that return RFC 9207 `iss`.
   */
  OPENAI_PLUGIN_CHANGELOG: clause(
    "OpenAI — Plugins, Changelog",
    "https://developers.openai.com/plugins/changelog",
    READ_STATELESS,
  ),

  // ---------------------------------------------------------------------------------------------
  // The gate: what each client does with the tool list it received.
  //
  // Ordered by grade, not by vendor, because the grade is what decides whether a suite may fail on
  // a row. Everything down to OPENAI_RISKY_ACTIONS_BLOCKED is STRONG and assertable; everything
  // below it is graded down and reaches a consumer only as advice.
  // ---------------------------------------------------------------------------------------------

  /**
   * GitHub Copilot **code review** — the one surface that documents an annotation requirement, and
   * enforces it by exclusion.
   *
   * Each tool in a server's `tools/list` response must set `annotations.readOnlyHint` to `true`;
   * code review **excludes a tool when the annotation is missing or set to `false`**. Alongside it,
   * the repository-level configuration's `tools` field is a required allowlist rather than an
   * optional filter — and that one configuration is shared by the cloud agent and code review
   * alike, so a tools list narrowed for one of them narrows the other too.
   *
   * **This is the most consequential gate fact in the file, because its failure mode is silence.**
   * An excluded tool raises no error, reaches no prompt and produces no request against the server;
   * the operator sees a server that "does not work" and has nothing to debug. Every other
   * annotation row here describes extra friction — a confirmation, a lost auto-approval — and
   * friction is at least visible.
   *
   * The same page makes code review's MCP use a **repository setting** — "Allow Copilot to use MCP
   * tools when reviewing pull requests", enabled by default — so a repository that switched it off
   * reaches no server at all, this one included.
   *
   * Kept apart from {@link MICROSOFT_VSCODE_ANNOTATIONS} deliberately (MCT02). VS Code documents its
   * own annotation handling per harness, and neither harness excludes a tool for lacking the hint:
   * this is a different surface, documented by a different vendor team, and one surface's published
   * behaviour is never evidence for another's.
   */
  GITHUB_COPILOT_CODE_REVIEW_TOOLS: clause(
    "GitHub — Configure MCP servers for your repository (`annotations.readOnlyHint` required for " +
      "code review; tools lacking it are excluded; MCP use is a repository setting)",
    "https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/configure-mcp-servers",
    READ_NOVEMBER,
  ),
  /**
   * Anthropic's connector review criteria — the clearest published statement of what Claude's gate
   * wants, and the source of four separate requirements this package asserts.
   *
   * Tool names are **64 characters or fewer**, not the specification's 128. Every tool carries a
   * `title` and the applicable hint: "Claude can use these hints to decide when to ask the user for
   * confirmation. Read-only tools can run without per-call confirmation, and destructive tools can
   * require it. Whether they do can depend on the user's settings, the organization's settings,
   * and the conversation's permission setting." So `destructiveHint` buys no guaranteed prompt — it
   * is one input to a decision those settings also drive (see {@link ANTHROPIC_HOSTED_PERMISSIONS}).
   * A single tool accepting both safe and unsafe HTTP methods is **rejected** — a catch-all
   * `api_request` with a `method` parameter is named explicitly, and "documenting safe versus unsafe
   * operations within one tool's description does not satisfy this requirement". Descriptions are
   * rejected when they instruct Claude rather than describe the tool.
   */
  ANTHROPIC_REVIEW_CRITERIA: clause(
    "Anthropic — Connector review criteria (tool names, mandatory `title` plus hint, the " +
      "read/write split, and the description rejection list)",
    "https://claude.com/docs/connectors/building/review-criteria",
    READ_NOVEMBER,
  ),
  /**
   * How Claude's hosted surfaces gate a connector's tools: per tool, then per conversation mode.
   *
   * Each tool is set to Always allow, Needs approval, Always ask or Blocked, and the conversation
   * runs in Manual, Auto or Skip. In **Auto** a Needs-approval tool "runs without asking you, unless
   * an automated check flags the action as risky", and an Always-allow tool skips that check —
   * except "a tool its connector marks as destructive … is still checked, or Claude asks you first".
   * Auto is rolling out as the default on Pro, Max, Ultra and Team; Manual is the Enterprise
   * default. The automated check "reviews each action for safety … and automatically blocks
   * anything it determines to be unsafe", and Anthropic says it "can miss risky actions".
   *
   * The consequence for a server: **`destructiveHint: true` is what keeps a user's blanket Always
   * allow from skipping the safety check**, so mark real destruction, and only real destruction.
   */
  ANTHROPIC_HOSTED_PERMISSIONS: clause(
    "Anthropic — Get started with Claude Cowork (per-tool permissions, Manual / Auto / Skip, the " +
      "automated safety check, and the destructive-tool exception)",
    "https://support.claude.com/en/articles/13345190-get-started-with-claude-cowork",
    READ_NOVEMBER,
  ),
  /**
   * OpenAI's developer-mode contract, and **the strictest annotation default in this file**:
   * "We respect the `readOnlyHint` tool annotation. Tools without this hint are treated as write
   * actions." The custom-server guide describes default write confirmation and conversation-scoped
   * choices. Persistent app permissions are a separate control; see OPENAI_APP_PERMISSIONS. It also
   * asks authors to "keep the first 512 characters self-contained" in the server's `instructions`.
   */
  OPENAI_DEVELOPER_MODE: clause(
    "OpenAI — Add custom MCP server (`readOnlyHint` respected; unhinted tools are writes; " +
      "write confirmation is the default and approval memory is conversation-scoped; the first " +
      "512 characters of `instructions` self-contained)",
    "https://developers.openai.com/api/docs/guides/custom-mcp-server",
    READ_NOVEMBER,
  ),
  OPENAI_PLUGIN_ANNOTATIONS: clause(
    "OpenAI — Plugin guidelines, Correct annotation (three explicit boolean hints; honest effects; " +
      "annotations do not grant permission)",
    "https://developers.openai.com/plugins/plugin-guidelines#correct-annotation",
    READ_OCTOBER,
  ),
  OPENAI_APP_PERMISSIONS: clause(
    "OpenAI — Admin controls, App action controls (Actions and Permissions are separate; " +
      "no permission level overrides safety protections or authorization)",
    "https://help.openai.com/en/articles/11509118-admin-controls-security-and-compliance-for-plugins-and-apps#app-action-controls",
    READ_OCTOBER,
  ),
  /**
   * ChatGPT's permission levels for a plugin's tools, by their current names: **Always ask**,
   * **Allow read-only tools**, **Allow low-risk tools** — "ChatGPT automatically approves low-risk
   * actions. Higher-risk actions may require confirmation or be denied" — and **Allow all tools**,
   * offered only for a specific app or connected account.
   *
   * A persistent **Always allow** on an approval card is a separate control, and it is withheld from
   * managed-workspace members, from connections made available automatically, and from actions that
   * need extra safety review; a finance plugin confirms each transaction even in a scheduled task.
   * Whether new tools in a workspace arrive enabled is the workspace's setting.
   */
  OPENAI_PERMISSION_LEVELS: clause(
    "OpenAI — Managing app permissions in ChatGPT (Always ask / Allow read-only tools / Allow " +
      "low-risk tools / Allow all tools; the limits of a persistent Always allow)",
    "https://help.openai.com/en/articles/20001495-managing-app-permissions-in-chatgpt",
    READ_NOVEMBER,
  ),
  OPENAI_SCHEDULED_APPROVALS: clause(
    "OpenAI — Scheduled tasks, How do app permissions work with scheduled tasks? " +
      "(an action needing approval pauses until reviewed)",
    "https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt",
    READ_OCTOBER,
  ),
  OPENAI_SCHEDULED_APPROVAL_PERSISTENCE: graded(
    "OpenAI — Scheduled tasks (cross-run approval persistence for custom MCP writes in Chat)",
    "https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt",
    READ_OCTOBER,
    "unverified",
    "the page documents approval pauses, but does not promise that approving one run authorizes " +
      "later runs of a custom MCP write in Chat; Work/Codex/API settings do not establish that contract",
  ),
  OPENAI_WRITE_SAFETY: clause(
    "OpenAI — Security and privacy (scope enforcement and human confirmation for irreversible operations)",
    "https://developers.openai.com/plugins/guides/security-privacy#prompt-injection-and-write-actions",
    READ_OCTOBER,
  ),
  /**
   * The one documented hard tool cap in this file: "A chat request can have a maximum of 128 tools
   * enabled at a time", failing the whole request above it — **on VS Code's Local harness**. The
   * docs scope it there ("If a Local request reports Cannot have more than 128 tools per
   * request…"); the Local harness is deprecated (1.146) with removal announced for February 2027,
   * and the Copilot harness that is now the default documents no ceiling.
   *
   * It counts **every** tool in the request — the editor's built-ins, extension-contributed tools,
   * and every enabled MCP server — so it is a budget a server shares rather than one it owns. That
   * is why the figure informs advice and never an assertion about a server's own tool count.
   *
   * The same page carries VS Code's **permission levels**: *Manual* uses the approval settings,
   * *Allow all* runs everything, and *Assisted* — Copilot harness only — "uses an LLM judge to
   * assess each tool call. Calls that the judge does not approve require your confirmation." The
   * judge's criteria are not published.
   */
  MICROSOFT_VSCODE_AGENT_TOOLS: clause(
    "Microsoft — VS Code, Use tools with agents (the 128-tool per-request ceiling on the Local " +
      "harness; Manual / Assisted / Allow all permission levels)",
    "https://code.visualstudio.com/docs/copilot/agents/agent-tools",
    READ_NOVEMBER,
  ),
  /**
   * VS Code's annotation handling, documented per harness in its MCP developer guide.
   *
   * Local harness: "`readOnlyHint` affects default pre-execution confirmation, and `openWorldHint`
   * affects confirmation of tool results". Copilot sessions: "Don't assume every call prompts the
   * user or that `readOnlyHint` bypasses approval. Tool annotations describe behavior, not
   * permission grants." The Copilot runtime moved the same way: read-only tools from third-party
   * servers "now follow your permission rules and prompt for approval when needed" (Copilot CLI
   * 1.0.115).
   */
  MICROSOFT_VSCODE_ANNOTATIONS: clause(
    "Microsoft — VS Code MCP developer guide (annotation handling per harness: Local confirms by " +
      "`readOnlyHint`; Copilot sessions treat annotations as behaviour, not permission)",
    "https://code.visualstudio.com/api/extension-guides/ai/mcp",
    READ_NOVEMBER,
  ),
  /**
   * Why description text is scanned as an attack surface rather than read as guidance.
   *
   * The disclosed attack hides instructions in a description the user never sees and the model
   * always reads. The consequence for an honest server is the part that matters here: **a
   * legitimate instruction in a description is indistinguishable from the attack**, so it is
   * treated as the attack.
   */
  INVARIANT_TOOL_POISONING: clause(
    "Invariant Labs — MCP tool-poisoning disclosure (description text as the injection vector)",
    "https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks",
    READ_VENDOR_SWEEP,
  ),
  /**
   * Claude Code's auto-mode classifier: a second gate that runs after permission policy said yes.
   *
   * The published figures are the vendor's own — a first stage instructed to "err on the side of
   * blocking" at an 8.5% false-positive rate, cut to 0.4% by a second reasoning stage that accepts
   * a 17% false-negative rate. It is **reasoning-blind by design**: the classifier sees the user's
   * messages and the bare tool call, never the server's output — so nothing a tool returns can
   * argue its way past it, and a block is a routine operating condition to design around rather
   * than a verdict on the server.
   *
   * **There are two implementations of it, not one, and which one ran is visible to the user.** The
   * classifier runs either locally or on the platform, and the default settled on the server-side
   * one for Claude API, Enterprise, Bedrock, Vertex, Foundry and gateway installs, with
   * `CLAUDE_CODE_AUTO_MODE_SERVER` as the switch and an `Auto mode server` row in `/status` naming
   * which ran. Two things follow for a server operator. **The gate a call passes is not one fixed
   * model**, so a block reproduced on one install need not reproduce on another — ask a reporting
   * user for the `/status` row before treating a denial as deterministic. And **there is a billing
   * dimension**: the server-side classifier does not charge for classifier overhead and a fallback
   * to the billed path warns, so a user reporting that these tools *cost* more may be on the
   * fallback rather than on anything the server did. Source for both:
   * {@link ANTHROPIC_CLAUDE_CODE_CHANGELOG}.
   */
  ANTHROPIC_AUTO_MODE: clause(
    "Anthropic — How we built Claude Code auto mode (the two-stage classifier, and its figures)",
    "https://www.anthropic.com/engineering/claude-code-auto-mode",
    READ_VENDOR_SWEEP,
  ),
  /**
   * Claude Code's organization controls, and the two that a server can neither see nor fix.
   *
   * `managed-mcp.json`, `allowedMcpServers` / `deniedMcpServers` and `allowManagedMcpServersOnly`
   * refuse a connection outright — a newly-blocked server "silently disappears from `/mcp` and
   * `claude mcp list` with no warning". Per tool, an organization may set `ask`, which **no allow
   * rule overrides in any permission mode**, or `blocked`, which filters the tool out before Claude
   * sees it.
   *
   * **Two fixes make an operator's account of their own policy unreliable on an older client**, both
   * from {@link ANTHROPIC_CLAUDE_CODE_CHANGELOG}. Until v2.1.273, `allowManagedMcpServersOnly`,
   * `deniedMcpServers` and `disableClaudeAiConnectors` were **silently ignored when set via MDM or
   * `managed-settings.json` alongside server-managed settings** — so an administrator could set an
   * off-switch, see it accepted, and have it apply to nobody. A user's "my organization blocks your
   * server" and "my organization does not block it" are therefore both untrustworthy below that
   * version, and a deployment that looked permitted can start being refused on upgrade with nothing
   * changing server-side. And from v2.1.271 an unreadable or unparseable `managed-mcp.json` **fails
   * closed**: exclusive MCP control is kept, so every server not delivered by the managed file
   * itself stops loading. That presents as a total MCP outage on one machine and has no server-side
   * cause to look for.
   */
  ANTHROPIC_MANAGED_MCP: clause(
    "Anthropic — Control MCP server access for your organization (`managed-mcp.json`, and the " +
      "per-tool `ask` / `blocked` controls)",
    "https://code.claude.com/docs/en/managed-mcp",
    READ_VENDOR_SWEEP,
  ),
  /**
   * The surface with **no gate at all**: the Messages API connector has no user interface and
   * therefore no human to prompt.
   *
   * Read it as the design constraint behind every other row — every catalog a server publishes is
   * reachable from at least one surface where nothing will confirm anything.
   *
   * **Re-read on {@link READ_VENDOR_GATES} and unchanged**, verbatim: *"API consumers are expected
   * to handle the OAuth flow and obtain the access token prior to making the API call, and to
   * refresh the token as needed."* The surface still runs no OAuth of its own, so the date moved
   * and no statement did.
   */
  ANTHROPIC_MESSAGES_CONNECTOR: clause(
    "Anthropic — Messages API MCP connector (no approval surface; the caller's own code decides)",
    "https://platform.claude.com/docs/en/agents-and-tools/mcp-connector",
    READ_VENDOR_GATES,
  ),
  /**
   * GitHub's organization MCP policy, and the fact that decides an enterprise support question: it
   * covers Business and Enterprise subscribers, and does not apply to Free, Pro, Pro+ or Max at all.
   *
   * **"Off by default" is no longer safe to assume.** An unconfigured policy was set once to the
   * enterprise's default for new features, so whether a given organization has MCP on depends on
   * that setting. A managed allowlist also blocks any server whose URL or command holds an
   * unresolved `${VAR}`, `strictPluginOnlyCustomization` (VS Code 1.146) can require
   * plugin-delivered servers, and "Claude and Codex sessions run without Copilot's managed
   * permission, sandbox, MCP, and plugin controls" (VS Code 1.147).
   *
   * "The server does not appear for one user in an organization and works for another" is a policy
   * symptom, not a server defect.
   */
  GITHUB_COPILOT_MCP_POLICY: clause(
    "GitHub — Copilot MCP policy and the first-start trust dialog",
    "https://docs.github.com/en/copilot/how-tos/administer-copilot/manage-for-organization/manage-policies",
    READ_NOVEMBER,
  ),
  /**
   * Cursor's approval default and its classifier.
   *
   * "In Cursor 3.6 and above, the default **Auto-review** mode … lets allowlisted MCP tools run
   * immediately and routes the rest through a safety classifier"; **Allowlist** keeps the older
   * ask-first behaviour. The classifier leans toward allowing calls that "only draft, preview,
   * plan, or read" and toward blocking ones that "send, post, publish, apply, or delete" — so a
   * write's verb is read by the gate. Cursor's own framing is worth carrying: it is an **approval
   * convenience, not a security boundary**. An enterprise's managed `permissions.json` carries an
   * `mcpAllowlist` in `server:tool` form, and its sources "replace … They do not merge".
   */
  ANYSPHERE_CURSOR_MCP: clause(
    "Cursor — MCP (Auto-review as the default from 3.6, the classifier's verb leaning, and the " +
      "managed `mcpAllowlist`)",
    "https://cursor.com/help/customization/mcp",
    READ_NOVEMBER,
  ),
  /**
   * The Cursor Agent SDK — **a second surface where an unannotated tool disappears.**
   *
   * An advertised connection "keeps each tool's description, schemas, and MCP annotations", and
   * "In a dry-run session, read-only MCP tools run, Agent SDK stubs write tools, and tools without
   * effect annotations are unavailable. A read-only tool gets the same transient retry as an
   * authored read, and a tool with no effect annotation runs once." So an unannotated tool is
   * invisible to an SDK agent's dry runs and evals, and never retried.
   */
  CURSOR_AGENT_SDK_CONNECTIONS: clause(
    "Cursor — Agent SDK, MCP connections (dry runs stub writes and drop tools without effect " +
      "annotations)",
    "https://cursor.com/docs/agent-sdk/reference/connections",
    READ_NOVEMBER,
  ),
  /**
   * Codex has per-server and per-tool MCP approval modes and an optional automatic reviewer.
   */
  OPENAI_CODEX_MCP: clause(
    "OpenAI — Configuration Reference (per-server and per-tool MCP approval modes; " +
      "`approvals_reviewer: auto_review` delegates eligible prompts to a reviewer subagent)",
    "https://learn.chatgpt.com/docs/config-file/config-reference",
    READ_OCTOBER,
  ),
  /**
   * How Codex registers with an MCP server's authorization server, from its MCP guide.
   *
   * A configured client ID wins. Otherwise Codex uses CIMD **when the server's metadata advertises
   * CIMD and the `none` token-endpoint method and the callback is a supported loopback URL**, and
   * DCR when it does not. With RFC 9207 issuer-bound responses it presents
   * `https://chatgpt.com/oauth/codex/client.json` and the shared `/callback` path; otherwise a
   * server-specific metadata document and `/callback/<callback_id>`. "Match the advertised loopback
   * host and path exactly and accept the port selected at login."
   */
  OPENAI_CODEX_OAUTH: clause(
    "OpenAI — Codex MCP guide (CIMD when the server advertises CIMD and `none`; the shared " +
      "`/callback` with RFC 9207 issuer identification, a per-server document otherwise)",
    "https://learn.chatgpt.com/docs/extend/mcp",
    READ_NOVEMBER,
  ),
  /**
   * Codex's live Client ID Metadata Document: a native public client — `application_type: native`,
   * `token_endpoint_auth_method: none`, `redirect_uris` of `http://127.0.0.1/callback` and
   * `http://localhost/callback` with no port, and only the authorization-code and refresh grants.
   */
  OPENAI_CODEX_CIMD: clause(
    "OpenAI — Codex live Client ID Metadata Document",
    "https://chatgpt.com/oauth/codex/client.json",
    READ_NOVEMBER,
  ),
  /**
   * What Codex's OAuth client does that its guide does not say, read from the tagged source
   * (`openai/codex` `rust-v0.172.0`, and the `rmcp` revision it pins).
   *
   * - **`resource` is always sent** on the authorization and token requests: the discovered
   *   protected-resource identifier, or the server URL when none was discovered. A configured
   *   `oauth_resource` is appended on top of it.
   * - **Scopes accumulate.** With none configured, the first request is the union of the challenge's
   *   `scope` and the protected-resource `scopes_supported`; only when both are empty does it fall
   *   back to the authorization server's whole `scopes_supported`. `offline_access` is appended when
   *   the authorization server lists it. A later `insufficient_scope` re-authorization requests the
   *   union of what was held and what was challenged.
   * - **The callback binds `127.0.0.1`** on an ephemeral port.
   * - **Discovery** tries, for an issuer with a path, the inserted OAuth document, the inserted and
   *   then the appended OpenID document, and finally the root OAuth document; for a protected
   *   resource, the challenge's `resource_metadata`, then the inserted, appended and root locations.
   */
  OPENAI_CODEX_OAUTH_SOURCE: clause(
    "OpenAI — Codex `rust-v0.172.0` OAuth source and its pinned `rmcp` (resource always sent; " +
      "cumulative scope selection; discovery order; `127.0.0.1` callback)",
    "https://github.com/openai/codex/blob/rust-v0.172.0/codex-rs/rmcp-client/src/oauth_client_registration.rs",
    READ_NOVEMBER,
  ),
  GITHUB_COPILOT_RUNTIME_OAUTH: clause(
    "GitHub — Copilot CLI changelog (CIMD in 1.0.83, scope step-up in 1.0.85, " +
      "and headless `client_credentials` in 1.0.40)",
    "https://github.com/github/copilot-cli/blob/main/changelog.md",
    READ_OCTOBER,
  ),
  /**
   * What Codex does with a tool's annotations — documented, not reported.
   *
   * `readOnlyHint` runs a tool concurrently with other reads (since v0.134.0). A server's
   * `default_tools_approval_mode = "writes"` prompts for every tool not marked read-only, and
   * auto-review reviews "MCP or app tool calls that require approval based on their tool
   * annotations". What is *not* established is a hard block for an arbitrary MCP server: the
   * destructive and open-world switches that refuse a call are `apps.<id>` settings, not
   * `mcp_servers` ones — see {@link CODEX_PROFILE_HARD_BLOCK}.
   */
  CODEX_ANNOTATION_HANDLING: clause(
    "OpenAI — Codex MCP guide and changelog (`readOnlyHint` tools run concurrently since " +
      "v0.134.0; `default_tools_approval_mode = writes` prompts for tools not marked read-only)",
    "https://learn.chatgpt.com/docs/extend/mcp",
    READ_NOVEMBER,
  ),
  /**
   * Which MCP revision a stock Codex install speaks: the default client opens with `initialize`
   * advertising `2025-06-18`, and the `mcp_2026_07_28` mode is an under-development feature, off
   * by default (read in the tagged source, `rust-v0.172.0`).
   *
   * Its tool-list freshness is in the same source: `tools/list` runs once per connection,
   * `notifications/tools/list_changed` is ignored unless the under-development
   * `mcp_tool_list_changed` flag is on, and an in-memory catalog cache can hand a new thread a list
   * up to 30 minutes old — which a server opts out of with
   * `experimental["codex/tool-catalog-cache"].cacheable = false` in its initialize capabilities.
   */
  OPENAI_CODEX_PROTOCOL_MODES: clause(
    "OpenAI — Codex `rust-v0.172.0` source (default client sends `initialize` with 2025-06-18; " +
      "`mcp_2026_07_28` and `mcp_tool_list_changed` off by default; 30-minute tool-catalog cache)",
    "https://github.com/openai/codex/blob/rust-v0.172.0/codex-rs/rmcp-client/src/protocol_mode.rs",
    READ_NOVEMBER,
  ),
  /**
   * ChatGPT refuses some calls rather than offering them: for write or modify actions it "may ask
   * for confirmation depending on app permissions, the action's context, and the action's
   * potential impact, and some especially risky actions may be blocked instead of being presented
   * for approval".
   *
   * Vendor prose with no testable assertion behind it, so it is graded `moderate` and informs
   * advice about owning the confirmation rather than an assertion about any particular tool.
   */
  OPENAI_RISKY_ACTIONS_BLOCKED: graded(
    "OpenAI — Custom MCP apps, Security, safety, and data considerations (risky actions may be blocked)",
    "https://help.openai.com/en/articles/12584461",
    READ_OCTOBER,
    "moderate",
    "vendor prose naming no threshold and no tool class — it says a block can happen, never when, " +
      "so no server can predict or test which of its tools this reaches",
  ),
  /**
   * The reported aggregate ceiling on Claude's hosted surfaces: ~256 tools across **all** connected
   * connectors, keeping the alphabetically-first and truncating the rest.
   *
   * **Do not quote this number as fact.** It comes from a third-party issue log; Anthropic
   * documents no tool ceiling of any kind, and a re-check on 2026-09-05 found none. The *shape* is
   * what this package acts on and it is corroborated independently — a shared budget, spent across
   * every server the user connected, trimmed arbitrarily by the client. Advice written against the
   * shape holds whether or not the figure is right.
   */
  ANTHROPIC_AGGREGATE_TOOL_CEILING: graded(
    "Claude hosted surfaces — reported ~256-tool aggregate ceiling with alphabetical truncation",
    "https://github.com/anthropics/claude-ai-mcp/issues/137",
    READ_VENDOR_SWEEP,
    "thin",
    "an uncorroborated community report; Anthropic publishes no ceiling, and a 2026-09-05 re-check " +
      "found none — design to the shared-budget shape, never to the number",
  ),
  /**
   * Cursor's tool ceiling, recorded as **contested rather than as a figure**.
   *
   * ~40 is widely repeated; a 2026-03-03 forum thread reports 80+ tools with no warning and
   * attributes the change to Cursor's dynamic context discovery. There is no vendor number either
   * way and no changelog entry. An undocumented ceiling existed, may have moved, and has never been
   * published — so neither 40 nor 80 may be quoted.
   */
  CURSOR_TOOL_CEILING: graded(
    "Cursor — an undocumented tool ceiling, contested between ~40 and 80+",
    "https://cursor.com/docs/mcp",
    READ_NOVEMBER,
    "thin",
    "two uncorroborated community figures that contradict each other, and no vendor statement — " +
      "quote neither 40 nor 80",
  ),
  /**
   * Codex profile keys reported to **hard-block** rather than prompt: a destructive- or
   * open-world-hinted tool refused outright, with no approval offered.
   *
   * Re-reading the current configuration reference does not corroborate the report for arbitrary
   * MCP servers: those keys live under apps. It stays unusable by cite().
   */
  CODEX_PROFILE_HARD_BLOCK: graded(
    "Codex — historical report of annotation-based hard blocks on arbitrary MCP tools",
    "https://learn.chatgpt.com/docs/config-file/config-reference",
    READ_OCTOBER,
    "unverified",
    "the current reference places destructive/open-world enablement under apps, while generic " +
      "MCP servers have their own approval modes; app settings do not corroborate this old report",
  ),
  /**
   * Whether Cursor's editor, CLI and Cloud Agents — and Grok — read a tool's `annotations` at all.
   *
   * Recorded as a gap rather than filled by guess. Cursor's Agent SDK is documented and has its own
   * clause ({@link CURSOR_AGENT_SDK_CONNECTIONS}); nothing here may claim what the other Cursor
   * surfaces do with the hints.
   */
  ANNOTATION_HANDLING_UNVERIFIED: graded(
    "Cursor (editor, CLI, Cloud Agents) and Grok — whether a tool's `annotations` are read at all",
    "https://cursor.com/docs/mcp",
    READ_NOVEMBER,
    "unverified",
    "no vendor statement and no reproduced observation either way — publish annotations, and " +
      "assume nothing about what these clients do with them",
  ),

  // ---------------------------------------------------------------------------------------------
  // Documented absences. Each records that a vendor's own page states nothing about one gate
  // field, so a row saying "not documented" points at the page where it is absent rather than at
  // another vendor's gap.
  // ---------------------------------------------------------------------------------------------

  CHATGPT_TOOL_CAP_UNDOCUMENTED: graded(
    "OpenAI — Add custom MCP server (no tool-count ceiling stated, interactive or scheduled)",
    "https://developers.openai.com/api/docs/guides/custom-mcp-server",
    READ_NOVEMBER,
    "unverified",
    "the guide states no ceiling — which is not evidence that none exists",
  ),
  CODEX_TOOL_CAP_UNDOCUMENTED: graded(
    "OpenAI — Codex MCP guide (no tool-count ceiling stated)",
    "https://learn.chatgpt.com/docs/extend/mcp",
    READ_NOVEMBER,
    "unverified",
    "the guide states no ceiling — which is not evidence that none exists",
  ),
  COPILOT_HARNESS_TOOL_CAP_UNVERIFIED: graded(
    "Microsoft — VS Code, Use tools with agents (no ceiling stated for the Copilot harness)",
    "https://code.visualstudio.com/docs/copilot/agents/agent-tools",
    READ_NOVEMBER,
    "unverified",
    "the documented 128-tool ceiling is scoped to the Local harness; whether the Copilot harness " +
      "enforces any is not stated, and it defers tools behind client-side search instead",
  ),
  COPILOT_CODE_REVIEW_CLASSIFIER_UNDOCUMENTED: graded(
    "GitHub — Configure MCP servers for your repository (no tool-call classifier stated for code review)",
    "https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/configure-mcp-servers",
    READ_NOVEMBER,
    "unverified",
    "the page documents exclusion by annotation and nothing about a classifier either way",
  ),
});

/**
 * Render an assertion message that names the clause the expectation comes from.
 *
 * Pass the result as `expect`'s second argument so a failure reads as "this clause is unmet",
 * not "expected true, got false" — the difference between a test that reports a defect and a test
 * that reports a symptom.
 *
 * @param source - The clause this expectation implements.
 * @param requirement - What the clause requires, in one sentence, in the clause's own terms.
 * @returns The assertion message.
 */
export function cite(
  source: SpecificationClause,
  requirement: string,
): string {
  if (source.grade !== "strong") {
    // Not a test failure — a defect in this package, raised where it is written rather than
    // reported as a finding about somebody's server (MCT05). A suite that failed a run on a
    // community report would be asserting an opinion, which is the one thing `AGENTS.md` forbids
    // outright; making that unrepresentable is cheaper than trusting every future author to
    // remember. `reports()` is the channel for a fact graded below `strong`.
    throw new Error(
      `mcp-client-tests: cannot assert on a ${source.grade.toUpperCase()}-graded clause.\n` +
        `  clause:   ${source.clause}\n` +
        `  caveat:   ${source.caveat ?? "(none recorded)"}\n` +
        "  Only a fact read from a primary source may fail a consumer's run. Record this one with " +
        "`advise()` and `reports()` instead, which says what was observed without claiming a " +
        "requirement the source does not carry.",
    );
  }
  return citation(source, requirement, "required by:");
}

/**
 * Render an advisory that names the clause OFFERING something, rather than requiring it.
 *
 * The same three lines as {@link cite}, under a different relation, because an advisory is not a
 * failure and must never read as one: "required by" on something optional is how a suite acquires a
 * reputation for crying wolf, and a reputation like that gets the whole gate switched off.
 *
 * @param source - The clause this advice comes from.
 * @param statement - What is absent or unsafe, in one sentence.
 * @returns The advisory body.
 */
export function offers(
  source: SpecificationClause,
  statement: string,
): string {
  return citation(source, statement, "offered by: ");
}

/**
 * Render an advisory for a fact this package is **not certain of** — a client behaviour reported
 * but not documented, a number circulating with no vendor behind it, a gap nobody has filled.
 *
 * The third relation, beside {@link cite}'s *required by* and {@link offers}'s *offered by*. It
 * exists because those two both imply a source that **states** something, and the most useful
 * things known about a client's gate are not stated anywhere: they are reproduced, reported, or
 * contested. Saying nothing would waste what the sweep learned; saying "required by" would be a
 * lie that eventually gets the whole gate switched off.
 *
 * The grade and its caveat are rendered with the citation, so a reader sees *how much to trust
 * this* in the same glance as *where it came from* — which is the difference between advice they
 * can act on and advice they have to go research.
 *
 * @param source - The clause this observation comes from. Normally graded below `strong`; a
 *   `strong` clause is accepted, for the case where a well-established fact is still only worth
 *   reporting because the server cannot act on it.
 * @param statement - What was observed, in one sentence.
 * @returns The advisory body.
 */
export function reports(
  source: SpecificationClause,
  statement: string,
): string {
  return citation(source, statement, "reported by:");
}

function citation(
  source: SpecificationClause,
  statement: string,
  relation: string,
): string {
  const lines = [
    statement,
    `  ${relation} ${source.clause}`,
    `  read it at:  ${source.url}`,
    `  verified:    ${source.verified}`,
  ];
  if (source.grade !== "strong") {
    lines.push(`  evidence:    ${source.grade.toUpperCase()} — ${source.caveat}`);
  }
  return lines.join("\n");
}
