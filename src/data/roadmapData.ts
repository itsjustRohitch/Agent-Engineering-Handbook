import type { RoadmapStage } from '../types/curriculum';

export const LEARNING_ROADMAP: RoadmapStage[] = [
  {
    stage: 1,
    title: 'Stage 1: Python & Software Engineering Fundamentals',
    durationEstimate: '3–4 Weeks',
    whatToLearn: [
      'Modern Python 3.11+ typing (`TypedDict`, `Protocol`, generics, `dataclasses`), `asyncio`, and `httpx`',
      'Pydantic v2 validation, JSON Schema, REST APIs with FastAPI, and structured logging',
      'Git workflows, virtual environments (`uv`/`venv`), `pytest` unit testing, and SQL basics',
    ],
    whyToLearn:
      'An AI agent is 80% deterministic software engineering and 20% model orchestration. Strong typing, async I/O, and testing discipline separate reliable production systems from brittle notebook demos.',
    whatToBuild:
      'An async FastAPI service with Pydantic validation, parameterized SQLite storage, jittered HTTP retries, and 90%+ pytest coverage (zero LLMs yet).',
    skillsToAcquire: ['Async Python & `asyncio.gather`', 'Strict Pydantic schemas', 'Clean REST error handling', 'Unit testing & dependency injection'],
    readinessCriteria: [
      'You can write a non-blocking async FastAPI endpoint with explicit timeouts and idempotent retries.',
      'You routinely model inputs/outputs with Pydantic and unit-test edge cases with pytest.',
    ],
  },
  {
    stage: 2,
    title: 'Stage 2: Machine Learning & LLM Fundamentals',
    durationEstimate: '2–3 Weeks',
    whatToLearn: [
      'Tokenization (BPE), embeddings, cosine similarity, and Transformer prefill vs. decode mechanics',
      'KV caching, context windows, temperature/top-p sampling, and constrained structured outputs',
      'Post-training stages (SFT, RLHF, reasoning models), hallucinations, and model-tier trade-offs',
    ],
    whyToLearn:
      'Knowing how tokenization, attention, and KV caches work directly explains context rot, latency bottlenecks, JSON errors, and prompt-caching economics.',
    whatToBuild:
      'A multi-provider async LLM client supporting structured Pydantic outputs, token/cost accounting, and automated provider fallback.',
    skillsToAcquire: ['Token & cost estimation', 'Structured JSON extraction', 'Latency profiling (TTFT vs. decode TPS)'],
    readinessCriteria: [
      'You can explain why placing a changing timestamp at token 0 breaks prompt caching.',
      'You can pick appropriately between fast small models, frontier reasoning models, and deterministic code.',
    ],
  },
  {
    stage: 3,
    title: 'Stage 3: Prompt & Context Engineering',
    durationEstimate: '2 Weeks',
    whatToLearn: [
      'Privilege-separated prompt layering (System vs. Developer vs. Untrusted User/Tool Data)',
      'Deterministic token budgeting, context prioritization, tool-output projection, and compaction',
      'Cache-friendly prefix ordering, XML/JSON structural delimiters, and prompt versioning in Git',
    ],
    whyToLearn:
      'Context quality is the single biggest driver of agent accuracy and cost; bloated or polluted context breaks even frontier models.',
    whatToBuild:
      'A deterministic Context Compiler that packs system rules, evidence, and rolling summaries inside a strict token budget while keeping the prefix byte-identical.',
    skillsToAcquire: ['Token budget allocation', 'Rolling conversation compaction', 'Prompt-cache optimization'],
    readinessCriteria: [
      'Your prompts consistently achieve >65% cache hit rates on multi-turn runs.',
      'You never let raw multi-kilobyte API dumps enter model history unfiltered.',
    ],
  },
  {
    stage: 4,
    title: 'Stage 4: Tool Calling & Execution Loops',
    durationEstimate: '2–3 Weeks',
    whatToLearn: [
      'JSON Schema tool definitions, parallel tool calling, and the Proposal-vs-Execution security boundary',
      'Building a bounded ReAct loop from scratch in pure Python with duplicate-call loop detection',
      'Safe tool engineering: AST math evaluators, parameterized SQL, path-jailed file readers, actionable errors',
    ],
    whyToLearn:
      'Writing your own bounded agent loop without framework magic gives you total clarity over state transitions, error recovery, and tool contracts.',
    whatToBuild:
      'A pure-Python 5-tool agent (AST Calculator, SQLite lookup, Mock Weather, Mock Search, Jailed File Reader) with strict RBAC dispatch and max-step limits.',
    skillsToAcquire: ['Tool schema ergonomics', 'Loop detection & termination caps', 'Parallel async tool dispatch'],
    readinessCriteria: [
      'You can implement a full ReAct loop in <100 lines of testable Python with zero frameworks.',
      'Every tool in your registry validates inputs via Pydantic and fails closed on invalid or unauthorized calls.',
    ],
  },
  {
    stage: 5,
    title: 'Stage 5: RAG & Memory Engineering',
    durationEstimate: '3–4 Weeks',
    whatToLearn: [
      'Structure-aware chunking, embeddings, pgvector/vector indexes, and Hybrid Search (Vector + BM25 + RRF)',
      'Pre-filtered document ACLs, cross-encoder reranking, Parent-Child retrieval, and Corrective/Agentic RAG',
      'Tiered Agent Memory (working, episodic, semantic, procedural), async consolidation, TTL, and GDPR deletion',
    ],
    whyToLearn:
      'Enterprise agents depend on accurate private knowledge and cross-session continuity without cross-tenant data leakage.',
    whatToBuild:
      'An ACL-enforced Hybrid RAG + Scoped Memory assistant that answers with verifiable `[doc_id]` citations and abstains when evidence is missing.',
    skillsToAcquire: ['Hybrid retrieval + RRF', 'Retrieval Recall@K & faithfulness evals', 'Tenant-isolated memory consolidation'],
    readinessCriteria: [
      'You evaluate Retrieval Recall@K separately from Generation Faithfulness.',
      'Your vector and memory queries enforce `(tenant_id, acl)` pre-filtering before ranking.',
    ],
  },
  {
    stage: 6,
    title: 'Stage 6: Agent Frameworks & Model Context Protocol (MCP)',
    durationEstimate: '2–3 Weeks',
    whatToLearn: [
      'Hands-on comparison of LangGraph, OpenAI Agents SDK, Google ADK, LlamaIndex Workflows, CrewAI, and Microsoft Agent Framework',
      'Keeping domain tools and security policies framework-agnostic',
      'MCP architecture (Host, Client, Server), JSON-RPC 2.0, Tools/Resources/Prompts, stdio vs. Streamable HTTP, and OAuth 2.1',
    ],
    whyToLearn:
      'Mastering both graph/SDK frameworks and the open MCP standard makes your integrations portable across hosts and enterprise ecosystems.',
    whatToBuild:
      'A custom Python MCP Server exposing internal Tools + Resources connected to a stateful LangGraph or OpenAI/ADK host with HITL pause/resume.',
    skillsToAcquire: ['Stateful graph checkpointing', 'MCP server/client engineering', 'Framework-agnostic adapter design'],
    readinessCriteria: [
      'You can swap orchestration frameworks without modifying core tool or policy modules.',
      'You can debug MCP JSON-RPC initialization, discovery, and OAuth audience validation.',
    ],
  },
  {
    stage: 7,
    title: 'Stage 7: Multi-Agent Systems & Planning',
    durationEstimate: '2–3 Weeks',
    whatToLearn: [
      'DAG Plan-and-Execute, hierarchical decomposition, Supervisor-Worker, Swarm handoffs, and Blackboard architectures',
      'Typed inter-agent message contracts, single-writer state ownership, and handoff/hop budgets',
      'Benchmarking multi-agent topologies against single-agent baselines to avoid unnecessary complexity',
    ],
    whyToLearn:
      'Knowing when and how to partition tools, context, and trust across specialists unlocks complex workflows like autonomous code/review teams.',
    whatToBuild:
      'A 4-worker Supervisor system (Research, Analysis, Sandboxed Coding, Independent Review) with typed Pydantic state and a hard revision cap.',
    skillsToAcquire: ['Multi-agent state isolation', 'DAG wave parallelism', 'Separation-of-duties verification'],
    readinessCriteria: [
      'Your multi-agent pipeline beats a single-agent baseline on accuracy or security isolation in eval benchmarks.',
      'No combination of worker failures can trigger an infinite ping-pong loop.',
    ],
  },
  {
    stage: 8,
    title: 'Stage 8: Agentic AI Security & Evaluation',
    durationEstimate: '3–4 Weeks',
    whatToLearn: [
      'Direct/indirect prompt injection, tool poisoning, SSRF/SQLi/path traversal, memory poisoning, and cross-agent attacks',
      '8-layer Defense-in-Depth: AuthN, Policy Engine, RBAC/ABAC, Cryptographic HITL, Vault Tool Gateway, MicroVM Sandboxing, SIEM Audit',
      'OWASP LLM Top 10, OWASP Agentic AI guidance, NIST AI RMF, MITRE ATLAS, and pytest trajectory + red-team eval suites',
    ],
    whyToLearn:
      'Security and evaluation are what distinguish production enterprise systems from dangerous toys that leak data or burn budgets.',
    whatToBuild:
      'A hardened Tool Execution Gateway + automated 50-case golden & adversarial red-team pytest CI suite blocking unsafe regressions.',
    skillsToAcquire: ['Threat modeling (STRIDE/ATLAS)', 'Cryptographic HITL approval flows', 'Trajectory & faithfulness evaluation'],
    readinessCriteria: [
      'Zero security invariants in your system rely solely on natural-language prompt instructions.',
      'Every PR automatically runs deterministic trajectory, safety, and cost assertions.',
    ],
  },
  {
    stage: 9,
    title: 'Stage 9: Production Deployment, Observability & Cost Engineering',
    durationEstimate: '3 Weeks',
    whatToLearn: [
      'FastAPI async APIs + SSE, Redis Streams worker queues, PostgreSQL checkpoints, and optimistic concurrency',
      'OpenTelemetry distributed tracing, Langfuse/Arize Phoenix/LangSmith dashboards, and cost/latency SLO alerts',
      'Multi-stage non-root Docker, Kubernetes HPA + graceful drain, Secret Managers, model routing, and canary rollbacks',
    ],
    whyToLearn:
      'Shipping reliably at enterprise scale requires surviving pod restarts, provider outages, burst traffic, and tight unit economics.',
    whatToBuild:
      'A containerized FastAPI + Redis + Postgres/pgvector agent service with OTel tracing, tiered model routing, and automated canary checks.',
    skillsToAcquire: ['Distributed tracing & SLO alerting', 'Container hardening & K8s ops', 'Unit-economics optimization'],
    readinessCriteria: [
      'Killing a worker pod mid-workflow resumes cleanly from the last checkpoint with zero duplicate tool mutations.',
      'You can trace any user run from edge HTTP request to every LLM token and tool span in seconds.',
    ],
  },
  {
    stage: 10,
    title: 'Stage 10: Principal-Level Agent Architecture',
    durationEstimate: 'Ongoing Mastery',
    whatToLearn: [
      'Cross-organization agent platforms, durable workflow engines (Temporal), and multi-tenant Policy-as-Code (OPA)',
      'Enterprise governance, compliance auditing, continuous failure-trace harvesting, and multi-agent protocol standards (MCP + A2A)',
      'Technical leadership: architecture reviews, build-vs-buy decisions, and knowing when NOT to build an agent',
    ],
    whyToLearn:
      'Principal engineers design organizational platforms that allow dozens of product teams to ship safe, observable, economical agents rapidly.',
    whatToBuild:
      'Project 7: Full Production-Ready Enterprise Agent Platform complete with threat model, eval harness, runbooks, and architecture decision records (ADRs).',
    skillsToAcquire: ['Enterprise platform architecture', 'ADRs & security sign-off leadership', 'Continuous eval-driven improvement loops'],
    readinessCriteria: [
      'You can architect an enterprise multi-agent system on a whiteboard covering auth, isolation, durability, evals, cost, and incident response.',
    ],
  },
];
