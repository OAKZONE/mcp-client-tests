# MCP verification — 30 November 2026

This refresh upgrades the local agent toolkit from v0.79.0 to v0.80.0, whose knowledge base was
re-verified against primary sources through 2026-11-30. Generated guidance remains gitignored.
Clauses reopened in this pass carry the `2026-11-30` stamp; every other clause keeps its own date.

## Fixed — findings that could fail a correct server

- **ChatGPT signs its client assertion with RS256.** Its live metadata document declares
  `token_endpoint_auth_signing_alg: "RS256"`; the harness signed with ES256 and published no
  signing algorithm. An authorization server accepting exactly what ChatGPT sends failed the
  signed-request test. The harness now mints an RSA key and the profile declares RS256.
  [Live document](https://chatgpt.com/oauth/client.json).
- **WebMCP reports an omitted `inputSchema` as `null`.** The draft's `RegisteredTool` dictionary
  became the `Tool` interface, whose `inputSchema` and `annotations` are `object?` and "never purely
  undefined now". Chrome declares it from 158. The execution suite treated `null` as a defect.
  [webmcp#348](https://github.com/webmachinelearning/webmcp/pull/348).
- **Skills is a Beta extension and may break under its identifier.** The extension lifecycle
  (SEP-3392, Final 2026-10-27) signals a break with a `revision` in the settings object. The Skills
  suite now runs only when no `revision` is declared — the initial revision its assertions were
  read against — and otherwise skips with an advisory.
- **Two rules were asserted that the specification does not require.** Tool-name grammar and
  uniqueness are SHOULD in the tools specification, and a tool declaring both `readOnlyHint` and
  `destructiveHint` is legal (the schema makes `destructiveHint` meaningful only when
  `readOnlyHint` is false). All three are now advisories.

## Added

- **CIMD grant intersection.** ChatGPT's live document now lists the JWT-bearer grant beside
  Claude's. An authorization server intersects `grant_types` and `response_types` with its own
  and refuses only an empty intersection (CIMD draft-03 §6). The ChatGPT profile publishes the
  grant, and a dedicated test names this cause when a server refuses the document.
- **Method-not-found.** An unknown method must be answered with JSON-RPC `-32601`; MCP Events
  (SEP-3415) relies on it for servers that do not offer the extension.
- **Advisories**: `instructions` longer than the 512 characters ChatGPT asks to stand alone (and
  the 4,096 Claude Code shows the model); a server answering only `server/discover`, which a stock
  Codex install cannot reach; closed `outputSchema`s, which cannot gain a field without breaking
  clients holding a cached version; composition branches that constrain values where the schema
  reference asks for presence only; tools whose read-only or idempotent hint licenses retries and
  parallel runs in Claude Code and Codex; and Claude's second, confidential client identity when
  the authorization server lists `private_key_jwt`.

## Client gate rows

- **VS Code** splits by harness. The Copilot harness, the default since 1.143 and shared with the
  Copilot CLI and app, documents annotations as "behavior, not permission grants", no tool
  ceiling, and an Assisted level whose LLM judge assesses each call. The deprecated Local harness
  keeps the 128-tool ceiling and confirms by `readOnlyHint`. Both annotation facts are now
  documented, so the clause moves from MODERATE to STRONG.
- **Claude hosted surfaces**: the review criteria now say destructive tools "can require"
  confirmation depending on settings. Per-tool permissions and the Manual / Auto / Skip modes are
  recorded, including the automated safety check that Auto runs and the destructive-tool exception
  to Always allow.
- **Claude Code**: read-only and idempotent tools are retried once after a dropped connection,
  and read-only tools run in parallel (v2.1.307). Changelog version numbers corrected against the
  GitHub release bodies.
- **Codex**: annotation routing is documented (STRONG) — concurrency for `readOnlyHint` tools, and
  `default_tools_approval_mode = writes`. Its default client opens with `initialize`; the
  `2026-07-28` mode and `list_changed` handling are off by default.
- **Cursor**: Auto-review is the default from 3.6, and its classifier leans on the verb a call
  carries. The **Cursor Agent SDK** gets its own row: an unannotated tool is unavailable in a dry
  run.
- **ChatGPT**: permission levels carry their current names, and a persistent Always allow is
  withheld from managed-workspace members, automatically available connections and actions needing
  extra safety review.
- **Copilot code review**: MCP use is a repository setting, enabled by default.
- "Not documented" facts now cite the page where each is absent rather than a Cursor/Grok gap
  clause.

## Not verified here

- The VS Code approvals page is not in the toolkit's source list; the Assisted level is cited to
  VS Code's *Use tools with agents* page, which carries the permission levels.
- The Skills source link points at `specification/beta/` on `main`; it breaks again when the
  extension changes stage, because GitHub does not redirect a moved path.
- Codex's **server-specific** metadata document — presented when an authorization server does not
  advertise RFC 9207 — is not published, so the Codex suite does not drive that path.

## Codex OAuth profile

Codex's live document (<https://chatgpt.com/oauth/codex/client.json>, fetched 2026-11-30) is a
native public client: `application_type: native`, `none` only, portless `http://127.0.0.1/callback`
and `http://localhost/callback`, and only the authorization-code and refresh grants. The election
rules come from the [Codex MCP guide](https://learn.chatgpt.com/docs/extend/mcp). Three facts the
guide leaves out were read from the tagged source — `openai/codex` at
[`rust-v0.172.0`](https://github.com/openai/codex/blob/rust-v0.172.0/codex-rs/rmcp-client/src/oauth_client_registration.rs)
and the `rmcp` revision it pins:

- `resource` is always sent, as the discovered protected-resource identifier or the server URL;
  a configured `oauth_resource` is appended on top of it.
- With no scopes configured, the first request is the union of the challenge's `scope` and the
  protected-resource `scopes_supported`, falling back to the authorization server's catalogue,
  with `offline_access` appended when the authorization server lists it.
- The callback binds `127.0.0.1`. Authorization-server discovery for an issuer with a path tries
  the inserted OAuth document, the inserted and appended OpenID documents, then the root OAuth
  document.

Source-read facts are a version's behaviour, not a documented contract; the profile's
`verifiedAgainst` names the tag so a later release can be compared.

## Validation

On ESLint 10, Vitest 5 and TypeScript 6, typecheck, lint, **267 harness tests** and build pass.
New pure units — `extensionRevision`, `isClosedObjectSchema`, `compositionBranchProblem`, and the
Codex profile's scope ladder and discovery orders — have harness tests, and the WebMCP schema test
now covers `null`. `npm audit` reports zero vulnerabilities.

**Real consumer:** Stageify's production build against its disposable local test database, using
this checkout through a temporary configuration — **148 passed, 2 skipped across eight files**,
including real-browser WebMCP. The skips are the Skills checks; Stageify does not advertise Skills.
The ChatGPT RS256 path, the new metadata-document test, the Codex suite (all five tests) and
method-not-found each ran and passed. The new advisories fired on it: `instructions` of 6,177
characters, past Claude Code's 4,096, and 21 tools with closed `outputSchema`s.
