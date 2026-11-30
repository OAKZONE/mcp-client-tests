/**
 * What each client surface does with a tool list it has already received, as data.
 *
 * **Why this sits beside the OAuth profiles rather than inside them.** A {@link VendorProfile}
 * describes how a client *authorizes* — its redirect URI, its metadata document, its scope ladder —
 * and it is behaviour the harness executes. This describes what a client does *after* it is
 * connected, which no harness can execute: it is a set of published facts about somebody else's
 * software, and a server can only be told about them. Two different questions, two different
 * shapes, and merging them would put an unrunnable field on a profile the flow drives.
 *
 * **One row per client SURFACE, never per vendor** (MCT02). Claude Code and the hosted Claude
 * surfaces disagree about tool caps, deferral, and where permissions live; ChatGPT and Codex
 * disagree about almost everything. A `claude` row would average two contracts into one that
 * describes neither, which is the failure the per-surface rule exists to prevent.
 *
 * **Every row is graded, and the grade travels.** Each fact carries the clause it came from, and
 * that clause carries how well established it is. A `strong` fact may reach a consumer as an
 * assertion; anything below it can only ever be advice, because `cite()` refuses it. That is why
 * the ~256 and ~40 tool ceilings can sit here in full without any risk of one day failing somebody's
 * build on a number no vendor ever published.
 *
 * **This file is read, never executed.** It exists so a finding can say *what this costs you, on
 * which client* — which is the difference between "annotate your tools" and "ChatGPT will confirm
 * every one of these calls, and Claude will not offer to remember the approval".
 */

import type { SpecificationClause } from "../harness/specifications.js";
import { VENDOR } from "../harness/specifications.js";

/** One published fact about a client, and where it was read. */
export interface GradedFact {
  /** The fact, in one sentence, in the client's own terms. */
  readonly statement: string;
  /** Where it was read. Its grade decides whether anything may be asserted on it. */
  readonly source: SpecificationClause;
}

/**
 * One client surface's gate.
 *
 * The five fields are the five things that decide whether a published tool ever runs, and they are
 * deliberately the same five for every surface: a reader comparing two rows is comparing like with
 * like, and a gap shows up as `unverified` rather than as a missing field nobody notices.
 */
export interface ClientGate {
  /** Stable identifier, used in report lines. */
  readonly id: string;
  /** How the surface is referred to in its vendor's own documentation. */
  readonly displayName: string;
  /** The client build or documentation revision every field below was read against. */
  readonly verifiedAgainst: string;
  /** Whether this client reads a tool's `annotations`, and what it does with them. */
  readonly usesAnnotations: GradedFact;
  /**
   * What this surface does with a tool carrying **no** hint.
   *
   * The single most useful sentence in the row, because it is the consequence a server can act on
   * and the one it most often does not know about.
   */
  readonly unannotatedConsequence: GradedFact;
  /** The cap on how many tools reach the model, and whose budget it is. */
  readonly toolCap: GradedFact;
  /** The default per-call approval posture. */
  readonly approvalDefault: GradedFact;
  /** Whether a safety model may veto a call that policy already allowed. */
  readonly classifier: GradedFact;
  /**
   * The administrator switch that can remove this server, or one of its tools, entirely.
   *
   * Carried because **a consumer hitting one of these cannot fix it by changing their server**, and
   * will spend a day trying unless something tells them so.
   */
  readonly adminOffSwitch: GradedFact;
}

/** The revision of the distilled vendor documentation every row below was transcribed from. */
const SWEEP = "2026-09-05 vendor sweep";

/**
 * The later sweep that added the surface {@link SWEEP} had no row for.
 *
 * Its own constant rather than a bump of {@link SWEEP}, for the reason `specifications.ts` keeps its
 * read stamps apart: re-dating the older one would claim a re-read of every row it covers, when this
 * sweep opened only the surface it added.
 */
const GATE_SWEEP = "2026-09-22 vendor sweep";

/**
 * The sweep that re-read every row against the agent toolkit's v0.80.0 knowledge base.
 *
 * A row carries it only when that sweep moved or re-confirmed one of its fields; a row it did not
 * reopen keeps its older stamp.
 */
