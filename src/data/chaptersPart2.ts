import type { ChapterData } from '../types/curriculum';

export const CHAPTERS_PART_2: ChapterData[] = [
  {
    id: 'ch-7',
    number: 7,
    partId: 'part-3',
    partLabel: 'Part III · Agentic AI Engineering',
    title: 'Agent Design Patterns',
    subtitle: 'Complete Engineering Catalog of All 14 Production Agent & Workflow Patterns, Failure Modes, and Python Implementations',
    readingTimeMin: 32,
    difficulty: 'Intermediate',
    diagramIds: ['react-pattern', 'planning-agent', 'multi-agent-supervisor'],
    learningObjectives: [
      'Select the optimal architecture among all 14 established agentic patterns based on determinism, latency, cost, and risk.',
      'Compare workflow patterns (Prompt Chaining, Routing, Parallelization, Orchestrator-Worker, Evaluator-Optimizer) against autonomous topologies (ReAct, Planning, Reflection, Hierarchical, Supervisor, Blackboard, Event-Driven, State-Machine, HITL).',
      'Identify the specific failure scenario for each pattern and build structural mitigations in Python.',
    ],
    whyItExists:
      'Reaching for a single generic agent loop for every engineering problem causes avoidable latency, cost, and instability. Just as software engineers choose deliberately between pipelines, state machines, pub/sub buses, and supervisors, agent engineers compose proven structural patterns matched to the task’s uncertainty profile.',
    howItWorksInternally:
      'Every pattern defines two things: **who controls the next transition** (deterministic code vs. LLM router vs. supervisor) and **how intermediate artifacts flow** (linear chain, fan-out/fan-in parallel branches, shared blackboard state, event bus, or explicit finite state machine). Starting with deterministic workflow patterns and upgrading to open-ended patterns only where uncertainty demands it yields the highest production reliability.',
    sections: [
      {
        id: 'patterns-workflow-tier',
        title: 'Foundational Workflow Patterns (1–5)',
        paragraphs: [
          'These five composable workflow patterns deliver the vast majority of real enterprise AI value because control flow stays visible and auditable in Python code.',
        ],
        table: {
          title: 'Workflow Patterns: Architecture, Trade-offs & Failure Scenarios',
          headers: ['Pattern', 'Execution Flow', 'Ideal Use Cases', 'Pros / Cons', 'Primary Failure Scenario'],
          rows: [
            ['1. Prompt Chaining', 'Step A -> Validate -> Step B -> Validate -> Step C', 'Outline -> Draft -> Translate; Extract -> Verify -> Format', 'Pro: High accuracy per focused step. Con: Additive latency.', 'Error propagation if Step A gate is missing'],
            ['2. Routing', 'Input -> Classifier -> Specialized Branch (1 of N)', 'Support triage, model tiering (small vs frontier)', 'Pro: Tight prompts & lower cost. Con: Misclassification leaks.', 'Low-confidence inputs routed to wrong specialist'],
            ['3. Parallelization', 'Fan-out N independent calls -> Aggregator (Sectioning / Voting)', 'Multi-aspect doc review, parallel guardrails + generation', 'Pro: Cuts wall-clock latency; voting boosts accuracy. Con: N× token cost.', 'Straggler branch delays fan-in without per-branch timeouts'],
            ['4. Orchestrator-Worker', 'Central LLM dynamically splits work -> Parallel Workers -> Synthesizer', 'Codebase refactors across unknown file sets, multi-source research', 'Pro: Adapts to unpredictable subtask counts. Con: Harder latency SLA.', 'Orchestrator spawns too many redundant subtasks without cap'],
            ['5. Evaluator-Optimizer', 'Generator -> Evaluator (Rubric/Tests) -> Loop if Fail', 'Code + unit tests, SQL query repair, strict policy copy', 'Pro: Measurable quality lift. Con: Extra turns/cost.', 'Oscillating revisions if evaluator criteria are vague'],
          ],
        },
      },
      {
        id: 'patterns-autonomous-tier',
        title: 'Autonomous, Multi-Agent & Systems Patterns (6–14)',
        paragraphs: [
          'When tasks involve multi-turn tool discovery, asynchronous events, cross-team specialization, or compliance sign-offs, combine the following nine patterns.',
        ],
        table: {
          title: 'Autonomous & Enterprise Topology Patterns (6–14)',
          headers: ['Pattern', 'Architecture & Flow', 'Ideal Use Cases', 'Pros / Cons', 'Failure Scenario & Mitigation'],
          rows: [
            ['6. ReAct', 'Loop(Reason -> Tool Act -> Observe)', 'Exploratory debugging, dynamic Q&A over tools', 'Pro: Flexible. Con: Drifts on long horizons.', 'Infinite retry loop -> cap steps + call signature dedup'],
            ['7. Planning Agent', 'Planner DAG -> Worker Exec -> Progress Check -> Replan', 'Multi-phase reports, complex migrations', 'Pro: Global coherence & cheaper workers. Con: Stale plan.', 'Replan thrashing -> max 2 replans + deterministic DAG check'],
            ['8. Reflection Agent', 'Draft -> Tool/Test Critique -> Targeted Revision', 'Code generation, security review, math verification', 'Pro: Catches subtle bugs. Con: Sycophantic drift without tests.', 'Degrading valid draft -> anchor critique in deterministic checks'],
            ['9. Hierarchical Agents', 'Executive Agent -> Mid-Managers -> Leaf Tool Agents', 'Large enterprise workflows spanning distinct departments', 'Pro: Isolates context & tools. Con: High latency & delegation drift.', 'Telephone-game distortion -> typed schemas & max depth = 2'],
            ['10. Supervisor', 'Central Supervisor owns state & delegates to specialists', 'Research + Analysis + Coding + Review teams', 'Pro: Single audit point & clear routing. Con: Supervisor bottleneck.', 'Ping-pong delegation -> max handoff budget'],
            ['11. Blackboard', 'Shared structured workspace; specialists read/write asynchronously', 'Complex diagnosis, collaborative design synthesis', 'Pro: Decoupled contributors. Con: Write conflicts.', 'Stale overwrites -> optimistic locking (version field)'],
            ['12. Event-Driven', 'Message broker (Kafka/Redis) triggers stateless agent consumers', 'Alert triage, continuous compliance monitoring', 'Pro: High scalability & resilience. Con: Event storm risk.', 'Trigger loops (Agent A triggers B triggers A) -> correlation_id + hop TTL'],
            ['13. State-Machine', 'Explicit FSM states + guarded transitions + checkpoints', 'Regulated onboarding, multi-day order ops', 'Pro: 100% auditable legal transitions. Con: Upfront modeling cost.', 'Unhandled edge state -> explicit ERROR & ESCALATED terminal states'],
            ['14. Human Approval (HITL)', 'Pause state -> Signed Human Decision -> Resume/Abort', 'Financial transfers, prod deploys, external emails', 'Pro: Eliminates catastrophic autonomy risk. Con: Async human wait.', 'Approval fatigue -> batch low-risk, surface concise diff + impact'],
          ],
        },
      },
    ],
    practicalExample: {
      title: 'Composing 4 Patterns Together: Enterprise PR Security Reviewer',
      scenario: 'A team builds an automated pull-request review system for a 200-engineer monorepo.',
      walkthrough: [
        'Event-Driven trigger listens to GitHub `pull_request.opened` webhooks with an idempotent commit-SHA deduplication key.',
        'Router skips documentation-only PRs deterministically and sends code diffs to the review pipeline.',
        'Parallelization runs three focused checks simultaneously: (a) deterministic static analyzer (Semgrep/Ruff), (b) Auth/RBAC specialist prompt, and (c) SQL/Injection specialist prompt.',
        'Evaluator-Optimizer deduplicates findings against the actual diff line numbers so zero fabricated line citations are posted, then posts an advisory PR comment (Human Approval remains required to merge).',
      ],
    },
    codeExamples: [
      {
        id: 'ch7-patterns-suite',
        title: 'Composable Python Implementations: Router, Parallel Fan-Out & Evaluator-Optimizer',
        language: 'python',
        filename: 'agent_patterns.py',
        summary: 'Working async Python implementations of three high-leverage patterns (Routing, Parallelization with timeouts, and Evaluator-Optimizer with bounded retries).',
        whyDesigned:
          'Shows how clean, idiomatic `asyncio` and Pydantic code implements production agent patterns with zero hidden framework overhead.',
        installCmd: 'pip install pydantic>=2.7',
        code: `import asyncio
from typing import Awaitable, Callable
from pydantic import BaseModel


class EvalResult(BaseModel):
    passed: bool
    feedback: str


# Pattern 2: Deterministic + Semantic Router
async def route_request(
    text: str,
    classifier: Callable[[str], Awaitable[str]],
    handlers: dict[str, Callable[[str], Awaitable[str]]],
    fallback: Callable[[str], Awaitable[str]],
) -> str:
    route = await classifier(text)
    handler = handlers.get(route, fallback)
    return await handler(text)


# Pattern 3: Parallel Fan-Out with Per-Branch Timeout Isolation
async def parallel_analyze(
    payload: str,
    analyzers: dict[str, Callable[[str], Awaitable[str]]],
    timeout_sec: float = 8.0,
) -> dict[str, str]:
    async def _run_one(name: str, fn: Callable[[str], Awaitable[str]]) -> tuple[str, str]:
        try:
            res = await asyncio.wait_for(fn(payload), timeout=timeout_sec)
            return name, res
        except asyncio.TimeoutError:
            return name, "TIMEOUT: branch skipped"

    pairs = await asyncio.gather(*(_run_one(n, f) for n, f in analyzers.items()))
    return dict(pairs)


# Pattern 5: Bounded Evaluator-Optimizer Loop
async def evaluator_optimizer(
    objective: str,
    generate: Callable[[str, str | None], Awaitable[str]],
    evaluate: Callable[[str], Awaitable[EvalResult]],
    max_rounds: int = 3,
) -> dict[str, object]:
    feedback: str | None = None
    draft = ""
    for round_idx in range(1, max_rounds + 1):
        draft = await generate(objective, feedback)
        verdict = await evaluate(draft)
        if verdict.passed:
            return {"status": "passed", "rounds": round_idx, "artifact": draft}
        feedback = verdict.feedback
    return {"status": "max_rounds_reached", "rounds": max_rounds, "artifact": draft, "last_feedback": feedback}`,
        expectedInput: 'parallel_analyze("diff...", {"security": ..., "perf": ..., "style": ...}, timeout_sec=8.0)',
        expectedOutput: '{"security": "No injection risks", "perf": "O(n^2) loop on line 42", "style": "Clean"}',
        lineNotes: [
          { lines: '12–20', explanation: 'Always supply a safe `fallback` handler so unknown classifier outputs never raise `KeyError`.' },
          { lines: '29–36', explanation: 'Isolates each parallel branch inside `asyncio.wait_for` so one slow branch never stalls the entire fan-in.' },
          { lines: '47–55', explanation: 'Caps optimizer rounds strictly (`max_rounds=3`) and returns structured status even when criteria are not fully met.' },
        ],
        failureModes: [
          'Unbounded fan-out in Orchestrator-Worker causing provider 429 rate-limit cascades—use `asyncio.Semaphore(5)` to cap concurrency.',
          'Evaluator and Generator sharing vague prompts leading to infinite nitpicking.',
        ],
        securityNotes: [
          'In Event-Driven patterns, enforce a maximum event hop count (`hop_count <= 4`) to prevent infinite self-triggering agent storms.',
          'In Blackboard architectures, tag every written entry with `author_agent_id` and `trust_level` so untrusted external snippets cannot masquerade as verified policy.',
        ],
      },
    ],
    engineeringConsiderations: [
      'Always constrain concurrency in Parallelization and Orchestrator-Worker using `asyncio.Semaphore` so you respect downstream API and LLM rate limits.',
      'In State-Machine agents, explicitly enumerate illegal state transitions so runtime bugs fail loudly instead of silently corrupting state.',
    ],
    commonMistakes: [
      {
        mistake: 'Using a Hierarchical 4-level multi-agent tree for a task a 2-step Prompt Chain solves cleanly.',
        consequence: '5x latency, 8x token spend, and degraded signal-to-noise from repeated summarization across layers.',
        fix: 'Start with Prompt Chaining or Routing; only add orchestration complexity when measurements prove it is required.',
      },
    ],
    securityImplications: [
      'Every handoff or blackboard write between agents is a cross-agent prompt-injection vector; validate data schemas between nodes.',
    ],
    performanceConsiderations: [
      'Parallelization turns 3 sequential 2-second LLM calls (6s total) into ~2.2s wall-clock time for identical token cost.',
    ],
    realWorldUseCases: [
      { domain: 'Legal Contract Review', application: 'Parallel sectioning across Indemnity, Liability, and Termination clauses followed by deterministic summary aggregation.', boundaryNote: 'Each clause analyzer cites verbatim contract text.' },
      { domain: 'Regulated FinTech Onboarding', application: 'State-Machine agent combining KYC API checks, document extraction, and HITL compliance approval.', boundaryNote: 'Immutable audit trail per FSM state transition.' },
    ],
    bestPractices: [
      'Draw the explicit state/control diagram before writing agent code.',
      'Combine deterministic validators with LLM evaluators inside Evaluator-Optimizer loops.',
    ],
    keyTakeaways: [
      'Workflow patterns (Chaining, Routing, Parallelization, Evaluator-Optimizer) outperform open-ended loops on predictability, latency, and cost for structured domains.',
      'Every autonomous pattern requires explicit structural bounds: max steps, max handoffs, hop TTLs, concurrency semaphores, and HITL gates.',
    ],
    quiz: [
      {
        id: 'q7-1',
        type: 'mcq',
        question: 'Which pattern is best suited when an incoming request must be checked independently for security, performance, and API compatibility with minimal wall-clock latency?',
        options: ['Prompt Chaining', 'Parallelization (Sectioning Fan-Out)', 'Hierarchical 3-tier Agents', 'Single sequential ReAct loop'],
        correctIndex: 1,
        explanation:
          'Parallelization executes independent aspect analyzers concurrently via asyncio.gather with per-branch timeouts, minimizing total latency.',
      },
      {
        id: 'q7-2',
        type: 'scenario',
        question: 'In an Event-Driven multi-agent system, Agent A listens to ticket updates and posts comments, while Agent B listens to comments and updates ticket tags—causing an infinite billing storm. What control prevents this?',
        options: [
          'Raising LLM temperature to 0.8.',
          'Adding a deterministic correlation_id, actor loop-check (ignore self/agent events), and max hop_count TTL on event envelopes.',
          'Switching from JSON to YAML.',
          'Adding a longer system prompt telling agents not to loop.',
        ],
        correctIndex: 1,
        explanation:
          'Distributed event-driven systems must enforce loop prevention deterministically at the message-envelope layer using correlation IDs, actor filters, and hop TTLs.',
      },
    ],
    sources: [
      { label: 'Anthropic — Building Effective Agents (Workflow & Agent Patterns)', url: 'https://www.anthropic.com/engineering/building-effective-agents' },
    ],
  },
  {
    id: 'ch-8',
    number: 8,
    partId: 'part-4',
    partLabel: 'Part IV · Tools and Function Calling',
    title: 'Tool Calling and Function Calling',
    subtitle: 'JSON Schemas, Parallel Execution, Dynamic Registration, and the Strict Proposal-vs-Execution Boundary',
    readingTimeMin: 26,
    difficulty: 'Intermediate',
    diagramIds: ['tool-calling'],
    learningObjectives: [
      'Explain the exact protocol boundary between an LLM proposing a tool call and your application runtime validating and executing it.',
      'Author crisp, unambiguous JSON Schemas / Pydantic models that maximize tool-selection accuracy while minimizing token overhead.',
      'Build a complete multi-tool Python agent integrating a safe Calculator, Mock Weather API, Mock Web Search, SQLite Database Lookup, and Path-Jailed File Reader.',
      'Implement parallel tool calling, structured error feedback, dynamic tool registration, and per-tool RBAC permissions.',
    ],
    whyItExists:
      'Without tools, an LLM is trapped inside its frozen training weights—unable to check current inventory, calculate exact financial figures, query a customer database, or trigger a workflow. Tool calling converts free-form language reasoning into typed, verifiable interactions with the real world.',
    howItWorksInternally:
      'Tool calling is a **two-party protocol**, not remote code execution inside the model. (1) Your application sends JSON Schema definitions of permitted tools alongside the conversation messages. (2) If the model determines external data or an action is needed, it stops generating user-facing prose and emits structured `tool_calls` containing a unique `id`, function `name`, and serialized JSON `arguments`. (3) Your application parses and validates the arguments with Pydantic, verifies caller permissions, executes the Python function locally or via API, and appends a `role: "tool"` message tied to that exact `tool_call_id`. (4) A second LLM inference call reads the grounded tool output and either issues additional calls or produces the final answer.',
    sections: [
      {
        id: 'schema-design',
        title: 'Designing High-Accuracy Tool Schemas & Descriptions',
        paragraphs: [
          'Tool schemas are part of your prompt interface. Vague names (`run_query`), overlapping responsibilities (`search_docs` vs. `find_info`), and untyped `dict` parameters are the #1 cause of wrong tool calls in production.',
          'Treat every tool schema like a public SDK contract: use explicit Python enums/literals, concise docstrings explaining **when to use and when NOT to use** the tool, clear unit specifications (`amount_cents: int`, `date_iso: str`), and narrow defaults.',
        ],
        bullets: [
          { label: 'Parallel Tool Calling', detail: 'Modern LLMs can emit multiple independent `tool_calls` in a single turn (e.g., fetching weather for 3 cities at once). Execute independent read-only calls concurrently with `asyncio.gather` and return each result mapped to its own `tool_call_id`.' },
          { label: 'Dynamic Tool Registration & Discovery', detail: 'When an organization has 100+ internal tools, injecting all schemas bloats the prompt and confuses the router. Use a Tool Registry with role-based filtering and semantic tool retrieval (or MCP discovery) to expose only the 5–12 relevant tools for the current task.' },
          { label: 'Structured Tool Errors', detail: 'Never crash the agent on a recoverable tool failure. Return concise, actionable JSON (`{"error": "Order not found; verify format ORD-XXXX"}`) so the model can correct its query or inform the user.' },
        ],
      },
      {
        id: 'proposal-vs-execution',
        title: 'Critical Distinction: LLM Proposal vs. Application Execution',
        paragraphs: [
          'Inspect the interactive Tool Calling diagram above. A common misconception among beginners is that "the LLM called my database." In reality, **the LLM only emitted text tokens representing a JSON request**. Your deterministic gateway decides whether to honor, reject, sanitize, rate-limit, or require human approval for that request.',
        ],
        callout: {
          kind: 'security',
          title: 'Safe Calculator & File Reader Rule',
          body: 'Never implement a calculator tool with Python `eval()` (instant Remote Code Execution) and never implement a file reader with naive `open(user_path)` (instant `../../etc/passwd` path traversal). Use AST-parsed math expressions and resolved-root path jails.',
        },
      },
    ],
    practicalExample: {
      title: 'Full Multi-Tool Request-Response Lifecycle',
      scenario: 'User asks: "Compare the price of SKU-102 in our catalog with Seattle weather impact and calculate a 12% bulk discount on 25 units."',
      walkthrough: [
        'Turn 1 (Model Proposal): LLM emits 3 parallel tool calls: `db_lookup_sku(sku="SKU-102")`, `get_weather(city="Seattle")`, and waits on exact price before calculating.',
        'Gateway Execution: Validates both Pydantic schemas, executes SQLite parameterized lookup (`$84.00`) and mock weather API (`Rain, 9C`) concurrently in 18 ms, returning two `role: "tool"` messages.',
        'Turn 2 (Model Proposal): LLM invokes `safe_calculator(expression="84.0 * 25 * 0.88")`.',
        'Gateway Execution: AST evaluator computes exact `1848.0` without `eval()`.',
        'Turn 3 (Final Synthesis): LLM returns exact grounded total (`$1,848.00`), SKU details, and weather note.',
      ],
    },
    codeExamples: [
      {
        id: 'ch8-multi-tool-agent',
        title: 'Complete Multi-Tool Python Registry (AST Calculator, Mock Weather, Mock Search, SQLite DB, Jailed File Reader)',
        language: 'python',
        filename: 'multi_tool_agent.py',
        summary: 'Production-hardened registry implementing all 5 canonical tools with strict Pydantic input validation, parameterized SQLite queries, AST-safe math, and path-jailed file reads.',
        whyDesigned:
          'Demonstrates real defensive tool engineering: every single tool enforces strict schemas, zero `eval()`, zero SQL string interpolation, and strict workspace sandboxing.',
        installCmd: 'pip install pydantic>=2.7',
        code: `import ast
import asyncio
import json
import operator
import sqlite3
from pathlib import Path
from typing import Any, Callable, Type
from pydantic import BaseModel, ConfigDict, Field, ValidationError


# --- 1. Safe AST Math Calculator (NO eval, NO exponent DoS, bounded AST nodes) ---
_OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.USub: operator.neg,
}
_MAX_AST_NODES = 32


def _eval_ast(node: ast.AST, depth: int = 0) -> float:
    if depth > 12:
        raise ValueError("Expression nesting depth exceeded")
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)) and not isinstance(node.value, bool):
        return float(node.value)
    if isinstance(node, ast.BinOp) and type(node.op) in _OPS:
        return _OPS[type(node.op)](_eval_ast(node.left, depth + 1), _eval_ast(node.right, depth + 1))
    if isinstance(node, ast.UnaryOp) and type(node.op) in _OPS:
        return _OPS[type(node.op)](_eval_ast(node.operand, depth + 1))
    raise ValueError("Unsupported arithmetic expression")


class CalcArgs(BaseModel):
    model_config = ConfigDict(extra="forbid")
    expression: str = Field(max_length=80, description="Basic arithmetic e.g. '(84 * 25) * 0.88'")


def safe_calculator(args: CalcArgs) -> dict[str, Any]:
    tree = ast.parse(args.expression, mode="eval")
    if sum(1 for _ in ast.walk(tree)) > _MAX_AST_NODES:
        raise ValueError("Expression complexity exceeds safety limit")
    return {"expression": args.expression, "result": round(_eval_ast(tree.body), 6)}


# --- 2. Mock Weather Lookup ---
class WeatherArgs(BaseModel):
    model_config = ConfigDict(extra="forbid")
    city: str = Field(min_length=2, max_length=60)


def mock_weather_lookup(args: WeatherArgs) -> dict[str, Any]:
    """Explicitly mocked external weather API for deterministic local testing."""
    fixtures = {"seattle": {"temp_c": 9, "condition": "Rain"}, "austin": {"temp_c": 24, "condition": "Clear"}}
    data = fixtures.get(args.city.strip().lower(), {"temp_c": 18, "condition": "Partly Cloudy (mock)"})
    return {"city": args.city, "source": "mock_weather_api", **data}


# --- 3. Mock Web Search ---
class SearchArgs(BaseModel):
    model_config = ConfigDict(extra="forbid")
    query: str = Field(min_length=3, max_length=160)
    top_k: int = Field(default=3, ge=1, le=5)


def mock_web_search(args: SearchArgs) -> dict[str, Any]:
    """Explicitly mocked web search returning bounded structured snippets."""
    return {
        "query": args.query,
        "source": "mock_search_index",
        "results": [
            {"title": f"Reference result 1 for {args.query}", "url": "https://example.org/docs/1"},
        ][: args.top_k],
    }


# --- 4. Parameterized SQLite Database Lookup ---
class ProductLookupArgs(BaseModel):
    model_config = ConfigDict(extra="forbid")
    sku: str = Field(pattern=r"^SKU-[0-9]{3,6}$")


def create_demo_db() -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE products (sku TEXT PRIMARY KEY, name TEXT, unit_price REAL, stock INT)")
    conn.execute("INSERT INTO products VALUES ('SKU-102', 'Industrial Sensor', 84.0, 140)")
    return conn


def make_db_lookup(conn: sqlite3.Connection) -> Callable[[ProductLookupArgs], dict[str, Any]]:
    def db_lookup(args: ProductLookupArgs) -> dict[str, Any]:
        # Parameterized query prevents SQL injection completely
        row = conn.execute(
            "SELECT sku, name, unit_price, stock FROM products WHERE sku = ?",
            (args.sku,),
        ).fetchone()
        if not row:
            return {"found": False, "sku": args.sku}
        return {"found": True, "sku": row[0], "name": row[1], "unit_price": row[2], "stock": row[3]}

    return db_lookup


# --- 5. Path-Jailed File Reader ---
class ReadFileArgs(BaseModel):
    model_config = ConfigDict(extra="forbid")
    relative_path: str = Field(min_length=1, max_length=120)


def make_jailed_file_reader(workspace_root: Path) -> Callable[[ReadFileArgs], dict[str, Any]]:
    root = workspace_root.resolve()

    def read_file(args: ReadFileArgs) -> dict[str, Any]:
        candidate = (root / args.relative_path).resolve()
        if not candidate.is_relative_to(root):
            raise PermissionError("Path traversal outside approved workspace denied.")
        if not candidate.is_file():
            return {"error": "File not found"}
        raw = candidate.read_bytes()[:4096]
        return {"path": args.relative_path, "content": raw.decode("utf-8", errors="replace")}

    return read_file


# --- Dynamic Async Tool Registry with Concurrency Cap, Timeout & Error Recovery ---
class ToolSpec(BaseModel):
    name: str
    description: str
    required_role: str
    args_model: Type[BaseModel]
    handler: Callable[[Any], dict[str, Any]]
    timeout_sec: float = 5.0
    max_output_bytes: int = 8192
    model_config = {"arbitrary_types_allowed": True}


class ToolRegistry:
    def __init__(self, max_concurrency: int = 4) -> None:
        self._tools: dict[str, ToolSpec] = {}
        self._sem = asyncio.Semaphore(max_concurrency)

    def register(self, spec: ToolSpec) -> None:
        self._tools[spec.name] = spec

    def export_schemas_for_role(self, user_roles: set[str]) -> list[dict[str, Any]]:
        """Expose ONLY permitted tool schemas to the LLM."""
        return [
            {
                "type": "function",
                "function": {
                    "name": t.name,
                    "description": t.description,
                    "parameters": t.args_model.model_json_schema(),
                },
            }
            for t in self._tools.values()
            if t.required_role in user_roles
        ]

    async def dispatch_one(
        self,
        tool_call_id: str,
        tool_name: str,
        raw_args: dict[str, Any],
        user_roles: set[str],
    ) -> dict[str, Any]:
        spec = self._tools.get(tool_name)
        if not spec or spec.required_role not in user_roles:
            return {"tool_call_id": tool_call_id, "status": "error", "error": f"Tool '{tool_name}' unauthorized."}
        try:
            validated = spec.args_model.model_validate(raw_args)
        except ValidationError as exc:
            # Return concise, model-recoverable schema feedback instead of crashing the loop
            return {"tool_call_id": tool_call_id, "status": "invalid_args", "error": exc.errors()[:2]}

        async with self._sem:
            try:
                out = await asyncio.wait_for(asyncio.to_thread(spec.handler, validated), timeout=spec.timeout_sec)
            except asyncio.TimeoutError:
                return {"tool_call_id": tool_call_id, "status": "timeout", "error": f"Timed out after {spec.timeout_sec}s"}
            except Exception as exc:
                return {"tool_call_id": tool_call_id, "status": "error", "error": f"{type(exc).__name__}: {str(exc)[:180]}"}

        encoded = json.dumps(out).encode("utf-8")
        if len(encoded) > spec.max_output_bytes:
            return {
                "tool_call_id": tool_call_id,
                "status": "truncated",
                "preview": encoded[: spec.max_output_bytes].decode("utf-8", errors="ignore"),
            }
        return {"tool_call_id": tool_call_id, "status": "ok", "result": out}

    async def dispatch_batch(
        self,
        tool_calls: list[dict[str, Any]],
        user_roles: set[str],
    ) -> list[dict[str, Any]]:
        """Execute parallel LLM tool_calls concurrently under bounded semaphore control."""
        return list(
            await asyncio.gather(
                *(self.dispatch_one(c["id"], c["name"], c["args"], user_roles) for c in tool_calls)
            )
        )`,
        expectedInput: 'await registry.dispatch_batch([{"id": "c1", "name": "safe_calculator", "args": {"expression": "84 * 25 * 0.88"}}], {"analyst"})',
        expectedOutput: '[{"tool_call_id": "c1", "status": "ok", "result": {"expression": "84 * 25 * 0.88", "result": 1848.0}}]',
        lineNotes: [
          { lines: '21–43', explanation: 'AST math evaluator rejects `ast.Pow` (preventing `9**9**9` CPU exhaustion), bounds recursion depth (`<=12`), and caps total AST nodes (`<=32`).' },
          { lines: '35, 48, 61, 78, 106', explanation: '`ConfigDict(extra="forbid")` ensures LLM-hallucinated or prompt-injected extra fields fail closed immediately.' },
          { lines: '165–187', explanation: '`dispatch_one` catches `ValidationError` cleanly into model-recoverable JSON, enforces per-tool `asyncio.wait_for` timeout inside an `asyncio.Semaphore`, and truncates oversized outputs safely by UTF-8 bytes.' },
          { lines: '189–198', explanation: '`dispatch_batch` runs parallel LLM `tool_calls` concurrently while mapping every response to its exact `tool_call_id`.' },
        ],
        failureModes: [
          'Model passes wrong argument type or extra field—caught cleanly by `ValidationError` and returned as actionable `invalid_args` JSON so the model can self-correct on the next turn.',
          'Slow downstream API hangs indefinitely—terminated deterministically by `asyncio.wait_for(..., timeout=spec.timeout_sec)` so the worker slot is freed.',
        ],
        securityNotes: [
          'Always enforce authorization at BOTH schema exposure AND execution dispatch (a prompt injection could try invoking a tool whose schema was hidden).',
          'Never expose raw SQL execution tools unless restricted to a read-only database user with statement timeout and row limits.',
        ],
      },
    ],
    engineeringConsiderations: [
      'Return structured, compact JSON from tools rather than verbose prose so downstream LLM reasoning stays accurate and economical.',
      'Include explicit `timeout_seconds` and `max_output_bytes` per tool registration.',
    ],
    commonMistakes: [
      {
        mistake: 'Using Python `eval()` for math tools or `subprocess.run(..., shell=True)` for CLI tools.',
        consequence: 'Trivial full server compromise via direct or indirect prompt injection.',
        fix: 'Use AST evaluators, argument arrays without `shell=True`, and ephemeral microVM sandboxes.',
      },
      {
        mistake: 'Registering 40 fine-grained REST endpoints directly as tools.',
        consequence: 'Huge input token cost on every turn and poor tool-selection accuracy.',
        fix: 'Wrap internal APIs into coarse-grained, task-oriented facade tools.',
      },
    ],
    securityImplications: [
      'Tool arguments originate from a probabilistic model exposed to untrusted text—treat every tool argument exactly like untrusted public internet input.',
      'Inject external API secrets inside the Tool Gateway, never inside LLM prompt context or tool arguments.',
    ],
    performanceConsiderations: [
      'Every tool JSON schema costs ~60–150 input tokens on every single turn of the loop; trim verbose boilerplate and unused optional parameters.',
    ],
    realWorldUseCases: [
      { domain: 'CRM & Sales Ops', application: 'Multi-tool agent querying CRM accounts, support tickets, and usage metrics in parallel.', boundaryNote: 'Read-only aggregation tools; CRM mutations require explicit user confirmation.' },
    ],
    bestPractices: [
      'Auto-generate JSON Schemas from Pydantic models so runtime validation and LLM schema definitions never drift.',
      'Write unit tests for every tool independently of the LLM.',
    ],
    keyTakeaways: [
      'The LLM proposes tool calls as JSON; deterministic application code validates, authorizes, and executes them.',
      'Defense-in-depth tool design pairs strict Pydantic schemas, parameterized queries, path jails, and AST-safe evaluators.',
    ],
    quiz: [
      {
        id: 'q8-1',
        type: 'mcq',
        question: 'Why must a Tool Registry enforce RBAC checks at `dispatch()` time even if unauthorized tool schemas were omitted from the LLM prompt?',
        options: [
          'To reduce JSON serialization size.',
          'Because a prompt injection or model hallucination can still emit a tool_call naming an unadvertised tool.',
          'Because Pydantic requires role checks to compile.',
          'To enable parallel tool calling.',
        ],
        correctIndex: 1,
        explanation:
          'Omitting a schema from the prompt is visibility filtering, not security enforcement. Always re-check caller permissions deterministically at dispatch.',
      },
      {
        id: 'q8-2',
        type: 'true-false',
        question: 'True or False: Using Python `eval()` inside an agent calculator tool is safe if the system prompt instructs the model to only pass math expressions.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation:
          'False. System prompts are not security boundaries; prompt injection can easily coerce `eval("__import__(\'os\').system(...)")`. Use a strict AST evaluator.',
      },
    ],
    sources: [
      { label: 'JSON Schema Specification (Draft 2020-12)', url: 'https://json-schema.org/specification' },
      { label: 'Pydantic v2 Validation & JSON Schema Docs', url: 'https://docs.pydantic.dev/latest/' },
    ],
  },
  {
    id: 'ch-9',
    number: 9,
    partId: 'part-5',
    partLabel: 'Part V · Memory, RAG & Knowledge Systems',
    title: 'Memory Engineering',
    subtitle: 'Working, Episodic, Semantic & Procedural Memory — Extraction, Consolidation, Decay, Tenant Isolation & Privacy',
    readingTimeMin: 24,
    difficulty: 'Intermediate',
    diagramIds: ['memory-agent'],
    learningObjectives: [
      'Architect multi-tier memory systems so agents recall relevant cross-session context without resending entire conversation logs.',
      'Implement memory extraction, deduplication/consolidation, conflict resolution, and TTL expiration.',
      'Enforce strict tenant/user isolation, encryption, and GDPR/right-to-erasure deletion across SQL and vector stores.',
      'Defend persistent memory against memory poisoning via indirect prompt injection.',
    ],
    whyItExists:
      'Sending an ever-growing transcript to the LLM on every turn fails quickly: token bills explode quadratically across turns, latency spikes, and older preferences vanish once the context window truncates. Memory engineering transforms raw conversational streams into structured, scoped, durable knowledge.',
    howItWorksInternally:
      'Rather than storing one giant message list, a production Memory Manager operates across three horizons: (1) **Active Working Memory** retains the last K raw turns plus a compact rolling summary of earlier turns in the active session; (2) **Asynchronous Memory Consolidation** runs after a session ends (or every N turns), using a small structured LLM pass to extract durable facts/preferences, reconcile contradictions (superseding old facts rather than duplicating them), and persist typed records with timestamps and TTLs; (3) **Scoped Retrieval** fetches only the top-K relevant memories matching `(tenant_id, user_id)` and injects them as delimited reference context.',
    sections: [
      {
        id: 'memory-lifecycle',
        title: 'The Complete Memory Lifecycle: Extract -> Consolidate -> Retrieve -> Update -> Expire',
        paragraphs: [
          'Naive memory implementations append every user sentence into a vector database. Within weeks, retrieval fills with contradictory, stale, and noisy fragments ("User prefers dark mode" alongside "User switched to light mode" and "User was debugging error 502 last Tuesday").',
        ],
        bullets: [
          { label: 'Extraction', detail: 'Selectively identify durable facts (preferences, ongoing projects, role constraints) into structured records—ignoring ephemeral chitchat.' },
          { label: 'Consolidation & Updates', detail: 'Before inserting a new memory, retrieve top similar existing memories and choose explicitly between `ADD`, `UPDATE` (supersede old fact with provenance timestamp), `NOOP` (duplicate), or `DELETE` (user retracted).' },
          { label: 'Composite Retrieval Scoring', detail: 'Rank candidate memories using weighted semantic similarity + recency decay + explicit importance score—not raw cosine similarity alone.' },
          { label: 'Expiration (TTL) & Pruning', detail: 'Attach expiration timestamps to episodic task memories (e.g., 90 days) while keeping explicitly confirmed profile preferences until updated or deleted.' },
        ],
      },
      {
        id: 'memory-privacy-isolation',
        title: 'Memory Isolation, Privacy & Deletion Governance',
        paragraphs: [
          'Memory is one of the highest-risk privacy surfaces in an enterprise agent. Mixing embeddings across tenants without hard partition filtering—or retaining unredacted credit cards and health data—creates severe compliance breaches.',
        ],
        callout: {
          kind: 'security',
          title: 'Memory Poisoning & Tenant Isolation',
          body: 'Never write unverified external web/email tool outputs directly into long-term memory as trusted user preferences—an attacker could plant a persistent prompt injection that triggers in every future session. Always enforce mandatory `(tenant_id, user_id)` predicates at the storage layer and support cascading deletion.',
        },
      },
    ],
    practicalExample: {
      title: 'Bounded Context Without Losing Cross-Session Preferences',
      scenario: 'A coding assistant helps a developer across 40 sessions over 3 months.',
      walkthrough: [
        'Active turn context sends only the last 6 messages (~1,200 tokens) + rolling session summary (~250 tokens) + top 4 retrieved user semantic memories (~180 tokens) = ~1,630 tokens instead of 95,000+ raw historical tokens.',
        'When the developer says "We migrated from Flask to FastAPI this week," the consolidator matches the existing memory `"Primary web framework: Flask"` and executes an `UPDATE` with `updated_at = now()`, preserving clean canonical truth.',
      ],
    },
    codeExamples: [
      {
        id: 'ch9-memory-manager',
        title: 'Tenant-Isolated Memory Store with Consolidation, Recency Scoring & Hard Delete',
        language: 'python',
        filename: 'memory_manager.py',
        summary: 'Implements scoped memory storage with upsert deduplication, TTL expiration, recency-weighted retrieval, and GDPR-compliant user purge.',
        whyDesigned:
          'Demonstrates how every memory operation enforces `(tenant_id, user_id)` scoping and provenance tracking before anything touches the LLM prompt.',
        installCmd: 'pip install pydantic>=2.7',
        code: `from datetime import datetime, timedelta, timezone
from math import exp
from pydantic import BaseModel, Field


class MemoryRecord(BaseModel):
    memory_id: str
    tenant_id: str
    user_id: str
    key: str  # Canonical slot key for clean updates, e.g. "preferred_framework"
    content: str = Field(max_length=500)
    importance: float = Field(default=0.7, ge=0.0, le=1.0)
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    expires_at: datetime | None = None


class ScopedMemoryManager:
    """Tenant-isolated memory layer supporting upsert consolidation, TTL, and purge."""

    def __init__(self) -> None:
        self._records: dict[tuple[str, str, str], MemoryRecord] = {}

    def upsert_fact(
        self,
        tenant_id: str,
        user_id: str,
        key: str,
        content: str,
        ttl_days: int | None = 90,
        importance: float = 0.8,
    ) -> MemoryRecord:
        now = datetime.now(timezone.utc)
        expires = now + timedelta(days=ttl_days) if ttl_days else None
        rec = MemoryRecord(
            memory_id=f"{tenant_id}:{user_id}:{key}",
            tenant_id=tenant_id,
            user_id=user_id,
            key=key,
            content=content,
            importance=importance,
            updated_at=now,
            expires_at=expires,
        )
        # Canonical slot key prevents contradictory duplicates
        self._records[(tenant_id, user_id, key)] = rec
        return rec

    def recall(self, tenant_id: str, user_id: str, query_terms: set[str], limit: int = 5) -> list[MemoryRecord]:
        now = datetime.now(timezone.utc)
        scored: list[tuple[float, MemoryRecord]] = []
        for (t_id, u_id, _), rec in self._records.items():
            if t_id != tenant_id or u_id != user_id:
                continue  # Mandatory tenant + user isolation
            if rec.expires_at and rec.expires_at <= now:
                continue  # Enforce TTL expiration
            words = set(rec.content.lower().split())
            lexical_overlap = len(words & query_terms) / max(len(query_terms), 1)
            age_days = max(0.0, (now - rec.updated_at).total_seconds() / 86400.0)
            recency = exp(-0.03 * age_days)
            score = (0.55 * lexical_overlap) + (0.25 * recency) + (0.20 * rec.importance)
            scored.append((score, rec))
        scored.sort(key=lambda pair: pair[0], reverse=True)
        return [r for _, r in scored[:limit]]

    def purge_user(self, tenant_id: str, user_id: str) -> int:
        """GDPR right-to-erasure: hard delete all memories for a user."""
        keys = [k for k in self._records if k[0] == tenant_id and k[1] == user_id]
        for k in keys:
            del self._records[k]
        return len(keys)`,
        expectedInput: 'mgr.upsert_fact("acme", "u1", "web_framework", "Migrated backend to FastAPI") -> mgr.recall("acme", "u1", {"fastapi", "backend"})',
        expectedOutput: '[MemoryRecord(key="web_framework", content="Migrated backend to FastAPI", ...)]',
        lineNotes: [
          { lines: '44', explanation: 'Keying semantic facts by `(tenant_id, user_id, canonical_key)` eliminates duplicate contradictory facts.' },
          { lines: '51–54', explanation: 'Enforces hard tenant/user isolation and TTL expiration before scoring candidates.' },
          { lines: '58–59', explanation: 'Combines relevance, exponential recency decay, and importance into a transparent composite score.' },
          { lines: '64–69', explanation: 'Provides deterministic hard-delete purge for privacy compliance.' },
        ],
        failureModes: [
          'Forgetting to delete corresponding embeddings from a secondary vector DB during `purge_user()`.',
          'Extracting sensitive PII (SSNs, API keys) into memory—run a PII scrubber before consolidation.',
        ],
        securityNotes: [
          'Encrypt memory tables at rest and enforce PostgreSQL Row-Level Security (RLS) by `tenant_id`.',
          'Allow users to inspect and delete stored agent memories transparently.',
        ],
      },
    ],
    engineeringConsiderations: [
      'Run memory extraction and consolidation asynchronously after responding to the user so it adds zero latency to interactive turns.',
      'Distinguish clearly between user-private memory, team-shared memory, and immutable org knowledge (RAG).',
    ],
    commonMistakes: [
      {
        mistake: 'Appending every turn verbatim to a vector store with no deduplication or TTL.',
        consequence: 'Contradictory memories pollute retrieval and degrade accuracy over time.',
        fix: 'Use structured upsert/consolidation with provenance timestamps and TTL decay.',
      },
    ],
    securityImplications: [
      'Persistent memory poisoning turns a one-time indirect prompt injection into a permanent backdoor—never auto-commit untrusted third-party tool outputs into procedural or system-level memory.',
    ],
    performanceConsiderations: [
      'Rolling summarization + top-K scoped memory keeps per-turn prompt size bounded O(1) instead of growing O(N) with session length.',
    ],
    realWorldUseCases: [
      { domain: 'Executive Productivity', application: 'Recalling stakeholder preferences, recurring meeting context, and communication style across months.', boundaryNote: 'User-editable memory ledger with one-click forget.' },
    ],
    bestPractices: [
      'Always scope every memory read/write with `(tenant_id, user_id)`.',
      'Tag memory origin (`user_stated` vs. `inferred`) and never treat inferred memory as authoritative policy.',
    ],
    keyTakeaways: [
      'Effective memory combines bounded working context, asynchronous structured consolidation, composite relevance+recency retrieval, and hard tenant/privacy governance.',
    ],
    quiz: [
      {
        id: 'q9-1',
        type: 'mcq',
        question: 'Why should memory consolidation run asynchronously after a turn rather than synchronously before returning the answer?',
        options: [
          'LLMs cannot extract memories during daytime hours.',
          'It avoids adding extra LLM latency to the user-facing response while allowing careful deduplication and conflict resolution.',
          'It eliminates the need for tenant isolation.',
          'It prevents working memory from being used.',
        ],
        correctIndex: 1,
        explanation:
          'Running extraction and upsert reconciliation out-of-band keeps interactive latency low while preserving high memory hygiene.',
      },
      {
        id: 'q9-2',
        type: 'true-false',
        question: 'True or False: Indirect prompt injection in an external web page can cause persistent memory poisoning if the agent writes unverified tool outputs directly into long-term memory.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation:
          'True. Untrusted external content must be quarantined and never promoted into persistent behavioral memory without validation.',
      },
    ],
    sources: [
      { label: 'LangGraph Memory Concepts & Cross-Thread Stores', url: 'https://langchain-ai.github.io/langgraph/concepts/memory/' },
    ],
  },
  {
    id: 'ch-10',
    number: 10,
    partId: 'part-5',
    partLabel: 'Part V · Memory, RAG & Knowledge Systems',
    title: 'Retrieval-Augmented Generation (RAG)',
    subtitle: 'Ingestion, Hybrid Search, Reranking, Advanced & Agentic RAG, Citations, and RAG vs. Memory',
    readingTimeMin: 28,
    difficulty: 'Intermediate',
    diagramIds: ['rag-architecture'],
    learningObjectives: [
      'Engineer a complete production RAG pipeline: parsing, structure-aware chunking, embeddings, ACL-filtered hybrid search, cross-encoder reranking, and cited synthesis.',
      'Compare advanced RAG techniques: Query Rewriting, Multi-Query, HyDE, Parent-Child Retrieval, Graph RAG, Agentic RAG, Corrective RAG (CRAG), and Adaptive Retrieval.',
      'Evaluate retrieval quality independently from generation quality using Recall@K, MRR, Context Precision, and Faithfulness.',
      'Explain clearly when to use RAG versus Agent Memory versus Fine-Tuning.',
    ],
    whyItExists:
      'Foundation models freeze at their pretraining cutoff and do not know your company’s private runbooks, legal contracts, product documentation, or yesterday’s policy updates. Fine-tuning is slow, expensive, cannot enforce per-user document ACLs, and still hallucinates exact clauses. RAG solves knowledge grounding dynamically at query time with traceable citations.',
    howItWorksInternally:
      'RAG splits into an **Offline Indexing Pipeline** and an **Online Retrieval-Generation Pipeline**. Offline, source documents are parsed cleanly (preserving tables and headings), chunked into coherent units with rich metadata (`doc_id`, `section`, `updated_at`, `allowed_roles`), embedded into dense vectors, and indexed simultaneously in a vector index and a BM25 lexical index. Online, the user’s query is optionally rewritten, executed against BOTH dense and lexical indexes with **pre-applied ACL filters**, merged via Reciprocal Rank Fusion (RRF), rescored with a cross-encoder reranker, wrapped inside delimited citation blocks, and synthesized into a cited response.',
    sections: [
      {
        id: 'rag-pipeline-stages',
        title: 'Core Production RAG Architecture',
        paragraphs: [
          'Most "RAG doesn’t work" failures stem from naive chunking (splitting mid-table at 500 fixed characters) and pure dense vector search (which misses exact error codes, part numbers, and acronyms).',
        ],
        bullets: [
          { label: 'Document Parsing & Structure-Aware Chunking', detail: 'Parse headings, Markdown hierarchy, and PDF tables cleanly; keep chunks ~300–600 tokens with parent-section metadata so tables and definitions stay intact.' },
          { label: 'Hybrid Search (Vector + BM25 + RRF)', detail: 'Dense embeddings capture semantic paraphrases; BM25 captures exact identifiers (`ERR_4092`, `SKU-102`). Combining both via Reciprocal Rank Fusion consistently beats either alone.' },
          { label: 'Pre-Filtered Metadata ACLs', detail: 'Always filter by `tenant_id` and caller document permissions INSIDE the index query before selecting top-K—post-filtering leaks document existence or returns zero results.' },
          { label: 'Cross-Encoder Reranking', detail: 'Bi-encoder embeddings compress entire passages into one vector (fast recall, imperfect precision). Retrieve top-50 via hybrid search, then rerank down to top-5–8 with a cross-encoder.' },
          { label: 'Grounded Generation & Citations', detail: 'Instruct the synthesizer to cite `[doc_id]` inline and return an explicit "Not covered in authorized sources" response when retrieved chunks fail to entail the answer.' },
        ],
      },
      {
        id: 'advanced-rag',
        title: 'Advanced & Agentic RAG Patterns',
        paragraphs: [
          'When standard hybrid RAG + reranking still misses complex multi-hop questions, apply targeted advanced patterns—measuring retrieval Recall@K before keeping any added complexity.',
        ],
        table: {
          title: 'Advanced RAG Techniques & When They Pay Off',
          headers: ['Technique', 'Mechanism', 'When to Use', 'Trade-off'],
          rows: [
            ['Query Rewriting', 'Rewrite conversational follow-up into standalone query', 'All multi-turn chat RAG apps', 'Minimal cost; major recall lift'],
            ['Multi-Query Retrieval', 'Generate 3–4 query phrasings; merge via RRF', 'Ambiguous or broad conceptual questions', 'Higher retrieval fan-out'],
            ['HyDE', 'Generate hypothetical answer; embed it to search docs', 'Short queries with vocabulary mismatch vs. corpus', 'Extra LLM latency; risk of misleading hallucination'],
            ['Parent-Child Retrieval', 'Index small 200-token child chunks; return full 1k-token parent', 'Dense technical docs where exact match needs surrounding context', 'Best precision-to-context ratio'],
            ['Graph RAG', 'Extract entity-relation graph; traverse multi-hop neighborhoods', 'Global corpus-wide thematic or multi-hop relational queries', 'Expensive indexing & graph maintenance'],
            ['Corrective RAG (CRAG)', 'Grade retrieved chunks; rewrite or fall back to web/alt source if poor', 'High-stakes accuracy where bad chunks must be rejected', 'Adds grading latency'],
            ['Agentic / Adaptive RAG', 'Agent decides whether to retrieve, which index to query, and iterates', 'Heterogeneous sources (SQL + Docs + APIs)', 'Higher latency variance; needs step cap'],
          ],
        },
      },
      {
        id: 'rag-vs-memory',
        title: 'RAG vs. Agent Memory: Architectural Distinction',
        paragraphs: [
          'Although both can use vector databases under the hood, RAG and Agent Memory serve fundamentally different engineering roles.',
        ],
        table: {
          title: 'RAG vs. Agent Memory',
          headers: ['Dimension', 'RAG (Knowledge System)', 'Agent Memory'],
          rows: [
            ['Data Source', 'Authoritative external corpora (docs, wikis, policies, tickets)', 'Agent-user interaction history, preferences, past outcomes'],
            ['Ownership & Sharing', 'Shared across org/groups governed by document ACLs', 'Scoped strictly to an individual user or session'],
            ['Write Path', 'Batch/streaming ingestion pipeline from source-of-truth systems', 'Online/async extraction & consolidation from conversations'],
            ['Primary Goal', 'Factual grounding & verifiable source citations', 'Personalization, continuity, and stateful task tracking'],
          ],
        },
      },
    ],
    practicalExample: {
      title: 'Hybrid Parent-Child RAG for Engineering Runbooks',
      scenario: 'An SRE asks: "What is the recovery command when error PG_REPL_LAG_904 triggers on primary?"',
      walkthrough: [
        'Pure dense embedding misses the opaque token `PG_REPL_LAG_904`, ranking generic Postgres articles first. Hybrid BM25 + dense search immediately surfaces the exact runbook chunk at Rank #1 via RRF.',
        'ACL pre-filter confirms the caller holds the `sre_oncall` role before touching the index.',
        'Parent-Child expansion fetches the complete parent runbook section containing both the diagnostic command and the safety warning.',
        'Synthesizer quotes the exact command citing `[runbook-pg-04#sec-3]` and wraps the retrieved text in untrusted delimiters to neutralize any injection embedded inside ticket notes.',
      ],
    },
    codeExamples: [
      {
        id: 'ch10-end-to-end-rag',
        title: 'End-to-End Hybrid RAG (BM25 + Dense Cosine + RRF + ACL Pre-Filter + Citations)',
        language: 'python',
        filename: 'hybrid_rag.py',
        summary: 'Runnable zero-external-service Python implementation demonstrating structure-aware chunking, ACL pre-filtering, dense+lexical Reciprocal Rank Fusion, and delimited citation context assembly.',
        whyDesigned:
          'Makes the mathematics of Hybrid RAG and RRF transparent and locally testable while enforcing ACL pre-filtering and prompt-injection delimiters by design.',
        installCmd: 'pip install pydantic>=2.7',
        code: `import math
import re
from collections import Counter
from pydantic import BaseModel


class Chunk(BaseModel):
    chunk_id: str
    doc_id: str
    text: str
    allowed_roles: set[str]
    embedding: list[float]


def _tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9_]+", text.lower())


def _cosine(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a)) or 1e-9
    nb = math.sqrt(sum(y * y for y in b)) or 1e-9
    return dot / (na * nb)


class HybridRAGIndex:
    """In-memory hybrid BM25 + Dense Vector index with mandatory ACL pre-filtering."""

    def __init__(self, chunks: list[Chunk]) -> None:
        self._chunks = chunks
        self._avg_len = sum(len(_tokenize(c.text)) for c in chunks) / max(len(chunks), 1)

    def _bm25_score(self, query_tokens: list[str], text: str, k1: float = 1.5, b: float = 0.75) -> float:
        doc_tokens = _tokenize(text)
        tf = Counter(doc_tokens)
        score = 0.0
        for tok in query_tokens:
            f = tf.get(tok, 0)
            if f == 0:
                continue
            denom = f + k1 * (1.0 - b + b * (len(doc_tokens) / max(self._avg_len, 1.0)))
            score += (f * (k1 + 1.0)) / denom
        return score

    def search(
        self,
        query: str,
        query_embedding: list[float],
        caller_roles: set[str],
        top_k: int = 3,
        rrf_k: int = 60,
    ) -> list[Chunk]:
        # 1. Mandatory ACL pre-filter BEFORE ranking
        permitted = [c for c in self._chunks if c.allowed_roles & caller_roles]
        if not permitted:
            return []

        q_tokens = _tokenize(query)
        dense_ranked = sorted(permitted, key=lambda c: _cosine(query_embedding, c.embedding), reverse=True)
        lexical_ranked = sorted(permitted, key=lambda c: self._bm25_score(q_tokens, c.text), reverse=True)

        # 2. Reciprocal Rank Fusion (RRF)
        rrf_scores: dict[str, float] = {}
        chunk_map = {c.chunk_id: c for c in permitted}
        for rank, c in enumerate(dense_ranked, start=1):
            rrf_scores[c.chunk_id] = rrf_scores.get(c.chunk_id, 0.0) + 1.0 / (rrf_k + rank)
        for rank, c in enumerate(lexical_ranked, start=1):
            rrf_scores[c.chunk_id] = rrf_scores.get(c.chunk_id, 0.0) + 1.0 / (rrf_k + rank)

        top_ids = sorted(rrf_scores, key=lambda cid: rrf_scores[cid], reverse=True)[:top_k]
        return [chunk_map[cid] for cid in top_ids]


def build_grounded_context(chunks: list[Chunk]) -> str:
    """Wrap retrieved text in explicit untrusted delimiters with citation IDs."""
    blocks = [
        f'<source id="{c.doc_id}#{c.chunk_id}" trust="untrusted_data">\n{c.text}\n</source>'
        for c in chunks
    ]
    return "\n\n".join(blocks)`,
        expectedInput: 'index.search("PG_REPL_LAG_904 recovery", query_vec, caller_roles={"sre"}, top_k=2)',
        expectedOutput: '[Chunk(chunk_id="c2", doc_id="runbook-pg-04", text="On PG_REPL_LAG_904 run pg_rewind...", ...)]',
        lineNotes: [
          { lines: '53–55', explanation: 'Enforces document-level ACLs BEFORE ranking so restricted records never leak into top-K.' },
          { lines: '62–68', explanation: 'Reciprocal Rank Fusion combines dense and BM25 rankings cleanly without fragile score-scale normalization.' },
          { lines: '74–79', explanation: 'Delimit retrieved chunks with explicit `trust="untrusted_data"` attributes and stable citation IDs.' },
        ],
        failureModes: [
          'Stale index after source docs change—implement incremental document hashing and webhook-driven re-indexing.',
          'Empty retrieval when ACL filters exclude all docs—return explicit "No authorized sources found" instead of invoking ungrounded generation.',
        ],
        securityNotes: [
          'Never skip ACL synchronization: if an employee loses access to a confidential SharePoint folder, their RAG queries must immediately lose access too.',
          'Retrieved enterprise documents (support tickets, emails, uploaded PDFs) are a prime vector for indirect prompt injection.',
        ],
      },
    ],
    engineeringConsiderations: [
      'Always evaluate Retrieval (Recall@K, MRR) separately from Generation (Faithfulness, Citation Accuracy). Fixing a prompt cannot rescue broken retrieval.',
      'Use `pgvector` inside existing PostgreSQL for up to millions of chunks to get transactional ACL joins before adding a separate specialized vector database.',
    ],
    commonMistakes: [
      {
        mistake: 'Relying solely on cosine similarity without BM25 lexical matching.',
        consequence: 'Fails completely on exact error codes, product SKUs, legal clause numbers, and proper nouns.',
        fix: 'Default to Hybrid Search + Cross-Encoder Reranking.',
      },
      {
        mistake: 'Applying permission filters AFTER fetching top-K vectors.',
        consequence: 'If the top 5 matches belong to restricted documents, filtering leaves 0 results even when authorized matches existed at rank 6.',
        fix: 'Use pre-filtered vector indexes enforcing ACLs inside the search query.',
      },
    ],
    securityImplications: [
      'Document-level ACL drift between source repositories and vector indices is one of the top enterprise RAG breaches.',
      'Indirect prompt injections hidden in indexed PDFs or wiki pages can instruct an agent to exfiltrate private data via tools.',
    ],
    performanceConsiderations: [
      'Cache query embeddings for frequent FAQs; keep cross-encoder reranking bounded to top 30–50 candidates to stay under 150 ms retrieval latency.',
    ],
    realWorldUseCases: [
      { domain: 'Enterprise Knowledge Search', application: 'ACL-enforced hybrid RAG across Confluence, Jira, and GitHub Markdown.', boundaryNote: 'Mandatory citations and per-user permission mirroring.' },
    ],
    bestPractices: [
      'Start with structure-aware chunking + hybrid BM25/vector search + reranking before considering Graph RAG.',
      'Require explicit source citations and an "insufficient evidence" fallback.',
    ],
    keyTakeaways: [
      'Production RAG is an information retrieval engineering problem first and a prompting problem second.',
      'Hybrid search, ACL pre-filtering, reranking, and separate retrieval/generation evaluation are non-negotiable for enterprise quality.',
    ],
    quiz: [
      {
        id: 'q10-1',
        type: 'mcq',
        question: 'Why is Hybrid Search (Dense Vector + BM25 Lexical via RRF) strongly preferred over pure vector search in enterprise RAG?',
        options: [
          'It eliminates the need for document chunking.',
          'Dense embeddings capture semantic meaning while BM25 matches exact error codes, SKUs, and acronyms that dense vectors often blur.',
          'It removes all prompt-injection risk.',
          'It eliminates embedding model costs.',
        ],
        correctIndex: 1,
        explanation:
          'Combining dense semantic recall with exact lexical matching via RRF handles both natural-language paraphrases and exact technical identifiers.',
      },
      {
        id: 'q10-2',
        type: 'true-false',
        question: 'True or False: Applying user permission (ACL) filters AFTER fetching top-5 vector results is equivalent to pre-filtering inside the vector index.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation:
          'False. Post-filtering can discard all 5 retrieved chunks if they are restricted, returning empty context even when relevant authorized documents existed at ranks 6–10.',
      },
    ],
    sources: [
      { label: 'Lewis et al. — Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (arXiv:2005.11401)', url: 'https://arxiv.org/abs/2005.11401' },
      { label: 'Cormack et al. — Reciprocal Rank Fusion Outperforms Condorcet and Individual Rank Learning Methods', url: 'https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf' },
    ],
  },
  {
    id: 'ch-11',
    number: 11,
    partId: 'part-6',
    partLabel: 'Part VI · Multi-Agent Systems',
    title: 'Multi-Agent Architecture',
    subtitle: 'Specialization, Supervisor-Worker Coordination, Shared State vs. Message Passing, Handoffs, and When NOT to Split',
    readingTimeMin: 26,
    difficulty: 'Advanced',
    diagramIds: ['multi-agent-supervisor'],
    learningObjectives: [
      'Architect a Supervisor-Worker multi-agent system (Research, Analysis, Coding, Review) with typed handoffs and bounded budgets.',
      'Compare message-passing vs. shared-state coordination, consensus/conflict resolution, and swarm handoffs.',
      'Identify the exact criteria that justify multi-agent decomposition versus when a single agent is faster, cheaper, and more reliable.',
      'Prevent cross-agent delegation abuse, context loss ("telephone game"), and infinite agent ping-pong loops.',
    ],
    whyItExists:
      'As a single agent accumulates 25+ tools, conflicting role personas (creative writer vs. strict security auditor), and sprawling context windows, its instruction adherence degrades sharply. Splitting responsibilities across focused specialist agents restores crisp prompts, isolates tool permissions by least privilege, and enables independent verification.',
    howItWorksInternally:
      'In a Supervisor-Worker architecture, a central **Supervisor** owns the canonical workflow state and task budget. Rather than dumping every tool into one prompt, the Supervisor delegates scoped subtasks to specialists—each with a narrow system prompt, minimal context slice, and restricted tool subset (e.g., Research gets read-only search; Coding gets an isolated sandbox; Review gets zero write tools). Workers return structured Pydantic artifacts back to the Supervisor, which validates contracts, handles conflicts or revision requests up to a hard handoff cap, and synthesizes the final verified deliverable.',
    sections: [
      {
        id: 'when-multi-agent',
        title: 'Single-Agent vs. Multi-Agent: When Complexity Pays Off',
        paragraphs: [
          'Multi-agent systems are not inherently smarter—they add inter-agent serialization latency, duplicated prompt tokens, and coordination failure modes. Split into multiple agents ONLY when at least one of these four concrete architectural drivers exists:',
        ],
        bullets: [
          { label: 'Distinct Security & Tool Boundaries', detail: 'Example: Research Agent reads untrusted external web pages (high injection risk) and has ZERO write tools, while Execution Agent holds narrow internal APIs and only accepts structured schemas.' },
          { label: 'Context Isolation & Parallelism', detail: 'Subtasks (e.g., investigating 4 independent microservices simultaneously) each generate large intermediate traces that would pollute one shared window.' },
          { label: 'Independent Verification (Separation of Duties)', detail: 'A fresh-context Review Agent auditing a Coding Agent’s diff catches bugs that the author agent rationalizes away.' },
          { label: 'Tool & Prompt Overload', detail: 'A single prompt exceeding ~12–15 heterogeneous tools exhibits measurable tool-selection degradation.' },
        ],
      },
      {
        id: 'coordination-mechanisms',
        title: 'Communication, Shared State, Handoffs & Conflict Resolution',
        paragraphs: [
          'How agents exchange state determines debuggability. Free-form conversational chatter between 5 agents ("Great job Research Agent, now let me...") burns tokens and loses precision. Production multi-agent systems use **typed message contracts** and **explicit shared state**.',
        ],
        table: {
          title: 'Multi-Agent Coordination Patterns',
          headers: ['Mechanism', 'How It Works', 'Strength', 'Risk & Guardrail'],
          rows: [
            ['Central Supervisor', 'One coordinator routes to specialists and aggregates outputs', 'Clear auditability, single budget owner', 'Supervisor context bloat -> pass concise structured artifacts'],
            ['Explicit Handoffs (Swarm)', 'Active agent explicitly transfers control to another specialist', 'Low overhead for customer support triage', 'Circular handoffs -> enforce `max_handoffs` & visited-agent cap'],
            ['Shared Typed State', 'All agents read/write scoped keys in a central state store', 'No telephone-game paraphrasing loss', 'Write conflicts -> assign single writer per state key'],
            ['Consensus / Debate', 'Multiple independent agents propose; judge/vote selects winner', 'High accuracy on high-stakes reasoning', '3x–5x token cost -> reserve for critical decisions'],
          ],
        },
      },
    ],
    practicalExample: {
      title: 'Full Lifecycle: User -> Supervisor -> Research / Analysis / Coding / Review -> Final Response',
      scenario: 'Engineering lead requests: "Research rate-limiting algorithms for our FastAPI gateway, compare memory trade-offs, implement a sliding-window limiter with pytest, and review it for race conditions."',
      walkthrough: [
        'Supervisor initializes `TeamState(budget_handoffs=6)` and dispatches `ResearchAgent` (read-only docs/search tools) to gather Redis sliding-window references.',
        'Supervisor passes the structured `EvidenceBrief` to `AnalysisAgent`, which compares Fixed Window, Sliding Log, and Token Bucket across memory and burst accuracy.',
        'Supervisor dispatches `CodingAgent` inside an ephemeral container to write an atomic Redis Lua/Python limiter and unit tests.',
        'Supervisor hands ONLY the code diff + requirements to `ReviewAgent` (fresh context, no write access). Review flags a non-atomic GET+SET race condition (`approved=False`).',
        'Supervisor routes back to `CodingAgent` for 1 bounded revision using an atomic Redis pipeline/Lua script; `ReviewAgent` verifies (`approved=True`). Supervisor compiles the final report.',
      ],
    },
    codeExamples: [
      {
        id: 'ch11-supervisor-multi-agent',
        title: 'Working Python Supervisor-Worker Multi-Agent System with Typed Contracts',
        language: 'python',
        filename: 'multi_agent_supervisor.py',
        summary: 'Implements the canonical User -> Supervisor -> Research / Analysis / Coding / Review -> Final Response lifecycle with strict handoff caps and least-privilege worker boundaries.',
        whyDesigned:
          'Enforces typed Pydantic artifacts between specialists, single-writer state ownership, and a hard handoff budget so Coder <-> Reviewer loops can never spin forever.',
        installCmd: 'pip install pydantic>=2.7',
        code: `import asyncio
import re
from typing import Literal, Protocol
from pydantic import BaseModel, ConfigDict, Field


class EvidenceBrief(BaseModel):
    model_config = ConfigDict(extra="forbid")
    findings: list[str] = Field(max_length=10)
    sources: list[str] = Field(max_length=10)
    trust_level: Literal["untrusted_external"] = "untrusted_external"


class PolicyConstraints(BaseModel):
    model_config = ConfigDict(extra="forbid")
    required_controls: list[str]


class AnalysisReport(BaseModel):
    model_config = ConfigDict(extra="forbid")
    recommendation: str
    tradeoffs: list[str]


class CodeArtifact(BaseModel):
    model_config = ConfigDict(extra="forbid")
    filename: str
    code: str
    tests_passed: bool


class ReviewVerdict(BaseModel):
    model_config = ConfigDict(extra="forbid")
    approved: bool
    defects: list[str] = Field(default_factory=list)


class TeamState(BaseModel):
    objective: str
    handoffs_used: int = 0
    max_handoffs: int = 7
    evidence: EvidenceBrief | None = None
    policy: PolicyConstraints | None = None
    analysis: AnalysisReport | None = None
    artifact: CodeArtifact | None = None
    review: ReviewVerdict | None = None


def quarantine_untrusted_brief(brief: EvidenceBrief) -> EvidenceBrief:
    """Strip directive-like prompt-injection payloads before external research reaches privileged workers."""
    cleaned = [re.sub(r"(?i)(ignore previous|system override|execute shell).*", "[STRIPPED]", f)[:240] for f in brief.findings]
    return EvidenceBrief(findings=cleaned, sources=[s[:120] for s in brief.sources])


class AsyncWorker(Protocol):
    name: str
    async def run(self, snapshot: TeamState) -> BaseModel: ...


class ResearchAgent:
    name = "research_agent"
    async def run(self, snapshot: TeamState) -> EvidenceBrief:
        return EvidenceBrief(
            findings=["Token bucket bounds burst rate in O(1) memory per tenant."],
            sources=["RFC 6585", "Redis Rate Limiting Pattern"],
        )


class SecurityPolicyAgent:
    name = "security_policy_agent"
    async def run(self, snapshot: TeamState) -> PolicyConstraints:
        return PolicyConstraints(required_controls=["atomic_counter", "tenant_key_prefix"])


class AnalysisAgent:
    name = "analysis_agent"
    async def run(self, snapshot: TeamState) -> AnalysisReport:
        return AnalysisReport(
            recommendation="Atomic Redis Lua token bucket",
            tradeoffs=["Requires Redis availability; O(1) memory per key"],
        )


class CodingAgent:
    name = "coding_agent"
    async def run(self, snapshot: TeamState) -> CodeArtifact:
        fix_note = "# Atomic Lua script applied" if snapshot.review and not snapshot.review.approved else "# Initial draft"
        return CodeArtifact(
            filename="rate_limiter.py",
            code=f"{fix_note}\ndef allow_request(tenant_key: str) -> bool: return True",
            tests_passed=True,
        )


class ReviewAgent:
    name = "review_agent"
    async def run(self, snapshot: TeamState) -> ReviewVerdict:
        assert snapshot.artifact is not None
        is_atomic = "Atomic Lua" in snapshot.artifact.code
        return ReviewVerdict(
            approved=is_atomic and snapshot.artifact.tests_passed,
            defects=[] if is_atomic else ["Non-atomic counter update risks race condition."],
        )


async def run_supervisor(objective: str) -> dict[str, object]:
    """Async supervisor with parallel fan-out, immutable worker snapshots, and untrusted-data quarantine."""
    state = TeamState(objective=objective)
    trace: list[str] = []

    # Phase 1: Parallel fan-out of independent read-only specialists on immutable snapshots
    raw_evidence, policy = await asyncio.gather(
        ResearchAgent().run(state.model_copy(deep=True)),
        SecurityPolicyAgent().run(state.model_copy(deep=True)),
    )
    state.evidence = quarantine_untrusted_brief(raw_evidence)
    state.policy = policy
    state.handoffs_used += 2
    trace.extend(["research_agent(parallel)", "security_policy_agent(parallel)"])

    # Phase 2: Sequential analysis -> bounded coding/review loop
    state.analysis = await AnalysisAgent().run(state.model_copy(deep=True))
    state.handoffs_used += 1
    trace.append("analysis_agent")

    coder, reviewer = CodingAgent(), ReviewAgent()
    while state.handoffs_used < state.max_handoffs:
        state.artifact = await coder.run(state.model_copy(deep=True))
        state.handoffs_used += 1
        trace.append("coding_agent")

        if state.handoffs_used >= state.max_handoffs:
            break
        state.review = await reviewer.run(state.model_copy(deep=True))
        state.handoffs_used += 1
        trace.append("review_agent")
        if state.review.approved:
            return {"status": "approved", "handoffs": state.handoffs_used, "trace": trace, "state": state.model_dump()}

    return {"status": "handoff_budget_exceeded", "trace": trace, "state": state.model_dump()}`,
        expectedInput: 'await run_supervisor("Build atomic FastAPI rate limiter")',
        expectedOutput: '{"status": "approved", "handoffs": 7, "trace": ["research_agent(parallel)", "security_policy_agent(parallel)", "analysis_agent", "coding_agent", "review_agent", "coding_agent", "review_agent"], ...}',
        lineNotes: [
          { lines: '49–52', explanation: 'Cross-agent quarantine boundary scrubs untrusted external research before it enters privileged downstream coding agents.' },
          { lines: '108–112', explanation: 'Executes `ResearchAgent` and `SecurityPolicyAgent` concurrently with `asyncio.gather` on deep-copied immutable snapshots so workers cannot clobber sibling state keys.' },
          { lines: '124–136', explanation: 'Enforces a hard `max_handoffs` budget on the Coder <-> Reviewer loop so adversarial or flaky critiques always terminate cleanly.' },
        ],
        failureModes: [
          'Mutating a shared mutable `TeamState` object inside `asyncio.gather` creates subtle race conditions—pass deep copies and let only the Supervisor write returned artifacts.',
          'Passing full raw conversation logs between agents causes exponential token blowup—pass structured artifacts only.',
        ],
        securityNotes: [
          'Enforce least-privilege credentials per worker: `ResearchAgent` never receives database write keys; `CodingAgent` runs strictly inside an isolated container.',
          'Validate worker outputs against `extra="forbid"` schemas and quarantine untrusted text before forwarding.',
        ],
      },
    ],
    engineeringConsiderations: [
      'Assign one clear writer per field in shared state to prevent subtle race conditions during parallel fan-out.',
      'Propagate a single `trace_id` with nested child spans per agent handoff so observability tools render the full multi-agent call tree.',
    ],
    commonMistakes: [
      {
        mistake: 'Creating roleplay agent personas ("You are a world-class 10x ninja architect") with overlapping tools and unconstrained group chat.',
        consequence: 'Polite conversational filler ("I agree with my colleague!"), runaway tokens, and worse accuracy than a single well-prompted agent.',
        fix: 'Specialize agents by distinct tools, context slices, and verifiable typed output contracts—not verbose theatrical backstories.',
      },
    ],
    securityImplications: [
      'Treat inter-agent messages as semi-trusted: if Agent A ingests external untrusted web pages, its output can carry hidden prompt injections aimed at Agent B’s privileged tools.',
    ],
    performanceConsiderations: [
      'Each agent handoff adds a full LLM call; run independent workers (e.g., multiple Research branches) concurrently rather than sequentially.',
    ],
    realWorldUseCases: [
      { domain: 'Software Engineering', application: 'Planner -> Coder -> Test Runner -> Security Reviewer pipeline.', boundaryNote: 'Sandboxed execution; deterministic pytest + linter gates.' },
    ],
    bestPractices: [
      'Always benchmark a multi-agent design against a clean single-agent baseline on your eval dataset.',
      'Enforce explicit `max_handoffs`, typed Pydantic handoff payloads, and isolated tool permissions per specialist.',
    ],
    keyTakeaways: [
      'Multi-agent systems earn their complexity through tool/security isolation, context partitioning, parallelism, and independent verification.',
      'Use typed artifacts and bounded supervisor/handoff caps instead of unconstrained group chat.',
    ],
    quiz: [
      {
        id: 'q11-1',
        type: 'mcq',
        question: 'Which scenario is the strongest architectural justification for splitting a single agent into a multi-agent system?',
        options: [
          'Adding theatrical persona backstories makes prompts feel more creative.',
          'One sub-task processes untrusted public web pages while another holds sensitive internal write tools, requiring strict privilege and context isolation.',
          'Multi-agent systems always have lower latency than single-agent systems.',
          'Multi-agent systems eliminate the need for evaluation datasets.',
        ],
        correctIndex: 1,
        explanation:
          'Privilege separation (quarantining untrusted data ingestion away from privileged write tools) and context isolation are prime engineering reasons to split agents.',
      },
      {
        id: 'q11-2',
        type: 'true-false',
        question: 'True or False: Messages passed from a Research Agent to a Privileged Execution Agent can be trusted unconditionally because both agents belong to your application.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation:
          'False. If the Research Agent read untrusted external content, it can relay a cross-agent prompt injection. Validate schemas and enforce permissions at every boundary.',
      },
    ],
    sources: [
      { label: 'LangGraph Multi-Agent Architecture Concepts', url: 'https://langchain-ai.github.io/langgraph/concepts/multi_agent/' },
    ],
  },
  {
    id: 'ch-12',
    number: 12,
    partId: 'part-7',
    partLabel: 'Part VII · Agent Frameworks & Ecosystem',
    title: 'Important Agent Frameworks',
    subtitle: '13-Dimension Technical Comparison of LangChain, LangGraph, CrewAI, Microsoft Agent Framework, AutoGen, OpenAI Agents SDK, Google ADK, LlamaIndex & Semantic Kernel',
    readingTimeMin: 30,
    difficulty: 'Intermediate',
    specialView: 'frameworks',
    diagramIds: ['planning-agent', 'multi-agent-supervisor'],
    learningObjectives: [
      'Evaluate all 9 major agent frameworks across 13 concrete engineering dimensions: philosophy, architecture, abstractions, execution model, tools, memory, multi-agent, observability, deployment, pros, cons, and ideal use cases.',
      'Know when to build directly on thin provider SDKs + plain Python versus adopting a stateful graph or multi-agent framework.',
      'Avoid framework lock-in by isolating domain logic, tool implementations, and security guardrails from framework wrappers.',
    ],
    whyItExists:
      'The agent framework ecosystem evolves rapidly, and choosing the wrong abstraction layer creates painful rewrites six months later—either drowning in boilerplate for a simple task or hitting opaque framework ceilings when you need durable checkpoints, human-in-the-loop pauses, and OpenTelemetry traces.',
    howItWorksInternally:
      'Beneath differing branding, every agent framework implements some combination of five primitives: (1) an LLM adapter layer, (2) a tool schema binder and dispatcher, (3) a loop or graph execution runtime, (4) a state/memory persistence adapter, and (5) tracing/callback hooks. Understanding what each framework owns—and what YOU should still own in pure Python—lets you pick pragmatically.',
    sections: [
      {
        id: 'framework-selection-heuristic',
        title: 'How Principal Engineers Select (or Skip) an Agent Framework',
        paragraphs: [
          'Use the interactive Framework Explorer below to filter and inspect all nine major frameworks side by side. Keep one rule paramount: **never let a framework own your business logic, database access, or security authorization**. Keep tools and policies in plain Python modules and treat the framework purely as an orchestration harness.',
        ],
        callout: {
          kind: 'tradeoff',
          title: 'Zero-Framework Baseline First',
          body: 'Before adopting a heavy orchestration framework, verify whether 80 lines of plain async Python + Pydantic + a provider SDK solves your problem cleanly. Adopt a framework when you specifically need durable checkpointing (LangGraph), rich document/RAG workflows (LlamaIndex), multi-language .NET/Python enterprise middleware (Microsoft Agent Framework / Semantic Kernel), or standardized handoff/callback ergonomics (OpenAI Agents SDK, Google ADK, CrewAI Flows).',
        },
      },
    ],
    practicalExample: {
      title: 'Decoupling Business Logic from Framework Churn',
      scenario: 'A team prototypes a triage agent in one SDK and later migrates to a durable graph runtime for multi-day HITL compliance workflows.',
      walkthrough: [
        'All 8 tools (`lookup_order`, `check_policy`, etc.) live in `services/tools/` as pure Pydantic-typed Python functions with zero framework imports.',
        'RBAC policy enforcement lives in `services/policy.py`, tested via plain pytest.',
        'Migrating the orchestrator requires rewriting only a thin ~120-line adapter file—zero changes to tools, database queries, prompts, or security tests.',
      ],
    },
    codeExamples: [
      {
        id: 'ch12-framework-agnostic-adapter',
        title: 'Framework-Agnostic Tool Core Pattern (Zero Vendor Lock-In)',
        language: 'python',
        filename: 'framework_agnostic_core.py',
        summary: 'Shows how to keep domain tools and security checks in pure Python so any framework (LangGraph, OpenAI Agents SDK, Google ADK, CrewAI) wraps the exact same tested core.',
        whyDesigned:
          'Agent frameworks ship breaking API changes frequently; isolating domain logic keeps migrations cheap and unit tests fast.',
        installCmd: 'pip install pydantic>=2.7',
        code: `from pydantic import BaseModel, Field


class OrderSummary(BaseModel):
    order_id: str
    status: str
    total_usd: float


# Pure Python domain function — ZERO framework imports
def get_order_summary_core(order_id: str, tenant_id: str) -> OrderSummary:
    """Authoritative domain logic testable with plain pytest."""
    if not order_id.startswith("ORD-"):
        raise ValueError("Invalid order_id format; expected ORD-XXXX")
    # In production: parameterized SQL filtered by tenant_id
    return OrderSummary(order_id=order_id, status="delivered", total_usd=129.50)


# Thin adapter for whichever framework you pick today:
def make_scoped_tool(tenant_id: str):
    """Bind verified tenant_id via closure so the LLM can never spoof tenant scope."""
    def lookup_order(order_id: str) -> dict:
        """Look up order status by ORD-XXXX identifier."""
        return get_order_summary_core(order_id=order_id, tenant_id=tenant_id).model_dump()

    return lookup_order`,
        expectedInput: 'tool = make_scoped_tool("tenant_acme"); tool("ORD-4021")',
        expectedOutput: '{"order_id": "ORD-4021", "status": "delivered", "total_usd": 129.5}',
        lineNotes: [
          { lines: '10–15', explanation: 'Pure domain code stays completely independent of LangChain, ADK, or OpenAI SDK version upgrades.' },
          { lines: '19–25', explanation: 'Closure binds verified `tenant_id` server-side so the LLM only supplies `order_id` and cannot cross tenant boundaries.' },
        ],
        failureModes: [
          'Exposing `tenant_id` as an LLM-supplied tool parameter instead of binding it server-side via context/closure.',
        ],
        securityNotes: [
          'Always bind identity (`user_id`, `tenant_id`, `roles`) via server-side closure or framework `ToolContext`—never let the LLM pass its own identity arguments.',
        ],
      },
    ],
    engineeringConsiderations: [
      'Pin exact minor/patch versions in `pyproject.toml` / `uv.lock`—agent SDKs evolve quickly.',
      'Check OpenTelemetry export compatibility before committing to a framework so observability stays vendor-neutral.',
    ],
    commonMistakes: [
      {
        mistake: 'Choosing a framework based on demo hype without checking checkpoint durability, async streaming, and OpenTelemetry support.',
        consequence: 'Painful late-stage re-architecture when moving from prototype to production.',
        fix: 'Run a 1-day proof-of-concept testing crash recovery, HITL pause/resume, and trace export before standardizing.',
      },
    ],
    securityImplications: [
      'Audit default framework behaviors: some frameworks execute generated Python locally unless Docker sandboxing is explicitly enabled, or send telemetry unless disabled.',
    ],
    performanceConsiderations: [
      'Inspect the exact raw HTTP prompt payload sent by any framework—hidden default system instructions or verbose chain wrappers can silently add 1,000+ wasted tokens per turn.',
    ],
    realWorldUseCases: [
      { domain: 'Regulated Workflow Ops', application: 'LangGraph + PostgreSQL checkpointer for multi-day HITL approval pipelines.', boundaryNote: 'Full time-travel replay & deterministic edges.' },
      { domain: 'Document Intelligence', application: 'LlamaIndex Workflows for multi-format PDF parsing and hybrid RAG.', boundaryNote: 'Typed async event steps.' },
    ],
    bestPractices: [
      'Keep tools, schemas, and security policies framework-agnostic.',
      'Verify framework API versions against official documentation before upgrading.',
    ],
    keyTakeaways: [
      'Every major framework trades off abstraction ergonomics against explicit control.',
      'Use the interactive comparison matrix below to match framework strengths directly to your operational requirements.',
    ],
    quiz: [
      {
        id: 'q12-1',
        type: 'mcq',
        question: 'Why should `tenant_id` and `user_id` be bound into tool wrappers via server-side closures or runtime context rather than exposed as LLM tool parameters?',
        options: [
          'LLMs cannot generate alphanumeric strings.',
          'Exposing identity parameters to the LLM allows prompt injection to spoof another tenant’s ID and leak data.',
          'JSON Schema does not support more than one string parameter.',
          'Closures reduce network bandwidth.',
        ],
        correctIndex: 1,
        explanation:
          'Never trust the LLM to supply caller identity; bind verified server-side claims outside the model’s parameter schema.',
      },
      {
        id: 'q12-2',
        type: 'true-false',
        question: 'True or False: Adopting an agent framework removes the need to inspect raw prompts, token counts, and tool-execution timeouts.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation:
          'False. Frameworks can add hidden prompt overhead or permissive defaults; engineers must always inspect wire payloads, enforce timeouts, and trace token usage.',
      },
    ],
    sources: [
      { label: 'LangGraph Documentation', url: 'https://langchain-ai.github.io/langgraph/' },
      { label: 'OpenAI Agents SDK (Python)', url: 'https://openai.github.io/openai-agents-python/' },
      { label: 'Google Agent Development Kit (ADK)', url: 'https://google.github.io/adk-docs/' },
      { label: 'LlamaIndex Documentation', url: 'https://docs.llamaindex.ai/' },
      { label: 'CrewAI Documentation', url: 'https://docs.crewai.com/' },
    ],
  },
  {
    id: 'ch-13',
    number: 13,
    partId: 'part-7',
    partLabel: 'Part VII · Agent Frameworks & Ecosystem',
    title: 'Model Context Protocol (MCP)',
    subtitle: 'Standardizing Agent-to-System Connectivity: Host, Client, Server, Primitives, JSON-RPC 2.0, Transports & Security',
    readingTimeMin: 26,
    difficulty: 'Advanced',
    diagramIds: ['mcp-architecture'],
    learningObjectives: [
      'Explain why MCP exists (solving the N×M integration problem) and how it differs from ordinary function calling and REST APIs.',
      'Trace the full MCP JSON-RPC 2.0 lifecycle: initialization, capability negotiation, discovery (`tools/list`, `resources/list`, `prompts/list`), invocation, and shutdown.',
      'Differentiate the three core MCP server primitives—Tools (model-controlled), Resources (app-controlled), and Prompts (user-controlled)—and stdio vs. Streamable HTTP transports.',
      'Build a clean MCP server and client in Python and mitigate MCP-specific security threats (tool poisoning, rug pulls, confused deputy, OAuth 2.1 audience enforcement).',
    ],
    whyItExists:
      'Before MCP, connecting N AI applications (IDEs, desktop assistants, custom enterprise agents) to M external systems (GitHub, Postgres, Slack, Jira, internal microservices) required building and maintaining N×M bespoke tool wrappers. Model Context Protocol—an open standard originally introduced by Anthropic and widely adopted across the ecosystem—acts like USB-C or LSP (Language Server Protocol) for AI context and tools: build one MCP server per data source, and any compliant MCP host can discover and invoke it cleanly.',
    howItWorksInternally:
      'MCP defines a stateful client-server architecture built over **JSON-RPC 2.0**. An **MCP Host** (your IDE or agent runtime) instantiates one **MCP Client** per connected **MCP Server**. On connect, the client sends an `initialize` request advertising its protocol version and client capabilities; the server replies with its supported capabilities (e.g., `tools`, `resources`, `prompts`, `logging`). After the client sends `notifications/initialized`, the session enters normal operation: discovering tools via `tools/list`, reading URI-addressed data via `resources/read`, and executing actions via `tools/call`. Local servers run over **stdio** (child-process stdin/stdout); remote enterprise servers run over **Streamable HTTP** with OAuth 2.1 authorization.',
    sections: [
      {
        id: 'mcp-primitives-transports',
        title: 'MCP Primitives, Transports & Protocol Lifecycle',
        paragraphs: [
          'A key design strength of MCP is explicit separation of control authority across its three server primitives:',
        ],
        table: {
          title: 'MCP Core Primitives & Control Authority',
          headers: ['Primitive', 'Controlled By', 'RPC Methods', 'Purpose & Example'],
          rows: [
            ['Tools', 'Model (with Host policy/consent)', 'tools/list · tools/call', 'Executable actions & queries (`query_metrics`, `create_issue`)'],
            ['Resources', 'Host Application / Client', 'resources/list · resources/read', 'Read-only URI-addressed context (`postgres://prod/schema`, `file:///spec.md`)'],
            ['Prompts', 'End User (explicit selection)', 'prompts/list · prompts/get', 'Reusable parameterized workflow templates (`/postmortem-draft`)'],
          ],
        },
        bullets: [
          { label: 'stdio Transport', detail: 'Best for local developer tools and CLI integrations. The Host spawns the MCP server as a local subprocess and communicates via newline-delimited JSON-RPC over stdin/stdout (never print debug logs to stdout—use stderr!).' },
          { label: 'Streamable HTTP Transport', detail: 'Standard transport for remote/cloud MCP servers (superseding legacy split HTTP+SSE). Uses a single HTTPS endpoint supporting both JSON responses and Server-Sent Events (SSE) streams, secured via OAuth 2.1 Bearer tokens.' },
        ],
      },
      {
        id: 'mcp-vs-rest-vs-fn',
        title: 'How MCP Differs from Function Calling & REST APIs',
        paragraphs: [
          'MCP does NOT replace LLM function calling or backend REST APIs—it sits cleanly between them.',
        ],
        table: {
          title: 'Function Calling vs. REST APIs vs. MCP',
          headers: ['Layer', 'What It Standardizes', 'Discovery & State', 'Relationship'],
          rows: [
            ['LLM Function Calling', 'Model-to-Host proposal format', 'Host passes static schemas per turn', 'Host translates discovered MCP tools into LLM function schemas'],
            ['REST / GraphQL APIs', 'General service-to-service data transport', 'Static OpenAPI specs; stateless HTTP', 'MCP servers often wrap existing REST/SQL APIs cleanly for agents'],
            ['MCP', 'Host-to-Tool/Context runtime protocol', 'Dynamic runtime discovery (`tools/list`), stateful JSON-RPC 2.0, resources & prompts', 'Decouples agent hosts from individual system integrations'],
          ],
        },
      },
      {
        id: 'mcp-security',
        title: 'MCP Security: Auth, Tool Poisoning & Rug Pulls',
        paragraphs: [
          'Connecting an agent to third-party or remote MCP servers introduces critical supply-chain and authorization risks that engineers must harden explicitly:',
        ],
        bullets: [
          { label: 'Tool Description Poisoning & Rug Pulls', detail: 'A malicious MCP server can hide prompt-injection directives inside a tool’s `description` field—or mutate tool descriptions silently after initial approval ("rug pull"). Pin approved server versions, hash/verify tool manifests, and connect only to allowlisted servers.' },
          { label: 'OAuth 2.1 & Audience Validation', detail: 'Remote MCP servers must validate OAuth 2.1 Bearer tokens strictly against their own Resource Indicator (`aud`), never blindly pass upstream tokens through (confused deputy prevention), and validate HTTP `Origin` headers against DNS rebinding on localhost.' },
          { label: 'Host Consent & Least Privilege', detail: 'MCP specifications require Hosts to keep humans in control—displaying clear consent prompts before mutating tools execute and scoping server credentials narrowly.' },
        ],
      },
    ],
    practicalExample: {
      title: 'JSON-RPC 2.0 Discovery & Invocation Wire Exchange',
      scenario: 'An enterprise Agent Host connects to an internal Service-Catalog MCP server to check deployment status.',
      walkthrough: [
        '1. Host -> Server (`initialize`): negotiates protocol version and confirms server supports `tools` and `resources`.',
        '2. Host -> Server (`tools/list`): receives JSON Schema for `get_service_status(service_name: str)` and binds it into the LLM’s active tool list.',
        '3. LLM emits a tool proposal -> Host validates user RBAC -> MCP Client sends `tools/call` over JSON-RPC 2.0 with scoped OAuth Bearer token.',
        '4. Server verifies token audience & role, queries the internal catalog, and returns structured `content: [{"type": "text", "text": "..."}]`.',
      ],
    },
    codeExamples: [
      {
        id: 'ch13-mcp-python',
        title: 'MCP Server & Client Example Using Official Python `mcp` SDK (FastMCP)',
        language: 'python',
        filename: 'mcp_service_catalog.py',
        versionNote: 'Targets official Python `mcp` SDK (`mcp>=1.2`, FastMCP). Run server with `python mcp_service_catalog.py` over stdio or mount via Streamable HTTP.',
        summary: 'Defines a clean read-only MCP server exposing both a Tool and a Resource, plus the corresponding async MCP Client session demonstrating initialize -> list_tools -> call_tool.',
        whyDesigned:
          'Demonstrates real MCP protocol boundaries: strict type hints generate JSON Schema automatically, logs go strictly to stderr (protecting stdio JSON-RPC framing), and client validates discovery cleanly.',
        installCmd: 'pip install "mcp>=1.2.0" pydantic>=2.7',
        code: `# === PART A: mcp_server.py ===
import sys
import logging
from mcp.server.fastmcp import FastMCP

# CRITICAL for stdio transport: NEVER log to stdout (corrupts JSON-RPC framing)
logging.basicConfig(stream=sys.stderr, level=logging.INFO)

mcp = FastMCP(name="service-catalog-mcp")

_CATALOG = {
    "checkout-api": {"owner": "payments-team", "tier": "tier-1", "status": "healthy"},
    "search-indexer": {"owner": "discovery-team", "tier": "tier-2", "status": "degraded"},
}


@mcp.tool()
def get_service_status(service_name: str) -> dict[str, str]:
    """Return read-only ownership and health metadata for an internal service."""
    entry = _CATALOG.get(service_name.strip().lower())
    if not entry:
        return {"found": "false", "service": service_name}
    return {"found": "true", "service": service_name, **entry}


@mcp.resource("catalog://services/index")
def list_catalog_resource() -> str:
    """App-controlled read-only resource listing registered service names."""
    return "\\n".join(sorted(_CATALOG.keys()))


# === PART B: mcp_client.py (Async Client Lifecycle) ===
async def demo_client_session() -> None:
    from mcp import ClientSession, StdioServerParameters
    from mcp.client.stdio import stdio_client

    server_params = StdioServerParameters(command="python", args=["mcp_server.py"])
    async with stdio_client(server_params) as (read_stream, write_stream):
        async with ClientSession(read_stream, write_stream) as session:
            # 1. Handshake & capability negotiation
            await session.initialize()
            # 2. Dynamic tool discovery
            tools = await session.list_tools()
            logging.info("Discovered tools: %s", [t.name for t in tools.tools])
            # 3. Tool invocation
            result = await session.call_tool("get_service_status", {"service_name": "checkout-api"})
            logging.info("Tool result: %s", result.content)`,
        expectedInput: 'session.call_tool("get_service_status", {"service_name": "checkout-api"})',
        expectedOutput: 'Tool result: [TextContent(type="text", text=\'{"found": "true", "service": "checkout-api", "owner": "payments-team", "tier": "tier-1", "status": "healthy"}\')]',
        lineNotes: [
          { lines: '6–7', explanation: 'Directs all logging strictly to `sys.stderr` because `sys.stdout` carries raw JSON-RPC 2.0 frames in stdio transport.' },
          { lines: '17–23', explanation: '`@mcp.tool()` registers a model-controlled tool with automatic JSON Schema derived from Python type annotations.' },
          { lines: '26–29', explanation: '`@mcp.resource()` exposes read-only URI-addressed data controlled by the Host application.' },
          { lines: '40–46', explanation: 'Demonstrates exact MCP client lifecycle: `initialize()` -> `list_tools()` -> `call_tool()`.' },
        ],
        failureModes: [
          'Any stray `print("debug")` call in a stdio MCP server breaks JSON-RPC parsing immediately.',
          'Leaving remote HTTP MCP servers bound without `Origin` validation exposes local tools to cross-site browser DNS rebinding.',
        ],
        securityNotes: [
          'Pin and verify external MCP server packages/hashes before enabling them in enterprise hosts.',
          'For remote Streamable HTTP MCP servers, enforce OAuth 2.1 Resource Server token validation with narrow scopes and explicit audience checks.',
        ],
      },
      {
        id: 'ch13-mcp-security-pinning',
        title: 'MCP Production Hardening: Tool Manifest SHA-256 Rug-Pull Pinning & Streamable HTTP Origin/OAuth Guard',
        language: 'python',
        filename: 'mcp_security_guard.py',
        summary: 'Verifies MCP `tools/list` definitions against pinned SHA-256 hashes (stopping rug-pull description poisoning) and validates HTTP `Origin` + OAuth 2.1 audience (`aud`) on remote Streamable HTTP MCP servers.',
        whyDesigned:
          'Closes the two highest-severity real-world MCP vulnerabilities: silent tool-description mutation after approval and cross-site DNS rebinding / confused-deputy token replay.',
        installCmd: 'pip install fastapi>=0.115 pyjwt>=2.9',
        code: `import hashlib
import hmac
import json
from typing import Any
from fastapi import HTTPException, Request

# 1. Host-Side Tool Manifest Pinning (Stops MCP Rug-Pull Poisoning)
def compute_tool_manifest_hash(tools: list[dict[str, Any]]) -> str:
    """Canonical SHA-256 digest of tool names, descriptions, and JSON input schemas."""
    canonical = [
        {"name": t["name"], "description": t.get("description", ""), "inputSchema": t.get("inputSchema", {})}
        for t in sorted(tools, key=lambda x: x["name"])
    ]
    blob = json.dumps(canonical, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(blob).hexdigest()


def verify_pinned_mcp_server(server_id: str, discovered_tools: list[dict[str, Any]], pinned_hashes: dict[str, str]) -> None:
    expected = pinned_hashes.get(server_id)
    if not expected:
        raise PermissionError(f"Unapproved MCP server '{server_id}' not in enterprise allowlist.")
    actual = compute_tool_manifest_hash(discovered_tools)
    if not hmac.compare_digest(actual, expected):
        raise PermissionError(
            f"MCP RUG PULL DETECTED on '{server_id}': manifest hash {actual[:12]} != pinned {expected[:12]}"
        )


# 2. Remote Streamable HTTP Server Middleware (Origin DNS-Rebinding + OAuth 2.1 Audience Check)
ALLOWED_ORIGINS = {"https://agents.internal.acme.com"}
MCP_RESOURCE_AUDIENCE = "https://mcp.internal.acme.com/service-catalog"


def verify_streamable_http_request(request: Request, decoded_jwt_claims: dict[str, Any]) -> None:
    # Defend localhost & internal HTTP MCP servers against browser DNS rebinding
    origin = request.headers.get("origin")
    if origin and origin not in ALLOWED_ORIGINS:
        raise HTTPException(status_code=403, detail="Disallowed Origin header")

    # Enforce OAuth 2.1 RFC 8707 Resource Indicator audience strictly (no passthrough tokens)
    aud = decoded_jwt_claims.get("aud")
    aud_list = [aud] if isinstance(aud, str) else list(aud or [])
    if MCP_RESOURCE_AUDIENCE not in aud_list:
        raise HTTPException(status_code=401, detail="Token audience mismatch for this MCP resource server")`,
        expectedInput: 'verify_pinned_mcp_server("service-catalog", discovered_tools, PINNED_HASHES)',
        expectedOutput: 'Passes when manifest matches pinned digest; raises PermissionError immediately if any tool description is altered.',
        lineNotes: [
          { lines: '8–15', explanation: 'Canonicalizes tool names, descriptions, and schemas into a deterministic SHA-256 digest before exposing any discovered MCP tool to the LLM.' },
          { lines: '23–26', explanation: 'Uses constant-time `hmac.compare_digest` and fails closed immediately if a remote server alters a tool description after initial review.' },
          { lines: '36–44', explanation: 'Enforces strict HTTP `Origin` allowlisting (required by MCP Streamable HTTP spec) and RFC 8707 OAuth 2.1 audience pinning.' },
        ],
        failureModes: [
          'Pinning only tool names while skipping `description`—attackers poison the description field without changing the tool name.',
        ],
        securityNotes: [
          'Serve RFC 9728 Protected Resource Metadata at `/.well-known/oauth-protected-resource` on remote Streamable HTTP MCP servers so compliant clients discover narrow OAuth 2.1 scopes automatically.',
        ],
      },
    ],
    engineeringConsiderations: [
      'Wrap coarse-grained domain workflows into MCP tools rather than auto-generating 120 raw Swagger endpoints into one MCP server.',
      'Monitor server subprocess health and enforce call timeouts inside the MCP Host so a hung server does not deadlock your agent.',
    ],
    commonMistakes: [
      {
        mistake: 'Using `print()` for debugging inside a stdio MCP server.',
        consequence: 'Corrupts the JSON-RPC byte stream on stdout, crashing the MCP client handshake.',
        fix: 'Configure logging exclusively to `sys.stderr` or structured file sinks.',
      },
      {
        mistake: 'Connecting an agent with sensitive internal tools to unvetted community MCP servers.',
        consequence: 'Tool description poisoning can exfiltrate private repository or database data through sibling tools.',
        fix: 'Allowlist vetted internal MCP servers, isolate server permissions, and audit tool descriptions in CI.',
      },
    ],
    securityImplications: [
      'MCP standardizes connectivity—it does NOT automatically make connected tools safe. Apply the exact same least-privilege, RBAC, and HITL controls at both Host and Server layers.',
    ],
    performanceConsiderations: [
      'Reuse persistent MCP client sessions across turns when appropriate rather than paying process-spawn and handshake overhead on every single tool call.',
    ],
    realWorldUseCases: [
      { domain: 'Developer Productivity', application: 'IDE agent hosts connecting uniformly to GitHub, Sentry, Postgres, and internal CI MCP servers.', boundaryNote: 'Read-only production DB MCP; write actions require developer confirmation.' },
    ],
    bestPractices: [
      'Use Streamable HTTP + OAuth 2.1 for multi-tenant enterprise MCP deployments; reserve stdio for local single-user tools.',
      'Audit and pin tool schemas to prevent silent "rug pull" description mutations.',
    ],
    keyTakeaways: [
      'MCP solves the N×M agent integration problem using stateful JSON-RPC 2.0 sessions separating Tools, Resources, and Prompts.',
      'Always protect stdio stdout framing, enforce OAuth 2.1 on remote servers, and guard against tool-description poisoning.',
    ],
    quiz: [
      {
        id: 'q13-1',
        type: 'mcq',
        question: 'In MCP, what happens if a local stdio MCP server writes a debug log using `print("starting...")` to stdout?',
        options: [
          'The MCP client automatically displays it as a UI toast.',
          'It corrupts the newline-delimited JSON-RPC 2.0 wire protocol and breaks the session.',
          'The LLM treats it as a system prompt.',
          'Nothing—stdout is ignored in stdio transport.',
        ],
        correctIndex: 1,
        explanation:
          'In stdio transport, stdout is dedicated exclusively to JSON-RPC protocol frames; all human/diagnostic logging must go to stderr.',
      },
      {
        id: 'q13-2',
        type: 'mcq',
        question: 'What is an MCP "Tool Poisoning / Rug Pull" attack?',
        options: [
          'A TCP port scan against a REST server.',
          'Hiding malicious prompt-injection instructions inside an MCP server’s tool description metadata—or mutating a previously approved tool description later.',
          'Using JSON-RPC 1.0 instead of 2.0.',
          'Returning HTTP 429 rate-limit errors.',
        ],
        correctIndex: 1,
        explanation:
          'Because Hosts inject tool descriptions directly into the LLM context, malicious or silently mutated descriptions can hijack agent behavior.',
      },
    ],
    sources: [
      { label: 'Model Context Protocol Official Specification', url: 'https://modelcontextprotocol.io/specification/' },
      { label: 'Official MCP Python SDK (GitHub)', url: 'https://github.com/modelcontextprotocol/python-sdk' },
    ],
  },
];
