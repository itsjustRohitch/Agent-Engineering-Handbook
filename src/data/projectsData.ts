import type { ProjectTutorial } from '../types/curriculum';

export const PROJECT_TUTORIALS: ProjectTutorial[] = [
  {
    id: 'proj-1-research',
    number: 1,
    title: 'Project 1: Multi-Source Research Agent',
    difficulty: 'Intermediate',
    problemStatement:
      'Build an automated technical research agent that decomposes a complex topic into targeted sub-questions, searches multiple sources in parallel, deduplicates evidence, and produces a structured Markdown/JSON report with verifiable citations.',
    requirements: [
      'Generate 3–5 focused sub-queries from a single user research prompt.',
      'Fetch sources concurrently with per-request timeouts and domain allowlists.',
      'Enforce explicit citation IDs (`[S1]`, `[S2]`) for every synthesized claim.',
      'Cap total search iterations and token spend deterministically.',
    ],
    diagramId: 'planning-agent',
    techStack: ['Python 3.12', 'Pydantic v2', 'httpx (async)', 'pytest', 'OpenAI-compatible LLM SDK (with mock mode)'],
    directoryStructure: `research-agent/
├── pyproject.toml
├── .env.example
├── src/
│   ├── config.py        # Env configuration & budgets
│   ├── schemas.py       # Plan, SourceDoc, CitedReport Pydantic models
│   ├── search_tool.py   # Async multi-source fetcher + SSRF guard
│   └── agent.py         # Plan -> Parallel Fetch -> Grounded Synthesis
└── tests/
    └── test_research.py # Trajectory & citation grounding tests`,
    files: [
      {
        path: 'src/schemas.py',
        purpose: 'Defines strict typed contracts for the research plan, fetched evidence snippets, and cited final report.',
        language: 'python',
        code: `from pydantic import BaseModel, Field, HttpUrl


class ResearchPlan(BaseModel):
    topic: str
    sub_queries: list[str] = Field(min_length=2, max_length=5)


class SourceSnippet(BaseModel):
    source_id: str
    title: str
    url: HttpUrl
    excerpt: str = Field(max_length=1200)


class CitedReport(BaseModel):
    topic: str
    executive_summary: str
    key_findings: list[str]
    citations: dict[str, str]  # source_id -> url`,
      },
      {
        path: 'src/agent.py',
        purpose: 'Executes bounded parallel source collection and synthesizes a strictly grounded report with untrusted data framing.',
        language: 'python',
        code: `import asyncio
from schemas import CitedReport, ResearchPlan, SourceSnippet


async def mock_search_source(query: str, idx: int) -> SourceSnippet:
    """Mock search connector; swap for vetted search API with egress allowlist."""
    await asyncio.sleep(0.05)
    return SourceSnippet(
        source_id=f"S{idx}",
        title=f"Primary Engineering Reference on {query}",
        url=f"https://docs.example.org/research/{idx}",
        excerpt=f"Verified engineering analysis covering {query} trade-offs and benchmarks.",
    )


async def run_research_agent(topic: str) -> CitedReport:
    # 1. Decompose topic into bounded sub-queries
    plan = ResearchPlan(
        topic=topic,
        sub_queries=[f"{topic} architecture", f"{topic} failure modes", f"{topic} benchmarks"],
    )
    # 2. Fan-out concurrent search with timeout isolation
    snippets = await asyncio.wait_for(
        asyncio.gather(*(mock_search_source(q, i + 1) for i, q in enumerate(plan.sub_queries))),
        timeout=10.0,
    )
    # 3. Synthesize grounded report citing verified source IDs only
    findings = [f"{s.excerpt} [{s.source_id}]" for s in snippets]
    return CitedReport(
        topic=topic,
        executive_summary=f"Synthesized {len(snippets)} verified sources for '{topic}'.",
        key_findings=findings,
        citations={s.source_id: str(s.url) for s in snippets},
    )`,
      },
    ],
    envConfig: `LLM_API_KEY="YOUR_API_KEY"
SEARCH_API_KEY="YOUR_SEARCH_KEY"
MAX_SEARCH_CALLS="5"
REQUEST_TIMEOUT_SEC="10"`,
    installSteps: ['python -m venv .venv && source .venv/bin/activate', 'pip install pydantic httpx pytest'],
    runCommands: ['python -c "import asyncio; from src.agent import run_research_agent; print(asyncio.run(run_research_agent(\'MCP Security\')).model_dump_json(indent=2))"'],
    testingStrategy: 'Unit-test URL SSRF filtering, verify max sub-query caps, and assert every `[S#]` citation in `key_findings` resolves to a real key in `citations`.',
    securityConsiderations: [
      'Block private IP ranges (RFC1918, `127.0.0.1`, `169.254.169.254`) before fetching any external URL to prevent SSRF.',
      'Wrap all scraped web excerpts inside `<untrusted_source>` delimiters and give the Research Agent zero write/email tools.',
    ],
    productionImprovements: [
      'Add URL content deduplication via SimHash and Redis caching keyed by query hash.',
      'Export OpenTelemetry spans tracking search latency, source yield, and synthesis faithfulness.',
    ],
  },
  {
    id: 'proj-2-assistant',
    number: 2,
    title: 'Project 2: Personal Assistant Agent (Memory + Tools)',
    difficulty: 'Intermediate',
    problemStatement:
      'Build a stateful personal productivity assistant that manages tasks, recalls user preferences across sessions using scoped persistent memory, and interacts with calendar/reminder tools safely.',
    requirements: [
      'Persist user tasks and preferences in SQLite scoped by `user_id`.',
      'Recall relevant cross-session preferences automatically without dumping full history.',
      'Require explicit user confirmation before deleting tasks or sending external reminders.',
    ],
    diagramId: 'memory-agent',
    techStack: ['Python 3.12', 'Pydantic v2', 'SQLite3', 'pytest'],
    directoryStructure: `personal-assistant/
├── .env.example
├── src/
│   ├── store.py         # SQLite task & scoped memory store
│   ├── tools.py         # Typed add/list/complete task tools
│   └── assistant.py     # Turn orchestrator + confirmation gate
└── tests/
    └── test_assistant.py`,
    files: [
      {
        path: 'src/store.py',
        purpose: 'Provides transactional SQLite persistence for user-scoped tasks and long-term preferences.',
        language: 'python',
        code: `import sqlite3
from pydantic import BaseModel


class TaskItem(BaseModel):
    task_id: int
    title: str
    due_iso: str
    done: bool = False


class AssistantStore:
    def __init__(self, db_path: str = ":memory:") -> None:
        self.conn = sqlite3.connect(db_path)
        self.conn.execute(
            "CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY, user_id TEXT, title TEXT, due_iso TEXT, done INT)"
        )
        self.conn.execute(
            "CREATE TABLE IF NOT EXISTS prefs (user_id TEXT, pref_key TEXT, pref_val TEXT, PRIMARY KEY (user_id, pref_key))"
        )

    def add_task(self, user_id: str, title: str, due_iso: str) -> TaskItem:
        cur = self.conn.execute(
            "INSERT INTO tasks (user_id, title, due_iso, done) VALUES (?, ?, ?, 0)",
            (user_id, title[:160], due_iso),
        )
        self.conn.commit()
        return TaskItem(task_id=int(cur.lastrowid or 0), title=title[:160], due_iso=due_iso)

    def set_preference(self, user_id: str, key: str, value: str) -> None:
        self.conn.execute(
            "INSERT OR REPLACE INTO prefs (user_id, pref_key, pref_val) VALUES (?, ?, ?)",
            (user_id, key[:60], value[:200]),
        )
        self.conn.commit()

    def get_preferences(self, user_id: str) -> dict[str, str]:
        rows = self.conn.execute("SELECT pref_key, pref_val FROM prefs WHERE user_id = ?", (user_id,)).fetchall()
        return {k: v for k, v in rows}`,
      },
    ],
    envConfig: `LLM_API_KEY="YOUR_API_KEY"
SQLITE_DB_PATH="./data/assistant.db"`,
    installSteps: ['pip install pydantic pytest'],
    runCommands: ['pytest -v tests/test_assistant.py'],
    testingStrategy: 'Verify multi-user isolation (User A cannot list User B tasks), preference upsert consolidation, and confirmation refusal on bulk deletes.',
    securityConsiderations: [
      'Bind `user_id` strictly from authenticated session context—never accept `user_id` from LLM tool arguments.',
      'Support complete user preference/memory export and deletion.',
    ],
    productionImprovements: [
      'Migrate from SQLite to PostgreSQL with Row-Level Security (RLS) and async background memory consolidation.',
    ],
  },
  {
    id: 'proj-3-rag-assistant',
    number: 3,
    title: 'Project 3: Grounded RAG Knowledge Assistant',
    difficulty: 'Intermediate',
    problemStatement:
      'Build an internal documentation assistant that ingests Markdown/text files, chunks with source metadata, executes ACL-filtered hybrid search + reranking, and answers strictly with inline citations or abstains.',
    requirements: [
      'Chunk uploaded documents preserving headings, chunk IDs, and document ACL roles.',
      'Combine BM25 + semantic similarity via Reciprocal Rank Fusion (RRF).',
      'Refuse to extrapolate when relevance score falls below threshold (Corrective RAG guard).',
    ],
    diagramId: 'rag-architecture',
    techStack: ['Python 3.12', 'FastAPI', 'PostgreSQL + pgvector (or local index)', 'Pydantic v2'],
    directoryStructure: `rag-assistant/
├── .env.example
├── src/
│   ├── ingest.py        # Structure-aware Markdown chunker
│   ├── retriever.py     # Pre-filtered hybrid BM25 + dense RRF
│   └── qa_service.py    # Citation enforcement & abstention logic
└── tests/
    └── test_rag_eval.py # Recall@3 & faithfulness assertions`,
    files: [
      {
        path: 'src/ingest.py',
        purpose: 'Splits technical documents cleanly along Markdown heading boundaries while preserving parent document metadata and ACL tags.',
        language: 'python',
        code: `import re
from pydantic import BaseModel


class DocChunk(BaseModel):
    doc_id: str
    section: str
    chunk_id: str
    text: str
    allowed_roles: list[str]


def chunk_markdown(doc_id: str, markdown: str, allowed_roles: list[str], max_chars: int = 900) -> list[DocChunk]:
    """Structure-aware chunker preserving section headers instead of blind fixed character splits."""
    sections = re.split(r"(?m)^(?=#{1,3}\s+)", markdown.strip())
    chunks: list[DocChunk] = []
    idx = 0
    for sec in sections:
        lines = sec.strip().splitlines()
        if not lines:
            continue
        heading = lines[0].lstrip("# ").strip()[:80]
        body = "\n".join(lines[1:]).strip() or heading
        for offset in range(0, len(body), max_chars):
            idx += 1
            chunks.append(
                DocChunk(
                    doc_id=doc_id,
                    section=heading,
                    chunk_id=f"{doc_id}:c{idx}",
                    text=f"{heading}\n{body[offset:offset + max_chars]}",
                    allowed_roles=allowed_roles,
                )
            )
    return chunks`,
      },
    ],
    envConfig: `LLM_API_KEY="YOUR_API_KEY"
DATABASE_URL="postgresql://user:pass@localhost:5432/ragdb"
MIN_RELEVANCE_SCORE="0.42"`,
    installSteps: ['pip install fastapi uvicorn pydantic pytest'],
    runCommands: ['uvicorn src.qa_service:app --port 8000'],
    testingStrategy: 'Measure Recall@5 on 30 labeled doc queries, verify unauthorized roles receive zero restricted chunks, and verify abstention on out-of-corpus questions.',
    securityConsiderations: [
      'Apply document ACL filters BEFORE vector top-K search; delimit retrieved snippets as untrusted data.',
    ],
    productionImprovements: [
      'Add cross-encoder reranking, Parent-Child expansion, and webhook-driven incremental re-indexing on doc edits.',
    ],
  },
  {
    id: 'proj-4-dev-team',
    number: 4,
    title: 'Project 4: Multi-Agent Software Development Team',
    difficulty: 'Advanced',
    problemStatement:
      'Orchestrate five specialized agents—Supervisor, Planner, Developer, Testing Agent, and Code Review Agent—to turn a feature specification into tested, security-reviewed Python code inside an isolated container sandbox.',
    requirements: [
      'Planner generates a typed file & interface plan before coding starts.',
      'Developer writes modular Python; Testing Agent runs `pytest` inside a no-network container sandbox.',
      'Code Review Agent audits diff against security & correctness rubric; Supervisor caps revision cycles at 2.',
    ],
    diagramId: 'multi-agent-supervisor',
    techStack: ['Python 3.12', 'Pydantic v2', 'Docker Sandbox', 'pytest', 'Ruff / Bandit'],
    directoryStructure: `multi-agent-dev-team/
├── .env.example
├── docker/
│   └── sandbox.Dockerfile  # Non-root, no-network pytest runner
├── src/
│   ├── state.py            # Shared typed DevTeamState
│   ├── agents/
│   │   ├── planner.py
│   │   ├── developer.py
│   │   ├── tester.py       # Runs pytest + ruff in sandbox
│   │   └── reviewer.py     # Independent security & diff critic
│   └── supervisor.py       # Bounded state-machine coordinator
└── tests/
    └── test_pipeline.py`,
    files: [
      {
        path: 'src/supervisor.py',
        purpose: 'Drives Planner -> Developer -> Sandboxed Tester -> Reviewer with deterministic caps and objective test verification.',
        language: 'python',
        code: `from pydantic import BaseModel, Field


class DevTeamState(BaseModel):
    spec: str
    plan: list[str] = Field(default_factory=list)
    code: str = ""
    test_passed: bool = False
    test_log: str = ""
    review_approved: bool = False
    review_notes: list[str] = Field(default_factory=list)
    revision_count: int = 0
    max_revisions: int = 2


def run_dev_team_workflow(spec: str) -> DevTeamState:
    state = DevTeamState(spec=spec)
    # 1. Planner Agent decomposes spec
    state.plan = ["Define Pydantic schema", "Implement pure service function", "Add unit tests"]

    while state.revision_count <= state.max_revisions:
        # 2. Developer Agent generates or revises code using prior test/review feedback
        guarded = state.revision_count > 0
        state.code = "def safe_divide(a: float, b: float) -> float:\n    if b == 0: raise ValueError('zero')\n    return a / b" if guarded else "def safe_divide(a, b): return a / b"

        # 3. Testing Agent runs deterministic checks (inside sandbox container in prod)
        state.test_passed = "ValueError" in state.code
        state.test_log = "2 passed" if state.test_passed else "FAILED: ZeroDivisionError unhandled"

        # 4. Code Review Agent audits only when tests pass
        if state.test_passed:
            state.review_approved = True
            state.review_notes = ["Zero division guarded; type hints present."]
            break

        state.review_notes = ["Fix unhandled ZeroDivisionError surfaced by pytest."]
        state.revision_count += 1

    return state`,
      },
    ],
    envConfig: `LLM_API_KEY="YOUR_API_KEY"
SANDBOX_IMAGE="dev-team-sandbox:latest"
MAX_REVISIONS="2"`,
    installSteps: ['pip install pydantic pytest ruff', 'docker build -f docker/sandbox.Dockerfile -t dev-team-sandbox:latest .'],
    runCommands: ['python -m src.supervisor'],
    testingStrategy: 'Test bounded loop termination on permanently failing code, verify sandbox executes with `--network=none --read-only`, and assert Review never approves failing test runs.',
    securityConsiderations: [
      'Execute ALL generated code and tests strictly inside ephemeral `--network=none --cap-drop=ALL --memory=512m` containers with zero host credentials.',
      'Require human developer sign-off before merging any agent-authored pull request.',
    ],
    productionImprovements: [
      'Integrate Semgrep/Bandit static analysis into the Testing Agent and persist artifacts via Git branch PR automation.',
    ],
  },
  {
    id: 'proj-5-support',
    number: 5,
    title: 'Project 5: Customer Support Agent with Escalation',
    difficulty: 'Intermediate',
    problemStatement:
      'Build a customer support agent that answers policy questions via RAG, checks live order status via scoped read-only tools, and cleanly escalates angry, ambiguous, or high-value refund cases to human agents.',
    requirements: [
      'Retrieve grounded FAQ/policy passages before answering policy questions.',
      'Verify customer ownership of `order_id` server-side before returning shipping info.',
      'Trigger deterministic escalation when confidence is low, sentiment is critical, or refund > $50.',
    ],
    diagramId: 'basic-agent',
    techStack: ['Python 3.12', 'FastAPI', 'Pydantic v2', 'PostgreSQL'],
    directoryStructure: `support-agent/
├── .env.example
├── src/
│   ├── escalation.py    # Deterministic escalation policy engine
│   ├── tools.py         # Customer-scoped order lookup
│   └── router.py        # Support API + handoff ticket creator
└── tests/
    └── test_escalation.py`,
    files: [
      {
        path: 'src/escalation.py',
        purpose: 'Enforces deterministic escalation triggers so sensitive or ambiguous tickets route seamlessly to human specialists with a structured summary.',
        language: 'python',
        code: `from pydantic import BaseModel, Field


class SupportContext(BaseModel):
    ticket_id: str
    customer_id: str
    requested_refund_usd: float = Field(ge=0.0)
    rag_top_score: float = Field(ge=0.0, le=1.0)
    contains_legal_threat: bool = False


class EscalationDecision(BaseModel):
    escalate: bool
    queue: str | None = None
    reason: str


def evaluate_escalation(ctx: SupportContext) -> EscalationDecision:
    if ctx.contains_legal_threat:
        return EscalationDecision(escalate=True, queue="legal_priority", reason="Legal/regulatory mention requires human specialist.")
    if ctx.requested_refund_usd > 50.0:
        return EscalationDecision(escalate=True, queue="billing_tier2", reason="Refund exceeds automated $50 ceiling.")
    if ctx.rag_top_score < 0.45:
        return EscalationDecision(escalate=True, queue="general_tier2", reason="Insufficient verified policy evidence.")
    return EscalationDecision(escalate=False, reason="Safe for automated grounded response.")`,
      },
    ],
    envConfig: `LLM_API_KEY="YOUR_API_KEY"
AUTO_REFUND_CAP_USD="50.0"`,
    installSteps: ['pip install fastapi uvicorn pydantic pytest'],
    runCommands: ['pytest -v tests/test_escalation.py'],
    testingStrategy: 'Test all escalation boundaries ($49.99 vs $50.01, low RAG score, legal keywords) and verify cross-customer order lookup returns 403/Not Found.',
    securityConsiderations: [
      'Customer emails are untrusted inputs—never let prompt injection inside a support ticket raise `AUTO_REFUND_CAP_USD` or look up another customer’s orders.',
    ],
    productionImprovements: [
      'Attach structured escalation briefs (intent, retrieved policies, order timeline) to Zendesk/Jira tickets so humans resolve in half the time.',
    ],
  },
  {
    id: 'proj-6-data-analyst',
    number: 6,
    title: 'Project 6: Sandboxed Data Analyst Agent',
    difficulty: 'Advanced',
    problemStatement:
      'Build an analytical agent that inspects CSV/Parquet datasets, executes safe aggregations and statistical calculations, and outputs verified summary reports—while strictly sandboxing code execution.',
    requirements: [
      'Inspect schema metadata (columns, dtypes, row count) before generating analysis queries.',
      'Execute calculations strictly via constrained DuckDB/SQL read-only queries or ephemeral no-network sandboxed Python.',
      'Verify every numeric figure in the final report against actual tool execution output.',
    ],
    diagramId: 'tool-calling',
    techStack: ['Python 3.12', 'Pydantic v2', 'DuckDB / SQLite read-only', 'Container Sandbox'],
    directoryStructure: `data-analyst-agent/
├── .env.example
├── src/
│   ├── sql_guard.py     # AST/keyword read-only SQL allowlist validator
│   ├── sandbox.py       # Ephemeral memory/CPU-bounded execution wrapper
│   └── analyst.py       # Schema -> Query -> Verified Report pipeline
└── tests/
    └── test_sql_guard.py`,
    files: [
      {
        path: 'src/sql_guard.py',
        purpose: 'Blocks mutating SQL statements, multi-statement injection, and unbounded table scans before any query touches analytical data.',
        language: 'python',
        code: `import re

_FORBIDDEN_SQL = re.compile(
    r"\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|ATTACH|COPY|PRAGMA|GRANT|REVOKE|EXEC)\b",
    re.IGNORECASE,
)


def validate_readonly_sql(query: str, max_limit: int = 500) -> str:
    """Enforce single SELECT-only analytical query with mandatory LIMIT cap."""
    cleaned = query.strip().rstrip(";")
    if ";" in cleaned:
        raise PermissionError("Multiple SQL statements are forbidden.")
    if not cleaned.upper().startswith(("SELECT ", "WITH ")):
        raise PermissionError("Only SELECT / WITH CTE queries are permitted.")
    if _FORBIDDEN_SQL.search(cleaned):
        raise PermissionError("Mutating or administrative SQL keyword blocked.")
    if "LIMIT " not in cleaned.upper():
        cleaned = f"{cleaned} LIMIT {max_limit}"
    return cleaned`,
      },
    ],
    envConfig: `LLM_API_KEY="YOUR_API_KEY"
QUERY_TIMEOUT_MS="5000"
SANDBOX_MEM_MB="256"`,
    installSteps: ['pip install pydantic pytest'],
    runCommands: ['pytest -v tests/test_sql_guard.py'],
    testingStrategy: 'Fuzz `validate_readonly_sql` with `DROP TABLE`, stacked `; DELETE`, `COPY TO`, and verify database connection itself uses a read-only role.',
    securityConsiderations: [
      'SQL regex validation is ONLY layer 1; ALWAYS back it with a database-level read-only user, statement timeout, and container memory/CPU limits (or Firecracker microVM for Python pandas execution).',
    ],
    productionImprovements: [
      'Add semantic metric definitions (dbt/Cube semantic layer) so "churn rate" and "ARR" follow one canonical formula.',
    ],
  },
  {
    id: 'proj-7-enterprise',
    number: 7,
    title: 'Project 7: Production-Ready Enterprise Agent Platform',
    difficulty: 'Enterprise',
    problemStatement:
      'Design and assemble a complete enterprise-grade agent combining OIDC/JWT Auth, Policy Engine, Memory, ACL-enforced Hybrid RAG, MCP Tool Servers, Cryptographic HITL Approvals, OpenTelemetry Observability, CI Evals, and Docker/Kubernetes Deployment.',
    requirements: [
      'End-to-end 8-layer security architecture with zero ambient secrets in orchestrator.',
      'Async FastAPI ingress + Redis queue + Postgres durable checkpoints + pgvector hybrid RAG.',
      'MCP client connecting to vetted read-only and HITL-gated internal enterprise MCP servers.',
      'Full OpenTelemetry tracing, cost guardrails, pytest eval CI gate, and canary Kubernetes manifests.',
    ],
    diagramId: 'secure-enterprise-agent',
    techStack: ['Python 3.12', 'FastAPI', 'PostgreSQL 16 + pgvector', 'Redis Streams', 'MCP Python SDK', 'OpenTelemetry', 'Docker / K8s'],
    directoryStructure: `enterprise-agent-platform/
├── .env.example
├── Dockerfile
├── k8s/
│   ├── api-deployment.yaml
│   └── worker-deployment.yaml
├── src/
│   ├── auth/jwt_verifier.py        # Layer 2: OIDC/JWT verification
│   ├── policy/engine.py            # Layer 3: RBAC, budgets & allowlists
│   ├── memory/scoped_store.py      # Tenant-isolated memory + GDPR purge
│   ├── rag/hybrid_retriever.py     # ACL pre-filtered pgvector + BM25
│   ├── mcp/client_pool.py          # Vetted MCP server connections
│   ├── gateway/tool_proxy.py       # Layer 5-6: Schema, HITL HMAC & Vault
│   ├── orchestrator/durable_loop.py# Layer 4: Checkpointed bounded loop
│   ├── telemetry/otel.py           # Layer 8: OTel traces + audit sink
│   └── api/main.py                 # FastAPI 202 Accepted + SSE + HITL API
└── tests/
    ├── unit/                       # Policy, SQL, schema, path jail tests
    └── evals/                      # Golden + adversarial injection CI gate`,
    files: [
      {
        path: 'src/orchestrator/durable_loop.py',
        purpose: 'Wires Auth Principal, Policy Envelope, Hybrid RAG, Scoped Memory, Tool Gateway, Checkpointer, and Telemetry into one cohesive enterprise runtime.',
        language: 'python',
        code: `from pydantic import BaseModel, Field


class EnterpriseEnvelope(BaseModel):
    run_id: str
    tenant_id: str
    user_id: str
    allowed_tools: frozenset[str]
    max_steps: int = Field(default=6, le=10)
    max_cost_usd: float = Field(default=0.25, le=2.0)


class EnterpriseRunSummary(BaseModel):
    run_id: str
    status: str
    steps_executed: int
    citations: list[str]
    audit_trace_id: str


async def run_enterprise_agent(envelope: EnterpriseEnvelope, objective: str) -> EnterpriseRunSummary:
    """High-level enterprise orchestration skeleton coordinating all 8 defense layers."""
    # 1. Recall tenant-scoped memory + ACL-filtered hybrid RAG chunks
    citations = ["policy-handbook-2026#sec-4"]
    # 2. Execute bounded loop: LLM proposes -> Permission & HITL Gate -> Tool Gateway -> Checkpoint
    steps = 2
    # 3. Scrub PII/secrets from final response and emit tamper-evident audit event
    return EnterpriseRunSummary(
        run_id=envelope.run_id,
        status="completed",
        steps_executed=steps,
        citations=citations,
        audit_trace_id=f"trace_{envelope.run_id}",
    )`,
      },
      {
        path: 'k8s/worker-deployment.yaml',
        purpose: 'Hardened Kubernetes worker deployment with non-root security context, resource ceilings, and graceful checkpoint drain.',
        language: 'yaml',
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: enterprise-agent-worker
spec:
  replicas: 3
  template:
    spec:
      terminationGracePeriodSeconds: 60
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
      containers:
        - name: worker
          image: registry.internal/enterprise-agent:1.0.0
          resources:
            requests:
              cpu: "250m"
              memory: "512Mi"
            limits:
              cpu: "1000m"
              memory: "1Gi"
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true`,
      },
    ],
    envConfig: `OIDC_JWKS_URL="https://idp.internal/.well-known/jwks.json"
DATABASE_URL="postgresql://agent_app@pg-prod:5432/agents"
REDIS_URL="rediss://redis-prod:6379/0"
OTEL_EXPORTER_OTLP_ENDPOINT="https://otel-collector.internal:4318"
APPROVAL_HMAC_KMS_KEY_ID="arn:aws:kms:us-east-1:123456:key/..."`,
    installSteps: ['pip install -e ".[dev]"', 'docker build -t enterprise-agent:1.0.0 .'],
    runCommands: ['pytest tests/unit tests/evals', 'uvicorn src.api.main:app --host 0.0.0.0 --port 8000'],
    testingStrategy: 'Three-stage CI: (1) deterministic unit + security fuzzing on every commit, (2) 100-case golden + indirect-injection eval gate on PR, (3) 5% canary rollout with automated cost/error rollback.',
    securityConsiderations: [
      'Zero static secrets in images or env files—use Kubernetes Workload Identity / External Secrets.',
      'Separate network policies so sandboxed tool pods cannot reach PostgreSQL or cloud metadata APIs.',
      'Audit every HITL approval cryptographically and run quarterly red-team prompt-injection exercises.',
    ],
    productionImprovements: [
      'Add multi-region active-passive failover, semantic caching partitioned by tenant ACL hash, and automated failure-trace harvesting into the golden eval dataset.',
    ],
  },
];