const NOVEMBER_SWEEP = "2026-11-30 vendor sweep";

/**
 * Claude's hosted surfaces — claude.ai, Claude Desktop, and Cowork.
 *
 * The surface where annotations decide whether a safety check runs, and where the catalog ceiling
 * is least established.
 */
export const claudeHostedGate: ClientGate = Object.freeze({
  id: "claude-hosted",
  displayName: "Claude — claude.ai, Desktop, Cowork",
  verifiedAgainst: NOVEMBER_SWEEP,
  usesAnnotations: {
    statement:
      "Yes. 'Read-only tools can run without per-call confirmation, and destructive tools can " +
      "require it. Whether they do can depend on the user's settings, the organization's " +
      "settings, and the conversation's permission setting.'",
    source: VENDOR.ANTHROPIC_REVIEW_CRITERIA,
  },
  unannotatedConsequence: {
    statement:
      "is read as potentially destructive, so an Always allow the user grants it is still " +
      "checked in Auto mode or asked about — it never gets the benefit of the doubt a read-only " +
      "hint buys",
    source: VENDOR.ANTHROPIC_HOSTED_PERMISSIONS,
  },
  toolCap: {
    statement:
      "reported at ~256 tools aggregated across every connected connector, keeping the " +
      "alphabetically-first and truncating the rest — which severs a namespace mid-way rather " +
      "than dropping a coherent group",
    source: VENDOR.ANTHROPIC_AGGREGATE_TOOL_CEILING,
  },
  approvalDefault: {
    statement:
      "per tool — Always allow, Needs approval, Always ask or Blocked — then per conversation " +
      "mode; Auto is rolling out as the default on Pro, Max, Ultra and Team, where a " +
      "Needs-approval tool runs unless the automated check flags it, and Manual is the " +
      "Enterprise default",
    source: VENDOR.ANTHROPIC_HOSTED_PERMISSIONS,
  },
  classifier: {
    statement:
      "yes — in Auto mode an automated check 'reviews each action for safety … and automatically " +
      "blocks anything it determines to be unsafe', and Anthropic says it 'can miss risky actions'",
    source: VENDOR.ANTHROPIC_HOSTED_PERMISSIONS,
  },
  adminOffSwitch: {
    statement:
      "organization connector settings, plus per-tool `ask` — which no allow rule overrides — and " +
      "`blocked`, which removes the tool before Claude ever sees it",
    source: VENDOR.ANTHROPIC_MANAGED_MCP,
  },
});

/** Claude Code — the surface with the richest server-steerable gate, and a classifier over it. */
export const claudeCodeGate: ClientGate = Object.freeze({
  id: "claude-code",
  displayName: "Claude Code",
  verifiedAgainst: SWEEP + "; annotation-driven retries and parallelism added from the " + NOVEMBER_SWEEP,
  usesAnnotations: {
    statement:
      "Yes — for approval, and since v2.1.307 for execution too: only read-only or idempotent " +
      "tools are retried after a dropped connection, and read-only tools run in parallel with " +
      "other reads. It honours two `_meta` keys besides — `anthropic/requiresUserInteraction` " +
      "prompts on every call in every permission mode, and `anthropic/maxResultSizeChars` raises " +
      "a tool's result threshold",
    source: VENDOR.ANTHROPIC_CLAUDE_CODE_CHANGELOG,
  },
  unannotatedConsequence: {
    statement:
      "is matched only by permission rules on `mcp__<server>__<tool>`, with no hint to justify an " +
      "automatic allow",
    source: VENDOR.ANTHROPIC_CLAUDE_CODE_MCP,
  },
  toolCap: {
    statement:
      "no documented cap; tool search defers loading by default on 4.5-class models, and a tool " +
      "whose schema fails the API's own checks is excluded at load time with the reason written " +
      "only to the client's log",
    source: VENDOR.ANTHROPIC_CLAUDE_CODE_MCP,
  },
  approvalDefault: {
    statement:
      "permission rules, auto-approved in `acceptEdits` / `auto` / `bypassPermissions` and denied " +
      "outright in `dontAsk`",
    source: VENDOR.ANTHROPIC_CLAUDE_CODE_MCP,
  },
  classifier: {
    statement:
      "yes — auto mode routes tool calls through a two-stage classifier whose first stage is told " +
      "to 'err on the side of blocking' (8.5% false positives, cut to 0.4% by a reasoning stage " +
      "that accepts 17% false negatives), and which is reasoning-blind by design, so nothing a " +
      "tool returns can argue its way past it",
    source: VENDOR.ANTHROPIC_AUTO_MODE,
  },
  adminOffSwitch: {
    statement:
      "`managed-mcp.json`, `allowedMcpServers` / `deniedMcpServers`, `allowManagedMcpServersOnly` " +
      "— a newly-blocked server disappears from `/mcp` and `claude mcp list` with no warning",
    source: VENDOR.ANTHROPIC_MANAGED_MCP,
  },
});

