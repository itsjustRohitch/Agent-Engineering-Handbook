import { useMemo, useState } from 'react';
import { Check, CheckCircle2, ChevronDown, ChevronRight, Copy, ExternalLink, Search } from 'lucide-react';
import { ESSENTIAL_CONCEPTS } from '../data/conceptsData';
import { ARCHITECTURE_DIAGRAMS, DIAGRAM_BY_ID } from '../data/diagrams';
import { AGENT_FRAMEWORKS } from '../data/frameworksData';
import { GLOSSARY_ENTRIES } from '../data/glossaryData';
import { INTERVIEW_QUESTIONS, SYSTEM_DESIGN_MODEL_ANSWER } from '../data/interviewData';
import { PROJECT_TUTORIALS } from '../data/projectsData';
import { LEARNING_ROADMAP } from '../data/roadmapData';
import { tokenClassName, tokenizeCodeLine } from '../utils/syntaxHighlight';
import { InteractiveDiagram } from './InteractiveDiagram';
import { RichText } from './RichText';

function MiniCodeBlock({
  code,
  language,
  label,
}: {
  code: string;
  language: 'python' | 'json' | 'yaml' | 'dockerfile' | 'bash';
  label: string;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="rounded-lg border border-slate-800 bg-[#070b14] overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800 bg-[#0d1424] px-4 py-2 text-xs">
        <span className="font-mono text-slate-300">{label}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="overflow-x-auto p-4">
        <pre className="font-mono text-xs leading-6">
          <code>
            {code.split('\n').map((line, i) => (
              <div key={i} className="whitespace-pre">
                {tokenizeCodeLine(line, language).map((t, j) => (
                  <span key={j} className={tokenClassName(t.kind)}>
                    {t.text}
                  </span>
                ))}
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}

/* ==========================================================================
   CHAPTER 12: 9 Agent Frameworks Interactive Comparison
   ========================================================================== */
export function FrameworksExplorer() {
  const [category, setCategory] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string>(AGENT_FRAMEWORKS[0].id);

  const categories = ['All', 'Graph Orchestration', 'General Toolkit', 'Enterprise SDK', 'Multi-Agent Roleplay', 'Data & RAG Agents'];
  const filtered =
    category === 'All'
      ? AGENT_FRAMEWORKS
      : AGENT_FRAMEWORKS.filter((f) => f.category === category);
  const selected = filtered.find((f) => f.id === selectedId) ?? filtered[0] ?? AGENT_FRAMEWORKS[0];

  return (
    <section aria-label="Agent Frameworks Comparison" className="my-8 space-y-6">
      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              category === cat
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                : 'bg-[#0d1424] text-slate-400 border border-slate-800 hover:text-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Quick Comparison Matrix */}
      <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0d1424]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 bg-[#0a101e] text-slate-300">
            <tr>
              <th className="px-4 py-3 font-semibold">Framework</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Execution Model</th>
              <th className="px-4 py-3 font-semibold">Ideal Use Case</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {filtered.map((fw) => (
              <tr
                key={fw.id}
                onClick={() => setSelectedId(fw.id)}
                className={`cursor-pointer transition-colors ${
                  fw.id === selected.id ? 'bg-sky-500/10' : 'hover:bg-slate-800/40'
                }`}
              >
                <td className="px-4 py-3 font-medium text-slate-100 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setSelectedId(fw.id)}
                    className="text-left hover:text-sky-300"
                  >
                    {fw.name}
                  </button>
                </td>
                <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{fw.category}</td>
                <td className="px-4 py-3 text-slate-300 max-w-xs">{fw.executionModel}</td>
                <td className="px-4 py-3 text-slate-400 max-w-xs">{fw.idealUseCases[0]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Selected Framework 13-Dimension Deep Dive */}
      {selected && (
        <div id={selected.id} className="rounded-lg border border-slate-800 bg-[#0d1424] p-6 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-display text-xl font-semibold text-slate-100">{selected.name}</h3>
              <p className="text-xs text-slate-400 mt-1">
                {selected.maintainer} · {selected.category} · {selected.versionContext}
              </p>
            </div>
            <a
              href={selected.docsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300"
            >
              <span>Official Docs</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid gap-4 md:grid-cols-2 text-sm">
            <div>
              <h4 className="text-xs font-semibold text-sky-300 mb-1">1. What It Is</h4>
              <p className="text-slate-300 leading-relaxed">{selected.whatItIs}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-sky-300 mb-1">2. Core Philosophy</h4>
              <p className="text-slate-300 leading-relaxed">{selected.corePhilosophy}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-sky-300 mb-1">3. Architecture</h4>
              <p className="text-slate-300 leading-relaxed">{selected.architecture}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-sky-300 mb-1">4. Key Abstractions</h4>
              <p className="text-slate-300 leading-relaxed font-mono text-xs">{selected.abstractions.join(' · ')}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-300 mb-1">5. Execution Model</h4>
              <p className="text-slate-400 text-xs leading-relaxed">{selected.executionModel}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-300 mb-1">6. Tool Integration</h4>
              <p className="text-slate-400 text-xs leading-relaxed">{selected.toolIntegration}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-300 mb-1">7. Memory Support</h4>
              <p className="text-slate-400 text-xs leading-relaxed">{selected.memorySupport}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-300 mb-1">8. Multi-Agent Capabilities</h4>
              <p className="text-slate-400 text-xs leading-relaxed">{selected.multiAgentCapabilities}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-300 mb-1">9. Observability</h4>
              <p className="text-slate-400 text-xs leading-relaxed">{selected.observability}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-300 mb-1">10. Deployment Considerations</h4>
              <p className="text-slate-400 text-xs leading-relaxed">{selected.deploymentConsiderations}</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3 border-t border-slate-800 pt-4 text-xs">
            <div>
              <h4 className="font-semibold text-emerald-300 mb-1.5">11. Advantages</h4>
              <ul className="space-y-1 list-disc pl-4 text-slate-300">
                {selected.advantages.map((a, i) => <li key={i}>{a}</li>)}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-amber-300 mb-1.5">12. Limitations</h4>
              <ul className="space-y-1 list-disc pl-4 text-slate-300">
                {selected.limitations.map((l, i) => <li key={i}>{l}</li>)}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-sky-300 mb-1.5">13. Ideal Use Cases</h4>
              <ul className="space-y-1 list-disc pl-4 text-slate-300">
                {selected.idealUseCases.map((u, i) => <li key={i}>{u}</li>)}
              </ul>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-amber-300/90">{selected.codeNote}</p>
            <MiniCodeBlock code={selected.codeSnippet} language="python" label={`${selected.id}_example.py`} />
          </div>
        </div>
      )}
    </section>
  );
}

/* ==========================================================================
   CHAPTER 22: 7 Real-World Agentic AI Projects Explorer
   ========================================================================== */
export function ProjectsExplorer() {
  const [selectedId, setSelectedId] = useState(PROJECT_TUTORIALS[0].id);
  const project = PROJECT_TUTORIALS.find((p) => p.id === selectedId) ?? PROJECT_TUTORIALS[0];
  const [fileIdx, setFileIdx] = useState(0);
  const activeFile = project.files[fileIdx] ?? project.files[0];
  const diagram = DIAGRAM_BY_ID[project.diagramId];

  return (
    <section aria-label="Real-World Agentic AI Projects" className="my-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {PROJECT_TUTORIALS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setSelectedId(p.id);
              setFileIdx(0);
            }}
            className={`rounded-md border px-3 py-2.5 text-left transition-colors ${
              p.id === project.id
                ? 'border-sky-400 bg-sky-500/15 text-sky-100'
                : 'border-slate-800 bg-[#0d1424] text-slate-400 hover:text-slate-100'
            }`}
          >
            <div className="font-mono text-[11px] text-sky-400">Project 0{p.number} · {p.difficulty}</div>
            <div className="text-xs font-medium mt-0.5 line-clamp-1">{p.title.replace(/^Project \d+:\s*/, '')}</div>
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0d1424] p-6 space-y-6">
        <div className="border-b border-slate-800 pb-4">
          <div className="text-xs text-slate-400">
            Project {project.number} of 7 · {project.difficulty} · {project.techStack.join(' · ')}
          </div>
          <h3 className="font-display text-xl font-semibold text-slate-100 mt-1">{project.title}</h3>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">{project.problemStatement}</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 text-xs leading-relaxed">
          <div>
            <h4 className="font-semibold text-slate-100 mb-2">Functional &amp; Engineering Requirements</h4>
            <ul className="space-y-1.5 list-disc pl-4 text-slate-300">
              {project.requirements.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-100 mb-2">Directory Structure</h4>
            <pre className="overflow-x-auto rounded-md border border-slate-800 bg-[#070b14] p-3 font-mono text-[11px] text-slate-300">
              {project.directoryStructure}
            </pre>
          </div>
        </div>

        {diagram && <InteractiveDiagram diagram={diagram} />}

        {/* Annotated Project Implementation Files */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {project.files.map((f, idx) => (
              <button
                key={f.path}
                type="button"
                onClick={() => setFileIdx(idx)}
                className={`rounded-md px-3 py-1.5 font-mono text-xs transition-colors ${
                  idx === fileIdx
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                    : 'bg-[#080d18] text-slate-400 border border-slate-800 hover:text-slate-100'
                }`}
              >
                {f.path}
              </button>
            ))}
          </div>
          {activeFile && (
            <>
              <p className="text-xs text-slate-400">
                <strong className="text-slate-200">File Purpose:</strong> {activeFile.purpose}
              </p>
              <MiniCodeBlock code={activeFile.code} language={activeFile.language} label={activeFile.path} />
            </>
          )}
        </div>

        {/* Env, Install, Run, Testing */}
        <div className="grid gap-5 md:grid-cols-2 text-xs">
          <div>
            <h4 className="font-semibold text-slate-100 mb-2">Environment Configuration (.env.example)</h4>
            <pre className="overflow-x-auto rounded-md border border-slate-800 bg-[#070b14] p-3 font-mono text-[11px] text-emerald-300">
              {project.envConfig}
            </pre>
          </div>
          <div className="space-y-3">
            <div>
              <h4 className="font-semibold text-slate-100 mb-1">Install &amp; Run Commands</h4>
              <pre className="overflow-x-auto rounded-md border border-slate-800 bg-[#070b14] p-3 font-mono text-[11px] text-sky-300">
                {[...project.installSteps, ...project.runCommands].join('\n')}
              </pre>
            </div>
            <div>
              <h4 className="font-semibold text-slate-100 mb-1">Testing Strategy</h4>
              <p className="text-slate-300 leading-relaxed">{project.testingStrategy}</p>
            </div>
          </div>
        </div>

        {/* Security & Production Upgrades */}
        <div className="grid gap-5 md:grid-cols-2 border-t border-slate-800 pt-4 text-xs leading-relaxed">
          <div>
            <h4 className="font-semibold text-rose-300 mb-1.5">Security Considerations</h4>
            <ul className="space-y-1.5 list-disc pl-4 text-slate-300">
              {project.securityConsiderations.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-emerald-300 mb-1.5">Production Improvements</h4>
            <ul className="space-y-1.5 list-disc pl-4 text-slate-300">
              {project.productionImprovements.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ==========================================================================
   CHAPTER 23: 32 Essential Engineering Concepts Explorer
   ========================================================================== */
export function ConceptsExplorer() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const categories = ['All', 'APIs & Schemas', 'Concurrency & Runtime', 'Data & Storage', 'Auth & Security', 'Distributed Systems & Ops'];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ESSENTIAL_CONCEPTS.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (!q) return true;
      return `${c.name} ${c.summary} ${c.whyAgentRelevant} ${c.concretePattern}`.toLowerCase().includes(q);
    });
  }, [query, category]);

  return (
    <section aria-label="32 Essential Engineering Concepts" className="my-8 space-y-5">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" aria-hidden="true" />
          <label htmlFor="concepts-filter" className="sr-only">Filter essential concepts</label>
          <input
            id="concepts-filter"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter 32 concepts (e.g., Pydantic, Asyncio, OAuth, Circuit Breakers)..."
            className="w-full rounded-md border border-slate-700 bg-[#0d1424] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
          />
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-400 self-center shrink-0">
          Showing {filtered.length} / {ESSENTIAL_CONCEPTS.length}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              category === cat
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                : 'bg-[#0d1424] text-slate-400 border border-slate-800 hover:text-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((c) => (
          <article key={c.id} id={c.id} className="rounded-lg border border-slate-800 bg-[#0d1424] p-5 space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-slate-100">{c.name}</h3>
              <span className="text-[11px] text-slate-400 shrink-0">{c.category}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{c.summary}</p>
            <div className="border-t border-slate-800/80 pt-2.5 space-y-1.5 text-xs">
              <p className="text-slate-300">
                <span className="font-semibold text-sky-300">Agent Relevance: </span>
                {c.whyAgentRelevant}
              </p>
              <p className="text-slate-300">
                <span className="font-semibold text-emerald-300">Production Pattern: </span>
                {c.concretePattern}
              </p>
              <p className="text-slate-400">
                <span className="font-semibold text-amber-300">Pitfall: </span>
                {c.pitfall}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ==========================================================================
   CHAPTER 24: 105+ Searchable Glossary Explorer
   ========================================================================== */
export function GlossaryExplorer() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = [
    'All',
    'Foundations',
    'Architecture',
    'Tools & Protocols',
    'Memory & RAG',
    'Multi-Agent',
    'Security',
    'Evaluation & Ops',
    'Systems Engineering',
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((g) => {
      if (category !== 'All' && g.category !== category) return false;
      if (!q) return true;
      return `${g.term} ${g.definition} ${g.technicalExplanation} ${g.practicalExample} ${g.related.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [query, category]);

  return (
    <section aria-label="Searchable Agentic AI Glossary" className="my-8 space-y-5">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" aria-hidden="true" />
          <label htmlFor="glossary-search" className="sr-only">Search glossary terms</label>
          <input
            id="glossary-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 105+ terms (e.g., Prompt Injection, RRF, MCP, Idempotency, KV Cache)..."
            className="w-full rounded-md border border-slate-700 bg-[#0d1424] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
          />
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-400 self-center shrink-0" data-testid="glossary-count">
          {filtered.length} / {GLOSSARY_ENTRIES.length} terms
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              category === cat
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                : 'bg-[#0d1424] text-slate-400 border border-slate-800 hover:text-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-slate-800 bg-[#0d1424] p-8 text-center text-sm text-slate-400">
          No glossary entries match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-[#0d1424]">
          {filtered.map((entry) => (
            <article key={entry.id} id={entry.id} className="p-5 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-slate-100">{entry.term}</h3>
                <span className="text-xs text-slate-400">{entry.category}</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed"><RichText text={entry.definition} /></p>
              <p className="text-xs text-slate-400 leading-relaxed"><RichText text={entry.technicalExplanation} /></p>
              <p className="text-xs text-slate-300">
                <span className="font-semibold text-sky-400">Example: </span>
                <RichText text={entry.practicalExample} />
              </p>
              {entry.related.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500">
                  <span>Related:</span>
                  {entry.related.map((rel) => (
                    <button
                      key={rel}
                      type="button"
                      onClick={() => {
                        setCategory('All');
                        setQuery(rel);
                      }}
                      className="text-sky-400 hover:text-sky-300 underline underline-offset-2"
                    >
                      {rel}
                    </button>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

/* ==========================================================================
   CHAPTER 25: Architecture Cheat Sheets Atlas (All 14 Diagrams)
   ========================================================================== */
export function CheatSheetsExplorer() {
  const [category, setCategory] = useState('All');
  const categories = ['All', ...Array.from(new Set(ARCHITECTURE_DIAGRAMS.map((d) => d.category)))];
  const filtered =
    category === 'All'
      ? ARCHITECTURE_DIAGRAMS
      : ARCHITECTURE_DIAGRAMS.filter((d) => d.category === category);

  return (
    <section aria-label="Architecture Cheat Sheets" className="my-8 space-y-6">
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              category === cat
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                : 'bg-[#0d1424] text-slate-400 border border-slate-800 hover:text-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.map((diagram) => (
        <InteractiveDiagram key={diagram.id} diagram={diagram} />
      ))}
    </section>
  );
}

/* ==========================================================================
   CHAPTER 26: 52+ Interview Questions & System Design Model Answer
   ========================================================================== */
export function InterviewPrepExplorer() {
  const [track, setTrack] = useState<string>('All');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({ 'iq-1': true });

  const tracks = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Security', 'Production', 'Scenario'];
  const filtered =
    track === 'All'
      ? INTERVIEW_QUESTIONS
      : INTERVIEW_QUESTIONS.filter((q) => q.difficulty === track);

  const toggle = (id: string) => setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <section aria-label="Technical Interview Preparation" className="my-8 space-y-8">
      {/* System Design Model Answer */}
      <div className="rounded-lg border border-sky-500/30 bg-[#0d1424] p-6 space-y-4">
        <div className="text-xs font-medium text-sky-400">Flagship System Design Question</div>
        <h3 className="font-display text-lg font-semibold text-slate-100">
          &ldquo;{SYSTEM_DESIGN_MODEL_ANSWER.prompt}&rdquo;
        </h3>
        <div className="space-y-4 pt-2">
          {SYSTEM_DESIGN_MODEL_ANSWER.layers.map((layer) => (
            <div key={layer.phase} className="border-t border-slate-800/80 pt-3">
              <h4 className="text-sm font-semibold text-slate-100 mb-1.5">{layer.phase}</h4>
              <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                {layer.points.map((pt, i) => (
                  <li key={i}><RichText text={pt} /></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Filterable 52+ Q&A Bank */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {tracks.map((tr) => (
              <button
                key={tr}
                type="button"
                onClick={() => setTrack(tr)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  track === tr
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                    : 'bg-[#0d1424] text-slate-400 border border-slate-800 hover:text-slate-100'
                }`}
              >
                {tr}
              </button>
            ))}
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-400">
            {filtered.length} questions
          </span>
        </div>

        <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-[#0d1424]">
          {filtered.map((q) => {
            const isOpen = Boolean(openIds[q.id]);
            return (
              <div key={q.id} id={q.id}>
                <button
                  type="button"
                  onClick={() => toggle(q.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs tabular-nums text-sky-400 mt-0.5 shrink-0 w-7">
                      Q{String(q.number).padStart(2, '0')}
                    </span>
                    <div>
                      <div className="text-sm font-medium text-slate-100 leading-snug">{q.question}</div>
                      <div className="text-[11px] text-slate-500 mt-1">{q.difficulty}</div>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronDown className="h-4 w-4 text-slate-400 shrink-0 mt-1" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-slate-400 shrink-0 mt-1" aria-hidden="true" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pl-15 text-sm text-slate-300 space-y-2.5 leading-relaxed">
                    <p><RichText text={q.answer} /></p>
                    <p className="text-xs text-slate-400">
                      <span className="font-semibold text-emerald-300">Key Interview Signals: </span>
                      {q.keySignals.join(' · ')}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ==========================================================================
   CHAPTER 27: 10-Stage Interactive Learning Roadmap
   ========================================================================== */
export function RoadmapExplorer({
  completedStages,
  onToggleStage,
}: {
  completedStages: number[];
  onToggleStage: (stage: number) => void;
}) {
  return (
    <section aria-label="10-Stage Agentic AI Learning Roadmap" className="my-8 space-y-4">
      <div className="flex items-baseline justify-between border-b border-slate-800 pb-3 text-xs text-slate-400">
        <span>Check off stages as you complete each milestone build (saved in browser localStorage).</span>
        <span className="font-mono tabular-nums text-sky-300">
          {completedStages.length} / {LEARNING_ROADMAP.length} stages completed
        </span>
      </div>

      <div className="space-y-4">
        {LEARNING_ROADMAP.map((st) => {
          const done = completedStages.includes(st.stage);
          return (
            <article
              key={st.stage}
              className={`rounded-lg border p-5 transition-colors ${
                done
                  ? 'border-emerald-500/40 bg-emerald-950/15'
                  : 'border-slate-800 bg-[#0d1424]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <div className="text-xs text-slate-400">
                    Stage {st.stage} of 10 · {st.durationEstimate}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-100 mt-0.5">{st.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleStage(st.stage)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    done
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-sky-400 hover:text-white'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{done ? 'Stage Completed' : 'Mark Stage Complete'}</span>
                </button>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                <strong className="text-slate-100">Why learn it: </strong>
                {st.whyToLearn}
              </p>

              <div className="grid gap-4 md:grid-cols-2 text-xs leading-relaxed">
                <div>
                  <h4 className="font-semibold text-sky-300 mb-1.5">What to Learn</h4>
                  <ul className="space-y-1 list-disc pl-4 text-slate-300">
                    {st.whatToLearn.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold text-emerald-300 mb-1">What to Build</h4>
                    <p className="text-slate-300">{st.whatToBuild}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-200 mb-1">Core Skills</h4>
                    <p className="text-slate-400">{st.skillsToAcquire.join(' · ')}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-800/80 pt-3 text-xs">
                <h4 className="font-semibold text-amber-300 mb-1">Readiness Gate for Stage {Math.min(10, st.stage + 1)}</h4>
                <ul className="space-y-1 list-disc pl-4 text-slate-300">
                  {st.readinessCriteria.map((rc, i) => <li key={i}>{rc}</li>)}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
