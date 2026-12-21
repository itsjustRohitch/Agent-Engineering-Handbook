import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import type { CodeExample } from '../types/curriculum';
import { tokenClassName, tokenizeCodeLine } from '../utils/syntaxHighlight';

interface CodePlaygroundProps {
  example: CodeExample;
}

type TabId = 'code' | 'io' | 'walkthrough' | 'security';

export function CodePlayground({ example }: CodePlaygroundProps) {
  const [activeTab, setActiveTab] = useState<TabId>('code');
  const [copied, setCopied] = useState(false);

  const lines = example.code.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(example.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      id={`code-${example.id}`}
      className="my-6 rounded-lg border border-slate-800 bg-[#0d1424] overflow-hidden"
    >
      {/* Header */}
      <div className="border-b border-slate-800 px-5 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-display text-sm font-semibold text-slate-100">{example.title}</h4>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono uppercase text-sky-400">{example.language}</span>
              {example.filename && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-300">{example.filename}</span>
                </>
              )}
              {example.installCmd && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-400">{example.installCmd}</span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy code for ${example.title}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-200 hover:border-sky-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <span>Copy Code</span>
              </>
            )}
          </button>
        </div>

        <p className="mt-2 text-xs text-slate-400 leading-relaxed">{example.summary}</p>
        {example.versionNote && (
          <p className="mt-1 text-xs text-amber-300/90">Version note: {example.versionNote}</p>
        )}
      </div>

      {/* Tab Navigation */}
      <div
        role="tablist"
        aria-label="Code example views"
        className="flex items-center gap-1 overflow-x-auto border-b border-slate-800 bg-[#0a101e] px-4 py-1.5"
      >
        {(
          [
            { id: 'code', label: 'Code' },
            { id: 'io', label: 'Expected Input & Output' },
            { id: 'walkthrough', label: 'Design & Line Notes' },
            { id: 'security', label: 'Failures & Security' },
          ] as { id: TabId; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-slate-800 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'code' && (
        <div className="overflow-x-auto bg-[#070b14] p-4">
          <pre className="font-mono text-[13px] leading-6">
            <code>
              {lines.map((line, idx) => (
                <div key={idx} className="table-row">
                  <span className="table-cell select-none pr-4 text-right text-slate-600 tabular-nums text-xs w-8">
                    {idx + 1}
                  </span>
                  <span className="table-cell whitespace-pre">
                    {tokenizeCodeLine(line, example.language).map((tok, tIdx) => (
                      <span key={tIdx} className={tokenClassName(tok.kind)}>
                        {tok.text}
                      </span>
                    ))}
                  </span>
                </div>
              ))}
            </code>
          </pre>
        </div>
      )}

      {activeTab === 'io' && (
        <div className="space-y-4 p-5 text-sm">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-1.5">
              <Terminal className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              <span>Expected Input</span>
            </div>
            <pre className="overflow-x-auto rounded-md border border-slate-800 bg-[#070b14] p-3 font-mono text-xs text-slate-200 whitespace-pre-wrap">
              {example.expectedInput}
            </pre>
          </div>
          <div>
            <div className="text-xs font-semibold text-emerald-300 mb-1.5">Expected Output</div>
            <pre className="overflow-x-auto rounded-md border border-slate-800 bg-[#070b14] p-3 font-mono text-xs text-emerald-200 whitespace-pre-wrap">
              {example.expectedOutput}
            </pre>
          </div>
        </div>
      )}

      {activeTab === 'walkthrough' && (
        <div className="space-y-4 p-5 text-sm">
          <div>
            <div className="text-xs font-semibold text-slate-200 mb-1">Why It Is Designed This Way</div>
            <p className="text-slate-300 leading-relaxed">{example.whyDesigned}</p>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-200 mb-2">Important Lines Explained</div>
            <ul className="space-y-2">
              {example.lineNotes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-3 text-xs leading-relaxed">
                  <span className="font-mono text-sky-400 shrink-0 w-16 tabular-nums">
                    L{note.lines}
                  </span>
                  <span className="text-slate-300">{note.explanation}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="grid gap-5 p-5 md:grid-cols-2 text-xs leading-relaxed">
          <div>
            <div className="font-semibold text-amber-300 mb-2">Possible Failure Modes</div>
            <ul className="space-y-2 list-disc pl-4 text-slate-300">
              {example.failureModes.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="font-semibold text-rose-300 mb-2">Security Considerations</div>
            <ul className="space-y-2 list-disc pl-4 text-slate-300">
              {example.securityNotes.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