/** Interactive ChatGPT Chat custom MCP/plugin use; scheduled runs have their own row. */
export const chatgptGate: ClientGate = Object.freeze({
  id: "chatgpt",
  displayName: "ChatGPT Chat — interactive",
  verifiedAgainst:
    "2026-10-19 custom MCP guide, plugin guidelines and Help Center app action controls; " +
    "permission levels re-read in the " + NOVEMBER_SWEEP,
  usesAnnotations: {
    statement:
      "Yes. 'We respect the `readOnlyHint` tool annotation. Tools without this hint are treated " +
      "as write actions.'",
    source: VENDOR.OPENAI_DEVELOPER_MODE,
  },
  unannotatedConsequence: {
    statement:
      "is treated as a write; confirmation is the default, subject to applicable app permissions " +
      "and safety review — missing readOnlyHint does not imply a prompt on every call",
    source: VENDOR.OPENAI_DEVELOPER_MODE,
  },
  toolCap: {
    statement: "not documented",
    source: VENDOR.CHATGPT_TOOL_CAP_UNDOCUMENTED,
  },
  approvalDefault: {
    statement:
      "permission levels Always ask, Allow read-only tools, Allow low-risk tools and — for a " +
      "specific app or account only — Allow all tools; none overrides provider authorization, " +
      "workspace policy or safety protections",
    source: VENDOR.OPENAI_PERMISSION_LEVELS,
  },
  classifier: {
    statement:
      "some especially risky actions are blocked outright rather than presented for approval",
    source: VENDOR.OPENAI_RISKY_ACTIONS_BLOCKED,
  },
  adminOffSwitch: {
    statement:
      "workspace app access, role access and enabled Actions — and the workspace's own setting " +
      "decides whether new tools arrive enabled; Workspace Agent builder controls belong to a " +
      "different surface",
    source: VENDOR.OPENAI_APP_PERMISSIONS,
  },
});

/** No promise that an interactive approval carries into a later scheduled Chat run. */
export const chatgptScheduledChatGate: ClientGate = Object.freeze({
  id: "chatgpt-scheduled-chat",
  displayName: "ChatGPT Chat — scheduled tasks",
  verifiedAgainst: "2026-10-19 scheduled-tasks and app-permissions documentation; no live Chat reproduction",
  usesAnnotations: {
    statement:
      "plugin hints describe effects, not authority; scheduled Chat-specific interpretation " +
      "and cross-run approval persistence are not established",
    source: VENDOR.OPENAI_SCHEDULED_APPROVAL_PERSISTENCE,
  },
  unannotatedConsequence: {
    statement:
      "has no documented scheduled-run exemption; the custom-server guide treats missing " +
      "readOnlyHint as a write, but exact scheduled approval behavior must be verified in Chat",
    source: VENDOR.OPENAI_SCHEDULED_APPROVAL_PERSISTENCE,
  },
  toolCap: {
    statement: "not documented for scheduled Chat runs",
    source: VENDOR.CHATGPT_TOOL_CAP_UNDOCUMENTED,
  },
  approvalDefault: {
    statement: "actions needing approval pause the task until reviewed; writes may need approval",
    source: VENDOR.OPENAI_SCHEDULED_APPROVALS,
  },
  classifier: {
    statement: "safety protections still apply; no published classifier threshold predicts an individual block",
    source: VENDOR.OPENAI_RISKY_ACTIONS_BLOCKED,
  },
  adminOffSwitch: {
    statement:
      "workspace app availability, persistent permissions and permitted actions — and a " +
      "persistent Always allow is withheld from managed-workspace members, automatically " +
      "available connections and actions needing extra safety review, while a finance plugin " +
      "confirms each transaction even in a scheduled task",
    source: VENDOR.OPENAI_PERMISSION_LEVELS,
  },
});

