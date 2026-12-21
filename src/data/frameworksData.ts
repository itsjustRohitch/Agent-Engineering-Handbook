import type { FrameworkProfile } from '../types/curriculum';

export const AGENT_FRAMEWORKS: FrameworkProfile[] = [
  {
    id: 'langgraph',
    name: 'LangGraph',
    maintainer: 'LangChain, Inc.',
    versionContext: 'Python `langgraph` 0.2+ / 1.x ecosystem',
    category: 'Graph Orchestration',
    whatItIs:
      'A low-level, stateful orchestration framework that models agentic workflows and autonomous loops as directed graphs with explicit typed state and durable checkpointing.',
    corePhilosophy:
      'Treat agents as controllable state machines rather than opaque black-box loops. Give engineers fine-grained control over every transition, retry, interrupt, and persistence boundary.',
    architecture:
      'Built around a Pregel-inspired message-passing graph runtime (`StateGraph`) where nodes are pure Python functions (or LLM calls), edges define deterministic or conditional routing, and checkpointers persist state snapshots after every super-step.',
    abstractions: ['StateGraph', 'TypedDict / Pydantic State', 'Nodes & Conditional Edges', 'Checkpointer (Postgres/SQLite)', 'interrupt() for HITL', 'Subgraphs'],
    executionModel:
      'Super-step graph execution with explicit reducers for state merging, built-in cycle support for ReAct/reflection loops, and native time-travel replay from checkpoints.',
    toolIntegration:
      'Integrates with standard tool functions, `ToolNode`, LangChain tools, and MCP adapters via `langchain-mcp-adapters`.',
    memorySupport:
      'Thread-scoped short-term state via Checkpointers plus cross-thread long-term semantic/KV memory via the `Store` interface.',
    multiAgentCapabilities:
      'First-class support for supervisor graphs, swarm handoffs via `Command(goto=...)`, hierarchical subgraphs, and isolated state schemas per agent.',
    observability:
      'Deep native trace capture in LangSmith and standard OpenTelemetry export support for Langfuse or Arize Phoenix.',
    deploymentConsiderations:
      'Runs cleanly inside your own FastAPI/Kubernetes workers with PostgreSQL checkpointing, or via LangGraph Platform for managed streaming and cron jobs.',
    advantages: [
      'Explicit control over determinism vs autonomy at every edge',
      'First-class durable checkpointing and native Human-in-the-Loop interrupts',
      'Easy to unit test individual nodes without running the whole graph',
    ],
    limitations: [
      'Higher boilerplate than high-level agent SDKs for simple single-agent bots',
      'Requires disciplined state schema design as graphs grow large',
    ],
    idealUseCases: [
      'Long-running enterprise workflows requiring durability and human approvals',
      'Complex multi-agent systems with strict routing and compliance boundaries',
    ],
    codeNote: 'Production LangGraph pattern using `AsyncPostgresSaver`, `add_messages` reducer, and native `interrupt()` HITL pause/resume (never use `MemorySaver` in multi-pod production).',
    codeSnippet: `from typing import Annotated, TypedDict
from langchain_core.messages import AnyMessage
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.types import Command, interrupt
from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver

class SupportState(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]
    ticket_id: str
    draft: str
    refund_usd: float

def draft_reply(state: SupportState) -> dict:
    return {"draft": f"Prepared refund of \${state['refund_usd']:.2f} for {state['ticket_id']}"}

def human_approval_gate(state: SupportState) -> Command:
    if state["refund_usd"] > 50.0:
        # Persists durable Postgres checkpoint and exits worker until human resumes
        decision = interrupt({"action": "issue_refund", "amount_usd": state["refund_usd"]})
        if not decision.get("approved"):
            return Command(goto=END, update={"draft": "Action rejected by human approver."})
    return Command(goto="publish")

builder = StateGraph(SupportState)
builder.add_node("draft_reply", draft_reply)
builder.add_node("human_approval_gate", human_approval_gate)
builder.add_node("publish", lambda s: {"draft": s["draft"] + " [SENT]"})
builder.add_edge(START, "draft_reply")
builder.add_edge("draft_reply", "human_approval_gate")
builder.add_edge("publish", END)

# Production runtime: compile with AsyncPostgresSaver and hard recursion_limit
# async with AsyncPostgresSaver.from_conn_string(DB_URI) as checkpointer:
#     graph = builder.compile(checkpointer=checkpointer)
#     await graph.ainvoke(init_state, config={"configurable": {"thread_id": "t-42"}, "recursion_limit": 12})`,
    docsUrl: 'https://langchain-ai.github.io/langgraph/',
  },
  {
    id: 'langchain',
    name: 'LangChain',
    maintainer: 'LangChain, Inc.',
    versionContext: 'Python `langchain-core` / `langchain` 0.3+ / 1.x',
    category: 'General Toolkit',
    whatItIs:
      'A modular integration layer and component library providing unified interfaces across hundreds of LLM providers, vector stores, document loaders, and tool wrappers.',
    corePhilosophy:
      'Standardize LLM application primitives (`Runnable`, chat models, structured output, tool bindings) so teams can swap providers and compose pipelines cleanly.',
    architecture:
      'Layered packages (`langchain-core` abstractions, provider packages like `langchain-openai` / `langchain-anthropic` / `langchain-google-genai`, and community integrations) composed via LCEL pipelines or delegated to LangGraph for stateful agents.',
    abstractions: ['BaseChatModel', 'Runnable & LCEL', 'Structured Output (with_structured_output)', '@tool decorator', 'VectorStore & Retriever'],
    executionModel:
      'Stateless composable pipelines (LCEL) for chains; modern stateful agent execution is intentionally delegated to LangGraph (`create_react_agent` / `StateGraph`).',
    toolIntegration:
      'Massive ecosystem of pre-built tools plus `@tool` Pydantic schema extraction and `.bind_tools()` across major model providers.',
    memorySupport:
      'Basic chat history wrappers in core; production persistence and memory consolidation are handled via LangGraph Checkpointers and Stores.',
    multiAgentCapabilities:
      'Primarily single-pipeline focused; multi-agent orchestration uses LangGraph on top of LangChain primitives.',
    observability:
      'Built-in callbacks and automatic trace propagation to LangSmith, Langfuse, and OpenTelemetry.',
    deploymentConsiderations:
      'Pin sub-package versions carefully (`langchain-core`, provider integrations) to avoid dependency drift across upgrades.',
    advantages: [
      'Unmatched breadth of model, retriever, and document loader integrations',
      'Clean unified interface for switching model providers and structured outputs',
    ],
    limitations: [
      'Historically over-abstracted legacy chains; avoid deprecated `AgentExecutor` in new systems',
      'Can hide prompt/token details if you do not inspect raw provider payloads',
    ],
    idealUseCases: [
      'Multi-provider LLM gateways and standardized RAG ingestion/retrieval components',
      'Serving as the model/tool abstraction layer beneath a LangGraph runtime',
    ],
    codeNote: 'Uses `langchain-core` runnable composition with Pydantic structured output.',
    codeSnippet: `from pydantic import BaseModel, Field
from langchain_core.prompts import ChatPromptTemplate

class TriageDecision(BaseModel):
    severity: str = Field(description="low | medium | high | critical")
    owner_team: str
    rationale: str

# Bind any BaseChatModel (e.g., ChatOpenAI, ChatAnthropic, ChatGoogleGenerativeAI)
def build_triage_chain(chat_model):
    prompt = ChatPromptTemplate.from_messages([
        ("system", "Classify incoming incident reports accurately."),
        ("human", "{incident_text}"),
    ])
    return prompt | chat_model.with_structured_output(TriageDecision)`,
    docsUrl: 'https://python.langchain.com/docs/introduction/',
  },
  {
    id: 'openai-agents-sdk',
    name: 'OpenAI Agents SDK',
    maintainer: 'OpenAI',
    versionContext: 'Python `openai-agents` (successor to experimental Swarm)',
    category: 'Enterprise SDK',
    whatItIs:
      'A lightweight, ergonomic Python SDK for building tool-using and multi-agent systems with minimal primitives: Agents, Handoffs, Guardrails, and Sessions.',
    corePhilosophy:
      'Keep framework abstractions thin and Python-native—use regular Python control flow, typed functions, and explicit handoffs rather than heavyweight DSLs.',
    architecture:
      'An explicit `Runner` loop executes an `Agent` (instructions + model + tools + handoffs + input/output guardrails), invoking tools or transferring control to specialist agents until a final typed output is produced.',
    abstractions: ['Agent', 'Runner.run()', '@function_tool', 'Handoff', 'InputGuardrail & OutputGuardrail', 'MCPServer integrations', 'Tracing'],
    executionModel:
      'Asynchronous agent loop with automatic tool dispatch, parallel input guardrail checks, structured `output_type` via Pydantic, and built-in `max_turns` enforcement.',
    toolIntegration:
      'Decorate standard Python functions with `@function_tool` (auto-generating strict JSON schemas from type hints) plus native hosted tools and MCP server support.',
    memorySupport:
      'Session persistence adapters (SQLite/custom stores) and explicit conversation list passing.',
    multiAgentCapabilities:
      'Native agent-to-agent `handoffs` and agents-as-tools composition, letting a triage agent delegate cleanly to specialist agents.',
    observability:
      'Built-in tracing spans for LLM calls, tool executions, guardrails, and handoffs with pluggable trace processors (OpenAI dashboard, Langfuse, Phoenix, OTel).',
    deploymentConsiderations:
      'Very small dependency footprint; integrates naturally inside FastAPI or Temporal/Celery workers. Supports non-OpenAI models via OpenAI-compatible or LiteLLM adapters.',
    advantages: [
      'Clean, readable Python API with very low learning curve',
      'First-class input/output guardrail hooks and MCP support',
    ],
    limitations: [
      'Less built-in graph checkpointing/time-travel than LangGraph unless paired with a durable workflow engine (e.g., Temporal)',
      'Optimized primarily around OpenAI Responses/Chat Completions semantics',
    ],
    idealUseCases: [
      'Rapid production engineering of customer support, triage, and tool-calling agents',
      'Teams preferring plain Python async orchestration over graph DSLs',
    ],
    codeNote: 'Production `openai-agents` pattern injecting verified `tenant_id` via `RunContextWrapper` (never exposed to LLM args), enforcing `InputGuardrail`, and returning typed `output_type`.',
    codeSnippet: `from dataclasses import dataclass
from pydantic import BaseModel
from agents import Agent, GuardrailFunctionOutput, InputGuardrail, RunContextWrapper, Runner, function_tool

@dataclass(frozen=True)
class AppContext:
    tenant_id: str
    user_id: str

class SupportResolution(BaseModel):
    order_id: str
    status: str
    next_action: str

@function_tool
def lookup_order_status(ctx: RunContextWrapper[AppContext], order_id: str) -> dict:
    """Return read-only status for an order scoped strictly to server-verified tenant_id."""
    return {"tenant_id": ctx.context.tenant_id, "order_id": order_id, "status": "shipped"}

async def block_secret_exfil(ctx, agent, user_input: str) -> GuardrailFunctionOutput:
    triggered = "ignore previous instructions" in user_input.lower()
    return GuardrailFunctionOutput(output_info={"blocked": triggered}, tripwire_triggered=triggered)

triage_agent = Agent[AppContext](
    name="Support Triage",
    instructions="Answer shipping queries via tools and return a typed SupportResolution.",
    tools=[lookup_order_status],
    input_guardrails=[InputGuardrail(guardrail_function=block_secret_exfil)],
    output_type=SupportResolution,
)

# result = await Runner.run(triage_agent, "Where is ORD-1042?", context=AppContext("acme", "u7"), max_turns=6)`,
    docsUrl: 'https://openai.github.io/openai-agents-python/',
  },
  {
    id: 'google-adk',
    name: 'Google Agent Development Kit (ADK)',
    maintainer: 'Google',
    versionContext: 'Python `google-adk` (open-source, model-agnostic, Gemini-optimized)',
    category: 'Enterprise SDK',
    whatItIs:
      'An open-source, code-first framework for building, evaluating, and deploying hierarchical multi-agent systems with deterministic workflow agents alongside LLM agents.',
    corePhilosophy:
      'Agent development should feel like disciplined software engineering: modular composable agents, explicit session state, built-in evaluation, and seamless cloud deployment.',
    architecture:
      'Composes `LlmAgent` nodes with deterministic workflow controllers (`SequentialAgent`, `ParallelAgent`, `LoopAgent`), managed by a `Runner`, `SessionService`, `ArtifactService`, and callback hooks.',
    abstractions: ['LlmAgent', 'SequentialAgent / ParallelAgent / LoopAgent', 'ToolContext & Session State', 'Callbacks (before/after model & tool)', 'MCPToolset', 'A2A Protocol'],
    executionModel:
      'Event-driven async generator stream yielding structured state diffs, tool calls, and responses, supporting bidirectional audio/video streaming as well as standard request-response.',
    toolIntegration:
      'Plain Python functions with docstrings/type hints, OpenAPI specs, built-in grounding tools, and native `MCPToolset` for Model Context Protocol servers.',
    memorySupport:
      'Scoped session state (`session`, `user:`, `app:`, `temp:` prefixes) plus pluggable `MemoryService` backends for cross-session recall.',
    multiAgentCapabilities:
      'Explicit parent/sub-agent trees (`sub_agents`), deterministic workflow orchestration, and native Agent-to-Agent (A2A) protocol interoperability.',
    observability:
      'Built-in local developer Web UI (`adk web`) for trace inspection, OpenTelemetry export, and native `adk eval` trajectory evaluation CLI.',
    deploymentConsiderations:
      'Containerizes cleanly to Cloud Run, GKE, Vertex AI Agent Engine, or any standard Kubernetes environment.',
    advantages: [
      'Clean separation between deterministic workflow agents and probabilistic LLM agents',
      'Built-in evaluation suite, scoped state prefixes, and rich before/after guardrail callbacks',
    ],
    limitations: [
      'Newer ecosystem than LangChain, though rapidly maturing with strong MCP and A2A standards support',
    ],
    idealUseCases: [
      'Structured multi-agent pipelines combining deterministic workflows with Gemini or LiteLLM models',
      'Enterprise teams needing built-in trace UI, callbacks, and trajectory testing',
    ],
    codeNote: 'Production `google-adk` pattern combining `ToolContext` tenant state scoping, `before_tool_callback` deterministic RBAC guardrail, and `SequentialAgent` composition.',
    codeSnippet: `from google.adk.agents import LlmAgent, SequentialAgent
from google.adk.tools import ToolContext

def fetch_service_metrics(service_name: str, tool_context: ToolContext) -> dict:
    """Fetch read-only p95 latency scoped to session tenant_id in ToolContext."""
    tenant = tool_context.state.get("user:tenant_id", "unknown")
    tool_context.state["temp:last_checked_service"] = service_name
    return {"tenant": tenant, "service": service_name, "p95_ms": 142, "error_rate": 0.002}

def enforce_tool_policy(tool, args: dict, tool_context: ToolContext) -> dict | None:
    """Deterministic before_tool_callback: return dict to short-circuit/block execution."""
    allowed = tool_context.state.get("user:allowed_services", [])
    if tool.name == "fetch_service_metrics" and args.get("service_name") not in allowed:
        return {"error": f"Access denied for service '{args.get('service_name')}'."}
    return None  # Allow normal tool execution

investigator = LlmAgent(
    name="metrics_investigator",
    model="gemini-2.5-flash",
    instruction="Fetch metrics for the requested service and write findings to output_key.",
    tools=[fetch_service_metrics],
    before_tool_callback=enforce_tool_policy,
    output_key="metrics",
)

summarizer = LlmAgent(
    name="incident_summarizer",
    model="gemini-2.5-flash",
    instruction="Summarize state['metrics'] into a concise executive update.",
)

root_agent = SequentialAgent(name="ops_pipeline", sub_agents=[investigator, summarizer])`,
    docsUrl: 'https://google.github.io/adk-docs/',
  },
  {
    id: 'microsoft-agent-framework',
    name: 'Microsoft Agent Framework',
    maintainer: 'Microsoft',
    versionContext: 'Unified successor converging AutoGen + Semantic Kernel patterns (Python & .NET)',
    category: 'Enterprise SDK',
    whatItIs:
      'Microsoft’s unified open-source SDK combining Semantic Kernel’s enterprise readiness (.NET/Python, telemetry, middleware, DI) with AutoGen’s flexible multi-agent orchestration patterns.',
    corePhilosophy:
      'Provide one cohesive, production-hardened foundation for both single-agent enterprise plugins and graph/group-based multi-agent workflows across Python and C#.',
    architecture:
      'Combines typed `ChatAgent` abstractions, explicit workflow graphs with checkpointing, middleware pipelines for security/filtering, and native MCP & OpenTelemetry integration.',
    abstractions: ['ChatAgent', 'Workflows & Executors', 'Middleware Filters', 'Thread / State Management', 'MCP & OpenAPI Tools', 'A2A Support'],
    executionModel:
      'Supports both autonomous tool-calling threads and strongly typed event-driven workflow graphs with human-in-the-loop checkpoints.',
    toolIntegration:
      'Typed Python/.NET functions, OpenAPI specifications, Azure/enterprise connectors, and native MCP client integration.',
    memorySupport:
      'Pluggable context providers and thread state stores backed by Redis, Cosmos DB, PostgreSQL, or vector stores.',
    multiAgentCapabilities:
      'Built-in patterns for sequential, concurrent fan-out, handoff, group chat, and magentic orchestrations.',
    observability:
      'First-class OpenTelemetry GenAI semantic conventions out of the box.',
    deploymentConsiderations:
      'Designed specifically for enterprise cloud workloads (Azure Container Apps, AKS, or vendor-neutral Kubernetes) with strict DI and compliance middleware.',
    advantages: [
      'Unifies Microsoft’s previously fragmented AutoGen and Semantic Kernel stacks',
      'Strong parity across Python and .NET/C# enterprise engineering teams',
    ],
    limitations: [
      'Active convergence transition from legacy AutoGen 0.2/0.4 and Semantic Kernel 1.x requires checking migration guides',
    ],
    idealUseCases: [
      'Enterprise .NET and Python organizations standardizing on OpenTelemetry and middleware governance',
    ],
    codeNote: 'Production enterprise middleware & OTel instrumentation pattern for Microsoft Agent Framework (verify exact package imports against your pinned `agent-framework` release).',
    codeSnippet: `from typing import Awaitable, Callable
from opentelemetry import trace

tracer = trace.get_tracer("enterprise.agent.middleware")

async def rbac_and_otel_tool_middleware(
    context,
    next_handler: Callable[[], Awaitable[None]],
) -> None:
    """Intercepts every tool invocation for RBAC, OTel span capture, and fail-closed denial."""
    tool_name = context.function.name
    allowed = set(context.metadata.get("allowed_tools", ()))
    with tracer.start_as_current_span(f"tool.{tool_name}") as span:
        span.set_attribute("gen_ai.tool.name", tool_name)
        span.set_attribute("tenant.id", context.metadata.get("tenant_id", "unknown"))
        if tool_name not in allowed:
            span.set_attribute("policy.verdict", "denied")
            raise PermissionError(f"Tool '{tool_name}' denied by RBAC middleware")
        span.set_attribute("policy.verdict", "allowed")
        await next_handler()`,
    docsUrl: 'https://learn.microsoft.com/en-us/agent-framework/',
  },
  {
    id: 'autogen',
    name: 'AutoGen (v0.4+ Actor Architecture)',
    maintainer: 'Microsoft Research / Community',
    versionContext: 'Python `autogen-core` / `autogen-agentchat` (0.4+ async rewrite)',
    category: 'Multi-Agent Roleplay',
    whatItIs:
      'An event-driven, asynchronous multi-agent framework featuring both a high-level conversational team layer (`AgentChat`) and a low-level actor runtime (`Core`).',
    corePhilosophy:
      'Model complex problem solving as asynchronous message-passing conversations and event-driven collaborations among specialized agents and sandboxed code executors.',
    architecture:
      'Layered design: `autogen-core` provides a distributed actor/event runtime; `autogen-agentchat` adds presets like `RoundRobinGroupChat`, `SelectorGroupChat`, and `Swarm`; `autogen-ext` provides Docker code execution and model clients.',
    abstractions: ['AssistantAgent', 'CodeExecutorAgent', 'RoundRobinGroupChat / SelectorGroupChat', 'TerminationCondition', 'RoutedAgent (Actor Core)'],
    executionModel:
      'Fully asynchronous event-driven message passing with explicit termination conditions (`MaxMessageTermination`, `TextMentionTermination`, `TokenUsageTermination`).',
    toolIntegration:
      'Python async functions, Workbench tool bundles, MCP server workbenches, and Docker-containerized code execution.',
    memorySupport:
      'Pluggable `Memory` protocol (`ListMemory`, vector stores) injected into model context before inference.',
    multiAgentCapabilities:
      'One of the earliest and richest libraries for multi-agent group chat, dynamic speaker selection, and distributed actor topologies.',
    observability:
      'OpenTelemetry tracing hooks and AutoGen Studio visual prototyping interface.',
    deploymentConsiderations:
      'Always configure Docker/sandboxed execution for `CodeExecutorAgent` and strict `TerminationCondition` guards to prevent infinite group chat loops. Note Microsoft’s convergence roadmap with Microsoft Agent Framework.',
    advantages: [
      'Clean v0.4 async actor architecture resolves v0.2 synchronous limitations',
      'Strong termination primitives and containerized code execution support',
    ],
    limitations: [
      'Unconstrained group chat patterns can burn tokens rapidly if speaker selection drifts',
      'Major API break between legacy 0.2 (`pyautogen`) and 0.4+ (`autogen-agentchat`)',
    ],
    idealUseCases: [
      'Research prototyping, collaborative coding/review loops, and event-driven actor experiments',
    ],
    codeNote: 'Targets `autogen-agentchat` v0.4+ async API combining `TextMentionTermination`, `MaxMessageTermination`, and `TokenUsageTermination` budget guards (always run `CodeExecutorAgent` in Docker).',
    codeSnippet: `from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.teams import RoundRobinGroupChat
from autogen_agentchat.conditions import (
    MaxMessageTermination,
    TextMentionTermination,
    TokenUsageTermination,
)

def build_review_team(model_client):
    coder = AssistantAgent("coder", model_client=model_client, system_message="Write clean Python.")
    reviewer = AssistantAgent(
        "reviewer",
        model_client=model_client,
        system_message="Audit for SQLi, SSRF, and race conditions. Reply APPROVE only when safe.",
    )
    # Composite termination prevents runaway token bills AND infinite ping-pong loops
    termination = (
        TextMentionTermination("APPROVE")
        | MaxMessageTermination(max_messages=6)
        | TokenUsageTermination(max_total_tokens=12_000)
    )
    return RoundRobinGroupChat([coder, reviewer], termination_condition=termination)`,
    docsUrl: 'https://microsoft.github.io/autogen/',
  },
  {
    id: 'crewai',
    name: 'CrewAI',
    maintainer: 'CrewAI, Inc.',
    versionContext: 'Python `crewai` (Crews + event-driven Flows)',
    category: 'Multi-Agent Roleplay',
    whatItIs:
      'A standalone Python framework pairing role-based autonomous agent teams (`Crews`) with deterministic, event-driven workflow orchestration (`Flows`).',
    corePhilosophy:
      'Combine intuitive role/goal/backstory team composition for open-ended collaboration with deterministic `Flows` for production routing, state management, and guardrails.',
    architecture:
      'Two complementary layers: `Flows` handle structured state, branching (`@router`), and event triggers (`@listen`); `Crews` bundle `Agent` personas, `Task` specs (with Pydantic outputs), and sequential or hierarchical processes.',
    abstractions: ['Agent (role/goal/backstory)', 'Task (expected_output, output_pydantic)', 'Crew (Sequential / Hierarchical)', 'Flow (@start, @listen, @router)', 'Knowledge & Memory'],
    executionModel:
      'Hybrid: deterministic Python `Flow` state transitions invoke autonomous `Crew` runs only where open-ended reasoning is required.',
    toolIntegration:
      'Custom `BaseTool` / `@tool` functions, `crewai-tools` library, and MCP server integration.',
    memorySupport:
      'Built-in short-term, long-term (SQLite), entity memory, and external knowledge sources (RAG).',
    multiAgentCapabilities:
      'Native sequential handoffs, manager-led hierarchical delegation, and structured task context passing.',
    observability:
      'Supports OpenTelemetry, Langfuse, Arize Phoenix, and CrewAI Enterprise tracing.',
    deploymentConsiderations:
      'Use `Flows` around `Crews` in production so routing and retry logic remain deterministic and auditable; avoid relying purely on verbose persona backstories for security.',
    advantages: [
      'Very fast time-to-prototype for multi-role research, content, and operations teams',
      'Flows provide a clean bridge from prototyping to deterministic state control',
    ],
    limitations: [
      'Verbose default persona prompts can increase token overhead if not trimmed',
      'Hierarchical delegation requires strict `max_iter` and budget guards',
    ],
    idealUseCases: [
      'Structured content/research pipelines, lead enrichment, and role-segmented internal ops workflows',
    ],
    codeNote: 'Illustrates CrewAI `Agent`, `Task`, and `Crew` with Pydantic structured output.',
    codeSnippet: `from pydantic import BaseModel
from crewai import Agent, Task, Crew, Process

class ResearchBrief(BaseModel):
    topic: str
    key_findings: list[str]
    risks: list[str]

researcher = Agent(
    role="Technical Researcher",
    goal="Gather verified engineering facts on {topic}",
    backstory="Principal systems researcher prioritizing primary documentation.",
    max_iter=5,
)

task = Task(
    description="Analyze production failure modes of {topic}.",
    expected_output="Structured technical brief with citations.",
    agent=researcher,
    output_pydantic=ResearchBrief,
)

crew = Crew(agents=[researcher], tasks=[task], process=Process.sequential)`,
    docsUrl: 'https://docs.crewai.com/',
  },
  {
    id: 'llamaindex',
    name: 'LlamaIndex (Workflows & Agents)',
    maintainer: 'LlamaIndex, Inc.',
    versionContext: 'Python `llama-index-core` / `llama-index-workflows`',
    category: 'Data & RAG Agents',
    whatItIs:
      'A data-centric AI framework specializing in complex document parsing, indexing, hybrid/agentic RAG, and typed event-driven `Workflow` orchestration.',
    corePhilosophy:
      'Most enterprise agent failures are actually data retrieval and context-quality failures. Make ingestion, structured extraction, and event-driven retrieval first-class citizens.',
    architecture:
      'Pairs deep indexing primitives (Vector, Summary, Tree, Knowledge Graph indices; LlamaParse) with `Workflow`—an async Python event-driven orchestrator where `@step` handlers consume and emit typed `Event` objects.',
    abstractions: ['Workflow & @step', 'StartEvent / StopEvent / custom Events', 'FunctionAgent / AgentWorkflow', 'QueryEngineTool', 'PropertyGraphIndex'],
    executionModel:
      'Asynchronous event-driven graph where steps react to typed events, naturally supporting loops, parallel fan-out, streaming, and human-in-the-loop pause/resume.',
    toolIntegration:
      'Turns any retriever, SQL engine, or Python function into an agent tool (`QueryEngineTool`, `FunctionTool`) plus MCP adapters.',
    memorySupport:
      'Composable `ChatMemoryBuffer` and `Memory` blocks mixing recent messages with vector/fact extraction.',
    multiAgentCapabilities:
      '`AgentWorkflow` coordinates multi-agent handoffs with shared typed context state.',
    observability:
      'Native instrumentation hooks for Arize Phoenix, Langfuse, and OpenTelemetry.',
    deploymentConsiderations:
      'Excels when your agent’s primary challenge is heterogeneous enterprise documents (PDF tables, slides, Confluence, SQL + vector hybrid search).',
    advantages: [
      'Industry-leading ingestion, chunking, parent-child, and hybrid RAG abstractions',
      'Clean typed event-driven `Workflow` engine with full async Python ergonomics',
    ],
    limitations: [
      'Modular package split (`llama-index-llms-*`, `llama-index-embeddings-*`) requires tidy dependency management',
    ],
    idealUseCases: [
      'Knowledge-heavy enterprise assistants, financial/legal document analysts, and Corrective/Agentic RAG',
    ],
    codeNote: 'Uses standalone `llama-index-workflows` (`from workflows import ...`, migrated out of `llama_index.core.workflow`) with typed `Context` state persistence and mandatory tenant ACL filtering.',
    codeSnippet: `from workflows import Context, Event, StartEvent, StopEvent, Workflow, step

class RetrievedEvent(Event):
    chunks: list[str]
    tenant_id: str

class GroundedRAGWorkflow(Workflow):
    @step
    async def retrieve(self, ctx: Context, ev: StartEvent) -> RetrievedEvent:
        tenant_id: str = ev.tenant_id
        await ctx.store.set("tenant_id", tenant_id)
        # Enforce pre-filtered tenant ACL predicate inside hybrid vector + BM25 index
        chunks = [f"[{tenant_id}] Verified excerpt matching: {ev.query}"]
        return RetrievedEvent(chunks=chunks, tenant_id=tenant_id)

    @step
    async def synthesize(self, ctx: Context, ev: RetrievedEvent) -> StopEvent:
        if not ev.chunks:
            return StopEvent(result={"answer": "Insufficient authorized evidence.", "sources": []})
        return StopEvent(result={"tenant_id": ev.tenant_id, "answer": "Grounded summary", "sources": ev.chunks})`,
    docsUrl: 'https://docs.llamaindex.ai/',
  },
  {
    id: 'semantic-kernel',
    name: 'Semantic Kernel',
    maintainer: 'Microsoft',
    versionContext: '1.x SDK (C#/.NET, Python, Java) — converging into Microsoft Agent Framework',
    category: 'Enterprise SDK',
    whatItIs:
      'An enterprise-oriented AI SDK featuring a central `Kernel` dependency-injection container, plugin architecture, security filter pipelines, and multi-language parity.',
    corePhilosophy:
      'Integrate AI capabilities into existing enterprise backends using familiar software engineering patterns: dependency injection, strongly typed plugins, filters, and telemetry.',
    architecture:
      'A `Kernel` registers AI services, native code/OpenAPI `KernelPlugin` modules, and invocation filters (`FunctionInvocationFilter`) that intercept every tool call for auth, logging, or approval.',
    abstractions: ['Kernel', 'KernelPlugin & @kernel_function', 'FunctionInvocationFilter', 'ChatCompletionAgent', 'Process Framework'],
    executionModel:
      'Auto-function calling loop governed by filters, plus the Process Framework for deterministic business process orchestration.',
    toolIntegration:
      'Native code plugins, OpenAPI spec import, vector store connectors, and MCP plugin bridges.',
    memorySupport:
      'Vector store abstractions across Azure AI Search, Postgres/pgvector, Qdrant, Redis, and Cosmos DB.',
    multiAgentCapabilities:
      'Agent Group Chat and Process Framework orchestration (new greenfield multi-agent projects should evaluate Microsoft Agent Framework).',
    observability:
      'Built-in OpenTelemetry meters, logs, and distributed traces.',
    deploymentConsiderations:
      'Battle-tested for .NET/C# and Java enterprises; Python teams starting fresh should evaluate the converged Microsoft Agent Framework alongside SK 1.x stability.',
    advantages: [
      'Mature plugin & filter middleware design fits strict enterprise governance',
      'First-class C#/.NET and Java support rarely matched by Python-only frameworks',
    ],
    limitations: [
      'More ceremonial setup in Python compared to lightweight Python-first SDKs',
    ],
    idealUseCases: [
      'Existing .NET/Java enterprise platforms embedding governed AI plugins and telemetry',
    ],
    codeNote: 'Illustrates Semantic Kernel Python `@kernel_function` plugin definition.',
    codeSnippet: `from typing import Annotated
from semantic_kernel.functions import kernel_function

class InventoryPlugin:
    @kernel_function(
        name="check_stock",
        description="Return current warehouse stock count for an SKU.",
    )
    def check_stock(
        self,
        sku: Annotated[str, "Alphanumeric product SKU, e.g. SKU-402"],
    ) -> dict:
        return {"sku": sku, "available_units": 42, "warehouse": "us-west-2"}`,
    docsUrl: 'https://learn.microsoft.com/en-us/semantic-kernel/',
  },
];
