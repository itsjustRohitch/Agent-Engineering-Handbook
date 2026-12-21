import type { ChapterData } from '../types/curriculum';

export const CHAPTERS_PART_4: ChapterData[] = [
  {
    id: 'ch-22',
    number: 22,
    partId: 'part-12',
    partLabel: 'Part XII · Practical Projects',
    title: 'Build Real-World Agentic AI Projects',
    subtitle: '7 Complete End-to-End Blueprints: Research, Personal Assistant, RAG, Multi-Agent Dev Team, Customer Support, Sandboxed Data Analyst & Enterprise Platform',
    readingTimeMin: 45,
    difficulty: 'Advanced',
    specialView: 'projects',
    diagramIds: ['planning-agent', 'multi-agent-supervisor', 'secure-enterprise-agent'],
    learningObjectives: [
      'Architect, implement, test, secure, and deploy seven distinct production-oriented agentic systems from scratch.',
      'Apply clean repository structure, typed schemas, environment configuration, deterministic testing, and sandboxing to real-world domains.',
      'Progress systematically from single-agent tools and RAG up to a multi-agent software team and full enterprise platform.',
    ],
    whyItExists:
      'Reading architecture theory alone does not build engineering muscle. Each project tutorial below walks through all 13 production blueprint dimensions—problem statement, requirements, architecture diagram, stack, directory layout, annotated code, `.env` config, install/run/test steps, security hardening, and production upgrade paths.',
    howItWorksInternally:
      'Select any of the seven projects in the interactive Project Blueprint Explorer below. Every implementation follows the same disciplined standards taught throughout this handbook: Python 3.11+ type hints, Pydantic v2 validation, zero hardcoded credentials, explicit mock annotations where external APIs are optional, and deterministic security enforcement.',
    sections: [
      {
        id: 'projects-guide',
        title: 'How to Work Through the 7 Projects',
        paragraphs: [
          'Build Projects 1–3 to lock in parallel tool calling, tenant-scoped memory, and hybrid RAG. Advance to Projects 4–6 for multi-agent supervision, deterministic escalation, and sandboxed SQL/code analysis. Finish with Project 7 to unite every single layer—OIDC auth, Policy Engine, MCP, HITL approvals, OpenTelemetry, and Kubernetes—into an enterprise reference platform.',
        ],
      },
    ],
    practicalExample: {
      title: 'Portfolio Capstone Strategy',
      scenario: 'Turning these tutorials into production-credible engineering artifacts.',
      walkthrough: [
        'For any project you build locally, add a `tests/evals/` folder with at least 15 golden + adversarial injection cases running under `pytest`.',
        'Include an Architecture Decision Record (`ADR.md`) explaining your autonomy tier choice, blast-radius containment, and token cost estimate.',
      ],
    },
    codeExamples: [],
    engineeringConsiderations: [
      'Start each project with mocked external APIs and `pytest` passing locally before wiring live provider keys.',
    ],
    commonMistakes: [
      {
        mistake: 'Skipping sandboxing in Project 6 (Data Analyst) or Project 4 (Dev Team) because "it is just a local demo."',
        consequence: 'Bad habits carry straight into staging and production where generated code has host filesystem access.',
        fix: 'Bake read-only SQL roles and `--network=none` container sandboxes in from day one.',
      },
    ],
    securityImplications: [
      'Every project includes dedicated security hardening requirements—review them before exposing any endpoint beyond localhost.',
    ],
    performanceConsiderations: [
      'Measure per-run token usage and p95 latency on every project before adding extra agents or reflection turns.',
    ],
    realWorldUseCases: [
      { domain: 'Production Portfolio', application: 'All 7 blueprints map directly to the highest-demand production enterprise agent workloads.', boundaryNote: 'Each enforces explicit safety and cost bounds.' },
    ],
    bestPractices: [
      'Separate `schemas.py`, `tools.py`, `policy.py`, and `orchestrator.py` cleanly in every project.',
    ],
    keyTakeaways: [
      'Hands-on implementation across single-agent, RAG, multi-agent, sandboxed analytics, and enterprise platforms cements every principle in this textbook.',
    ],
    quiz: [
      {
        id: 'q22-1',
        type: 'mcq',
        question: 'In Project 6 (Data Analyst Agent), why is regex SELECT-only validation alone NOT sufficient to protect your analytical database?',
        options: [
          'Regex is too slow in Python.',
          'Defense-in-depth requires backing application SQL validation with a database-level read-only role, statement timeout, row limits, and isolated sandbox limits for any Python execution.',
          'SQL cannot filter rows.',
          'LLMs never generate DDL statements.',
        ],
        correctIndex: 1,
        explanation:
          'Application regex checks can be bypassed by dialect quirks or expensive Cartesian joins; enforce read-only permissions and resource timeouts at the database and container layer too.',
      },
    ],
    sources: [
      { label: 'FastAPI Official Documentation', url: 'https://fastapi.tiangolo.com/' },
      { label: 'Pydantic v2 Documentation', url: 'https://docs.pydantic.dev/latest/' },
    ],
  },
  {
    id: 'ch-23',
    number: 23,
    partId: 'part-13',
    partLabel: 'Part XIII · Important Engineering Concepts',
    title: 'Essential Concepts Every Agent Engineer Must Know',
    subtitle: '32 Core Backend, Security, Data & Distributed Systems Pillars Mapped Directly to Production Agent Engineering',
    readingTimeMin: 30,
    difficulty: 'Intermediate',
    specialView: 'concepts',
    diagramIds: ['production-deployment'],
    learningObjectives: [
      'Connect 32 foundational software engineering concepts—from Pydantic, Asyncio, and pgvector to OAuth 2.0, RBAC/ABAC, Circuit Breakers, and Kubernetes—directly to agentic system failures and solutions.',
      'Filter concepts interactively by domain (APIs & Schemas, Concurrency, Data & Storage, Auth & Security, Distributed Systems & Ops).',
    ],
    whyItExists:
      'Almost every catastrophic production failure in an AI agent project is actually a classic backend, security, or distributed-systems failure—blocking the asyncio event loop, missing idempotency, unverified JWTs, unpartitioned Redis caches, or SQL injection. Mastering these 32 pillars makes you an exceptional agent engineer.',
    howItWorksInternally:
      'Use the interactive Concept Filter below to study all 32 engineering fundamentals. Each card explains the core concept, why it matters specifically for AI agents, the concrete production pattern to apply, and the exact pitfall to avoid.',
    sections: [],
    practicalExample: {
      title: 'How 6 Classic Concepts Unite in One Single Tool Call',
      scenario: 'An agent executes a single CRM lookup inside a multi-tenant FastAPI cluster.',
      walkthrough: [
        'JWT verifies caller identity; RBAC/ABAC checks resource ownership; Pydantic validates parameters; Asyncio + HTTP timeout executes non-blockingly; Redis caches idempotent reads; OpenTelemetry records the correlated span.',
      ],
    },
    codeExamples: [],
    engineeringConsiderations: [
      'Invest at least as much study time in async concurrency, PostgreSQL, AuthN/AuthZ, and distributed reliability as in new LLM papers.',
    ],
    commonMistakes: [
      {
        mistake: 'Treating agent engineering as pure prompt engineering while neglecting backend fundamentals.',
        consequence: 'Fragile services that crash under 20 concurrent users or leak tenant data.',
        fix: 'Apply battle-tested backend & distributed systems standards across every agent boundary.',
      },
    ],
    securityImplications: [
      'AuthN (JWT/OAuth 2.1), AuthZ (RBAC/ABAC), parameterized SQL, and container/VPC isolation form the bedrock of agent security.',
    ],
    performanceConsiderations: [
      'Mastering `asyncio`, connection pooling, Redis caching, and circuit breakers separates sub-3s responsive agents from sluggish prototypes.',
    ],
    realWorldUseCases: [
      { domain: 'Cross-Functional Engineering', application: 'Serves as an onboarding checklist for backend, ML, and platform engineers entering Agentic AI.', boundaryNote: '32 concrete engineering pillars.' },
    ],
    bestPractices: [
      'Review relevant concept cards during every Architecture Design Review (ADR).',
    ],
    keyTakeaways: [
      'World-class Agentic AI Engineers are first and foremost strong backend, security, and distributed-systems engineers.',
    ],
    quiz: [
      {
        id: 'q23-1',
        type: 'mcq',
        question: 'What happens when a developer calls synchronous `requests.get()` inside a FastAPI `async def` agent endpoint?',
        options: [
          'Python automatically converts it to async.',
          'It blocks the entire single-threaded asyncio event loop, stalling concurrent requests and even Kubernetes `/healthz` probes.',
          'It enables prompt caching.',
          'It reduces memory usage.',
        ],
        correctIndex: 1,
        explanation:
          'Blocking I/O inside an async coroutine freezes the event loop until the socket completes; always use async clients like `httpx.AsyncClient`.',
      },
    ],
    sources: [
      { label: 'Python `asyncio` Official Documentation', url: 'https://docs.python.org/3/library/asyncio.html' },
      { label: 'OWASP API Security Top 10', url: 'https://owasp.org/API-Security/' },
    ],
  },
  {
    id: 'ch-24',
    number: 24,
    partId: 'part-14',
    partLabel: 'Part XIV · Knowledge & Reference Material',
    title: 'Searchable Agentic AI Glossary',
    subtitle: '105+ Authoritative Definitions, Technical Explanations, Practical Examples & Related Concepts',
    readingTimeMin: 20,
    difficulty: 'Foundational',
    specialView: 'glossary',
    diagramIds: [],
    learningObjectives: [
      'Reference precise, unambiguous definitions across 105+ terms spanning Foundations, Architecture, Tools/MCP, Memory/RAG, Multi-Agent Systems, Security, Evaluation, and Systems Engineering.',
      'Navigate seamlessly between related technical concepts using live search and category filtering.',
    ],
    whyItExists:
      'Ambiguous terminology breeds architectural confusion—teams talk past each other when "memory" means chat history to one engineer and semantic vector facts to another, or when "agent" means a fixed prompt chain. This searchable glossary establishes exact shared vocabulary.',
    howItWorksInternally:
      'Filter the 105+ entries below by keyword, category, or click any related concept tag to jump directly to connected definitions.',
    sections: [],
    practicalExample: {
      title: 'Using Precise Terminology in Design Reviews',
      scenario: 'Specifying requirements cleanly in an Architecture Decision Record.',
      walkthrough: [
        'Instead of "make the agent remember stuff safely," specify: "Use tenant-scoped Semantic Memory consolidated asynchronously with TTL expiry, pre-filtered Hybrid RAG with RRF, and a Tool Execution Gateway enforcing ABAC + cryptographic HITL."',
      ],
    },
    codeExamples: [],
    engineeringConsiderations: ['Maintain consistent terminology across codebases, runbooks, and security reviews.'],
    commonMistakes: [],
    securityImplications: ['Precise distinctions between AuthN, AuthZ, RBAC, ABAC, Direct vs. Indirect Injection, and Confused Deputy prevent blind spots in threat models.'],
    performanceConsiderations: ['Know exact latency/cost terms: Prefill, KV Cache, TTFT, Prompt Caching, and Semantic Caching.'],
    realWorldUseCases: [],
    bestPractices: ['Bookmark key terms and link them directly from team engineering docs.'],
    keyTakeaways: ['Precision in terminology reflects precision in systems architecture.'],
    quiz: [],
    sources: [],
  },
  {
    id: 'ch-25',
    number: 25,
    partId: 'part-14',
    partLabel: 'Part XIV · Knowledge & Reference Material',
    title: 'Architecture Cheat Sheets',
    subtitle: 'Interactive Visual Reference Atlas of All 14 Core Agentic, RAG, MCP, Multi-Agent, Security, Production & Evaluation Architectures',
    readingTimeMin: 25,
    difficulty: 'Intermediate',
    specialView: 'cheatsheets',
    diagramIds: [
      'basic-agent',
      'react-pattern',
      'planning-agent',
      'tool-calling',
      'rag-architecture',
      'memory-agent',
      'multi-agent-supervisor',
      'mcp-architecture',
      'secure-enterprise-agent',
      'production-deployment',
      'evaluation-pipeline',
      'agent-anatomy',
      'ai-evolution',
      'transformer-pipeline',
    ],
    learningObjectives: [
      'Visually inspect every canonical agentic architecture side-by-side: Basic Agent, ReAct, Planning, Tool-Using, RAG, Memory, Multi-Agent Supervisor, MCP, 8-Layer Secure Enterprise Agent, Production Cloud Deployment, and Continuous Evaluation Pipeline.',
      'Click any component node in any diagram to inspect its authority boundary (Probabilistic vs. Deterministic vs. Security vs. Data), interfaces, responsibilities, and failure controls.',
    ],
    whyItExists:
      'Visual reference blueprints accelerate design reviews, whiteboard interviews, and onboarding—making trust boundaries and probabilistic/deterministic seams unmistakable at a glance.',
    howItWorksInternally:
      'Use the interactive Cheat Sheet Atlas below to switch between all 14 diagrams or filter by architectural domain, clicking individual nodes to inspect exact contracts.',
    sections: [],
    practicalExample: {
      title: 'Conducting a 15-Minute Architecture Threat Review',
      scenario: 'Reviewing a proposed internal agent before writing code.',
      walkthrough: [
        'Compare your proposed diagram against Cheat Sheet #12 (8-Layer Secure Enterprise Agent): verify where AuthN, Policy Engine, Permission Check, Gateway Secret Injection, Sandboxing, and Audit sit.',
      ],
    },
    codeExamples: [],
    engineeringConsiderations: ['Color-coded boundary indicators distinguish Probabilistic LLM nodes from Deterministic Control, Security Enforcement, Tools, and Data layers.'],
    commonMistakes: [],
    securityImplications: ['Always mark trust boundaries explicitly on every architecture diagram you author.'],
    performanceConsiderations: ['Count serial LLM hops in your diagram to estimate worst-case p95 latency immediately.'],
    realWorldUseCases: [],
    bestPractices: ['Never ship a production agent without an up-to-date architecture diagram showing every external boundary and fallback path.'],
    keyTakeaways: ['Great architecture diagrams clarify control authority, data flow, trust boundaries, and failure recovery before a line of code is written.'],
    quiz: [],
    sources: [],
  },
  {
    id: 'ch-26',
    number: 26,
    partId: 'part-14',
    partLabel: 'Part XIV · Knowledge & Reference Material',
    title: 'Technical Interview Preparation',
    subtitle: '52+ Curated Questions (Beginner to Principal Security & Production) Plus Enterprise Multi-Agent System Design Model Answer',
    readingTimeMin: 35,
    difficulty: 'Principal',
    specialView: 'interviews',
    diagramIds: ['secure-enterprise-agent'],
    learningObjectives: [
      'Master 52 real-world technical interview questions spanning Beginner, Intermediate, Advanced Architecture, Security, Production Engineering, and live Failure Scenarios.',
      'Deliver a structured Principal-level whiteboard answer for designing a secure enterprise multi-agent platform.',
    ],
    whyItExists:
      'Senior and Staff Agentic AI interviews probe far past basic prompt tips—testing whether you can prevent indirect prompt injection, debug silent tool loops, bound multi-turn token costs, design idempotent crash recovery, and justify when NOT to use an agent.',
    howItWorksInternally:
      'Filter the 52 questions below by difficulty/track, attempt each answer yourself before expanding the detailed engineering model answer, and study the 5-phase Enterprise System Design walkthrough.',
    sections: [],
    practicalExample: {
      title: 'How Interviewers Grade Agent System Design',
      scenario: 'Standing out as a Senior/Principal candidate in a 45-minute system design round.',
      walkthrough: [
        'Lead by clarifying the lowest safe autonomy tier, draw explicit deterministic vs. probabilistic boundaries, address indirect prompt injection and HITL gates proactively, and specify concrete evaluation & cost metrics.',
      ],
    },
    codeExamples: [],
    engineeringConsiderations: ['Highlight exact trade-offs and failure modes rather than naming buzzword frameworks.'],
    commonMistakes: [],
    securityImplications: ['Always volunteer defense-in-depth controls (allowlists, ABAC, sandboxing, cryptographic HITL) without waiting for the interviewer to ask.'],
    performanceConsiderations: ['Cite concrete levers: prefix prompt caching, model routing, tool projection, and async parallelization.'],
    realWorldUseCases: [],
    bestPractices: ['Practice whiteboarding the 8-layer secure agent architecture from memory.'],
    keyTakeaways: ['Interview mastery comes from first-principles systems thinking: reliability, security, observability, evaluation, and unit economics.'],
    quiz: [],
    sources: [],
  },
  {
    id: 'ch-27',
    number: 27,
    partId: 'part-14',
    partLabel: 'Part XIV · Knowledge & Reference Material',
    title: '10-Stage Agentic AI Engineering Roadmap',
    subtitle: 'Structured Progression from Python & Backend Fundamentals to Principal Enterprise Agent Architecture',
    readingTimeMin: 20,
    difficulty: 'Foundational',
    specialView: 'roadmap',
    diagramIds: ['ai-evolution'],
    learningObjectives: [
      'Follow a disciplined 10-stage skill progression with explicit build milestones and objective readiness gates.',
      'Track your completed stages interactively (persisted in browser localStorage).',
    ],
    whyItExists:
      'Self-directed learners often jump straight into complex multi-agent frameworks before mastering async Python, structured schemas, retrieval evaluation, and security boundaries—leading to frustration and fragile apps. This roadmap orders mastery deliberately.',
    howItWorksInternally:
      'Inspect all 10 stages below, review the exact build milestone and readiness checklist for each stage, and mark stages complete as you progress.',
    sections: [],
    practicalExample: {
      title: '6-Month Focused Mastery Cadence',
      scenario: 'A software engineer dedicating 8–10 hours/week to becoming a production Agentic AI Engineer.',
      walkthrough: [
        'Months 1–2: Stages 1–4 (Async Python, LLMs, Context Engineering, Pure-Python Multi-Tool Loop).',
        'Months 3–4: Stages 5–7 (Hybrid RAG, Scoped Memory, Frameworks + MCP, Multi-Agent Supervisor).',
        'Months 5–6: Stages 8–10 (8-Layer Security, Pytest Eval CI Gate, FastAPI + Docker/K8s + OTel Production Platform).',
      ],
    },
    codeExamples: [],
    engineeringConsiderations: ['Never skip Stage 4 (building a loop from scratch without a framework) or Stage 8 (security & evals).'],
    commonMistakes: [],
    securityImplications: ['Build security habits from Stage 1 (strict schemas, parameterized SQL, zero hardcoded secrets).'],
    performanceConsiderations: ['Benchmark latency and cost on every project milestone.'],
    realWorldUseCases: [],
    bestPractices: ['Ship working, tested code at the end of every single stage before advancing.'],
    keyTakeaways: ['Disciplined, milestone-driven building turns conceptual knowledge into production engineering mastery.'],
    quiz: [],
    sources: [],
  },
];