/**
 * VS Code Copilot on its default harness — the Copilot harness, the runtime VS Code shares with the
 * Copilot CLI and app, and the default for new sessions since VS Code 1.143.
 *
 * The export keeps its name because it still describes what a user of "VS Code Copilot" gets by
 * default. The deprecated Local harness disagrees with it on annotations and on the tool cap, so it
 * has its own row (MCT02): {@link vscodeLocalHarnessGate}.
 */
export const vscodeCopilotGate: ClientGate = Object.freeze({
  id: "vscode-copilot",
  displayName: "VS Code Copilot — Copilot harness (also the Copilot CLI and app)",
  verifiedAgainst: NOVEMBER_SWEEP,
  usesAnnotations: {
    statement:
      "as behaviour, not permission — 'Don't assume every call prompts the user or that " +
      "`readOnlyHint` bypasses approval. Tool annotations describe behavior, not permission " +
      "grants'; third-party read-only tools follow the user's permission rules",
    source: VENDOR.MICROSOFT_VSCODE_ANNOTATIONS,
  },
  unannotatedConsequence: {
    statement:
      "follows the user's permission rules like any other tool — no documented exclusion, and no " +
      "documented exemption either",
    source: VENDOR.MICROSOFT_VSCODE_ANNOTATIONS,
  },
  toolCap: {
    statement:
      "no ceiling documented; tools are deferred behind client-side search, so a description's " +
      "wording decides whether a tool is found more than the count does",
    source: VENDOR.COPILOT_HARNESS_TOOL_CAP_UNVERIFIED,
  },
  approvalDefault: {
    statement:
      "permission levels Manual (the approval settings), Assisted and Allow all; an admin can " +
      "permit Assisted while blocking Allow all",
    source: VENDOR.MICROSOFT_VSCODE_AGENT_TOOLS,
  },
  classifier: {
    statement:
      "yes, at the Assisted level — 'an LLM judge to assess each tool call. Calls that the judge " +
      "does not approve require your confirmation'; its criteria are not published",
    source: VENDOR.MICROSOFT_VSCODE_AGENT_TOOLS,
  },
  adminOffSwitch: {
    statement:
      "an organization MCP policy covering Business and Enterprise only — not reliably off by " +
      "default, since an unconfigured policy took the enterprise's new-features default — plus " +
      "managed allowlists that block any server whose URL holds an unresolved `${VAR}`; 'the " +
      "server is invisible for one user and works for another' is a policy symptom, not a defect",
    source: VENDOR.GITHUB_COPILOT_MCP_POLICY,
  },
});

/**
 * VS Code's Local harness — deprecated in 1.146, with removal announced for February 2027, and the
 * surface the 128-tool ceiling belongs to.
 *
 * Kept while it ships, because a user who has not moved still runs it, and its contract differs
 * from {@link vscodeCopilotGate} on the two fields a server can act on.
 */
export const vscodeLocalHarnessGate: ClientGate = Object.freeze({
  id: "vscode-local-harness",
  displayName: "VS Code Copilot — Local harness (deprecated)",
  verifiedAgainst: NOVEMBER_SWEEP,
  usesAnnotations: {
    statement:
      "Yes — '`readOnlyHint` affects default pre-execution confirmation, and `openWorldHint` " +
      "affects confirmation of tool results'",
    source: VENDOR.MICROSOFT_VSCODE_ANNOTATIONS,
  },
  unannotatedConsequence: {
    statement: "is confirmed before it runs, by default, like every tool not marked read-only",
    source: VENDOR.MICROSOFT_VSCODE_ANNOTATIONS,
  },
  toolCap: {
    statement:
      "128 per request, a hard error above it — and it counts every tool in the request, the " +
      "editor's built-ins and every other enabled server included, so a user with several servers " +
      "can be unable to run chat at all",
    source: VENDOR.MICROSOFT_VSCODE_AGENT_TOOLS,
  },
  approvalDefault: {
    statement:
      "confirmation per tool, with the input shown and editable; global and session auto-approve " +
      "settings exist, and a sandboxed server's calls auto-approve",
    source: VENDOR.MICROSOFT_VSCODE_AGENT_TOOLS,
  },
  classifier: {
    statement: "none — the Assisted level's judge is Copilot-harness only",
    source: VENDOR.MICROSOFT_VSCODE_AGENT_TOOLS,
  },
  adminOffSwitch: {
    statement: "the same organization MCP policy and managed allowlists as the Copilot harness",
    source: VENDOR.GITHUB_COPILOT_MCP_POLICY,
  },
});

/** Cursor's editor, CLI and Cloud Agents — a documented classifier, a contested ceiling. */
export const cursorGate: ClientGate = Object.freeze({
  id: "cursor",
  displayName: "Cursor",
  verifiedAgainst: NOVEMBER_SWEEP,
  usesAnnotations: {
    statement: "not established either way",
    source: VENDOR.ANNOTATION_HANDLING_UNVERIFIED,
  },
  unannotatedConsequence: {
    statement: "not established either way — publish the hints regardless; the cost is nil",
    source: VENDOR.ANNOTATION_HANDLING_UNVERIFIED,
  },
  toolCap: {
    statement:
      "an undocumented ceiling that existed, may have moved, and has never been published — ~40 " +
      "is widely repeated and a later report has 80+ with no warning",
    source: VENDOR.CURSOR_TOOL_CEILING,
  },
  approvalDefault: {
    statement:
      "from Cursor 3.6, Auto-review: allowlisted tools run immediately and the rest go to a " +
      "safety classifier; the Allowlist mode keeps the older ask-first behaviour",
    source: VENDOR.ANYSPHERE_CURSOR_MCP,
  },
  classifier: {
    statement:
      "yes — it leans toward allowing calls that 'only draft, preview, plan, or read' and toward " +
      "blocking ones that 'send, post, publish, apply, or delete', so a write's verb is read; " +
      "Cursor calls it an approval convenience rather than a security boundary",
    source: VENDOR.ANYSPHERE_CURSOR_MCP,
  },
  adminOffSwitch: {
    statement:
      "a managed `mcpAllowlist` in `server:tool` form, whose sources replace one another rather " +
      "than merge, plus enterprise command and URL patterns",
    source: VENDOR.ANYSPHERE_CURSOR_MCP,
  },
});

/**
 * The Cursor Agent SDK — **a surface that drops an unannotated tool from dry runs.**
 *
 * Its own row rather than a field on {@link cursorGate} (MCT02): the editor documents nothing about
 * annotations, and the SDK documents acting on them decisively.
 */
export const cursorAgentSdkGate: ClientGate = Object.freeze({
  id: "cursor-agent-sdk",
  displayName: "Cursor Agent SDK",
  verifiedAgainst: NOVEMBER_SWEEP,
  usesAnnotations: {
    statement:
      "Yes — a connection keeps each tool's annotations; in a dry run read-only tools run and " +
      "write tools are stubbed",
    source: VENDOR.CURSOR_AGENT_SDK_CONNECTIONS,
  },
  unannotatedConsequence: {
    statement:
      "**is unavailable in a dry-run session** and runs only once — never retried — elsewhere",
    source: VENDOR.CURSOR_AGENT_SDK_CONNECTIONS,
  },
  toolCap: {
    statement: "whatever the developer's connection advertises",
    source: VENDOR.CURSOR_AGENT_SDK_CONNECTIONS,
  },
  approvalDefault: {
    statement:
      "no end-user approval prompt documented — the developer's code runs the agent, and a dry " +
      "run stubs writes instead of asking",
    source: VENDOR.CURSOR_AGENT_SDK_CONNECTIONS,
  },
  classifier: {
    statement: "none documented",
    source: VENDOR.CURSOR_AGENT_SDK_CONNECTIONS,
  },
  adminOffSwitch: {
    statement: "the developer's own code",
    source: VENDOR.CURSOR_AGENT_SDK_CONNECTIONS,
  },
});

/** Codex CLI — annotations decide concurrency and, under the `writes` mode, the prompt. */
export const codexCliGate: ClientGate = Object.freeze({
  id: "codex-cli",
  displayName: "Codex CLI",
  verifiedAgainst: SWEEP + "; approval configuration re-read 2026-10-19; annotation handling and " +
    "tool-list freshness re-read in the " + NOVEMBER_SWEEP,
  usesAnnotations: {
    statement:
      "Yes — `readOnlyHint` tools run concurrently with other reads, and a server's " +
      "`default_tools_approval_mode = writes` prompts for every tool not marked read-only",
    source: VENDOR.CODEX_ANNOTATION_HANDLING,
  },
  unannotatedConsequence: {
    statement:
      "runs serially, and is prompted for under the `writes` approval mode; app-only " +
      "destructive/open-world blocking settings do not establish a hard block for an arbitrary " +
      "MCP server",
    source: VENDOR.CODEX_ANNOTATION_HANDLING,
  },
  toolCap: {
    statement:
      "not documented — and the list is fetched once per connection, with `list_changed` ignored " +
      "by default and an in-memory catalog up to 30 minutes old",
    source: VENDOR.CODEX_TOOL_CAP_UNDOCUMENTED,
  },
  approvalDefault: {
    statement: "follows approval policy and per-server/per-tool MCP approval modes",
    source: VENDOR.OPENAI_CODEX_MCP,
  },
  classifier: {
    statement:
      "eligible approval prompts can be delegated to the reviewer subagent with " +
      "`approvals_reviewer: auto_review`; already-allowed actions are not re-reviewed",
    source: VENDOR.OPENAI_CODEX_MCP,
  },
  adminOffSwitch: {
    statement: "`requirements.toml` for managed organizations",
    source: VENDOR.OPENAI_CODEX_MCP,
  },
});

/**
 * The Messages API connector — **the surface with no gate at all**.
 *
 * Kept in the matrix precisely because it has nothing to describe. It is the reason MCP13 exists:
 * whatever the other rows say, every catalog a server publishes is reachable from here, where no
 * human will confirm anything.
 */
export const messagesApiGate: ClientGate = Object.freeze({
  id: "messages-api",
  displayName: "Claude Messages API connector",
  verifiedAgainst: SWEEP,
  usesAnnotations: {
    statement: "not applicable — there is no user interface to steer",
    source: VENDOR.ANTHROPIC_MESSAGES_CONNECTOR,
  },
  unannotatedConsequence: {
    statement: "runs, like every other tool here — there is nothing to withhold",
    source: VENDOR.ANTHROPIC_MESSAGES_CONNECTOR,
  },
  toolCap: {
    statement: "whatever the developer sends",
    source: VENDOR.ANTHROPIC_MESSAGES_CONNECTOR,
  },
  approvalDefault: {
    statement: "**none — there is no human to prompt**",
    source: VENDOR.ANTHROPIC_MESSAGES_CONNECTOR,
  },
  classifier: {
    statement: "none",
    source: VENDOR.ANTHROPIC_MESSAGES_CONNECTOR,
  },
  adminOffSwitch: {
    statement: "the developer's own code",
    source: VENDOR.ANTHROPIC_MESSAGES_CONNECTOR,
  },
});

/**
 * GitHub Copilot code review — **the surface that refuses silently**.
 *
 * Every other row here describes friction: a confirmation, a lost auto-approval, a truncated list.
 * This one describes disappearance. A tool that does not set `readOnlyHint: true` is excluded from
 * the run, so it raises no error, reaches no prompt, and produces no request the server could log —
 * the operator sees "the server does not work" with nothing anywhere to debug.
 *
 * Its own row rather than a field on {@link vscodeCopilotGate}, per MCT02. They are surfaces of one
 * vendor that disagree on the only question this row exists to answer: the editor's harnesses
 * confirm or rule-check an unannotated tool, and code review *documents* dropping it.
 */
export const copilotCodeReviewGate: ClientGate = Object.freeze({
  id: "copilot-code-review",
  displayName: "GitHub Copilot code review",
  verifiedAgainst: GATE_SWEEP + "; repository MCP setting added from the " + NOVEMBER_SWEEP,
  usesAnnotations: {
    statement:
      "requires `annotations.readOnlyHint: true` on every tool in the `tools/list` response — the " +
      "only surface that states an annotation requirement in its own documentation rather than " +
      "having one reported of it",
    source: VENDOR.GITHUB_COPILOT_CODE_REVIEW_TOOLS,
  },
  unannotatedConsequence: {
    statement:
      "**is excluded from the run entirely** when the annotation is missing or `false` — no error, " +
      "no prompt, and no request reaching the server, so the absence is invisible from both ends",
    source: VENDOR.GITHUB_COPILOT_CODE_REVIEW_TOOLS,
  },
  toolCap: {
    statement:
      "no published count — but the cloud agent's `tools` field is a required allowlist, so the " +
      "effective list is whatever the consumer enumerated there, not whatever the server serves",
    source: VENDOR.GITHUB_COPILOT_CODE_REVIEW_TOOLS,
  },
  approvalDefault: {
    statement:
      "no interactive approval — the review runs with no human present, so exclusion is the whole " +
      "of the gate",
    source: VENDOR.GITHUB_COPILOT_CODE_REVIEW_TOOLS,
  },
  classifier: {
    statement: "no tool-call classifier documented",
    source: VENDOR.COPILOT_CODE_REVIEW_CLASSIFIER_UNDOCUMENTED,
  },
  adminOffSwitch: {
    statement:
      "a repository setting — 'Allow Copilot to use MCP tools when reviewing pull requests', " +
      "enabled by default — on top of the organization MCP policy that governs the other Copilot " +
      "surfaces",
    source: VENDOR.GITHUB_COPILOT_CODE_REVIEW_TOOLS,
  },
});

/**
 * Every client surface whose gate this package can describe, in the order a finding names them.
 *
 * Ordered by how decisively the surface acts on what a server publishes, so a reader hits the
 * consequences they can do something about first, and ends on the one that proves the point:
 * a surface where nothing will ask.
 *
 * The surfaces that exclude an unannotated tool lead, because exclusion outranks every other
 * consequence in the list: the surfaces below them make a tool harder to run, and those make it
 * absent.
 */
export const CLIENT_GATES: readonly ClientGate[] = Object.freeze([
  copilotCodeReviewGate,
  cursorAgentSdkGate,
  chatgptGate,
  chatgptScheduledChatGate,
  claudeHostedGate,
  claudeCodeGate,
  vscodeCopilotGate,
  vscodeLocalHarnessGate,
  codexCliGate,
  cursorGate,
  messagesApiGate,
]);

/**
 * Render what an unannotated tool costs, client by client.
 *
 * Built from {@link CLIENT_GATES} rather than written out, so a re-verification that moves one
 * client's behaviour moves every finding that quotes it — there is one place to edit, and it is the
 * place carrying the citation.
 *
 * @param gates - The surfaces to describe. Defaults to every one this package knows.
 * @returns One line per surface, each naming the client and what it does.
 */
export function unannotatedConsequences(
  gates: readonly ClientGate[] = CLIENT_GATES,
): string {
  return gates
    .map((gate) => {
      const { statement, source } = gate.unannotatedConsequence;
      return `      · ${gate.displayName} [${source.grade.toUpperCase()}] — ${statement}` +
        (source.caveat ? ` (${source.caveat})` : "");
    })
    .join("\n");
}

/**
 * Render the tool caps, each with the grade of the source behind it.
 *
 * **The grades are the point.** Exactly one of these numbers is published by the vendor whose
 * client enforces it; the rest are community reports, one of them contested between two figures
 * that differ by a factor of two. A summary that printed them as a flat list of numbers would be
 * the failure mode of every "how many tools is too many" article, so each line says how much to
 * trust it.
 *
 * @param gates - The surfaces to describe. Defaults to every one this package knows.
 * @returns One line per surface, each naming the client, the cap, and its evidence grade.
 */
export function toolCapSummary(
  gates: readonly ClientGate[] = CLIENT_GATES,
): string {
  return gates
    .map(
      (gate) =>
        `      · ${gate.displayName} [${gate.toolCap.source.grade.toUpperCase()}] — ` +
        gate.toolCap.statement,
    )
    .join("\n");
}
