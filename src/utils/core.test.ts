import test from 'node:test';
import assert from 'node:assert/strict';
import { ESSENTIAL_CONCEPTS } from '../data/conceptsData';
import { ALL_CHAPTERS, CHAPTER_BY_ID, CHAPTER_BY_NUMBER, PARTS } from '../data/curriculum';
import { ARCHITECTURE_DIAGRAMS, DIAGRAM_BY_ID } from '../data/diagrams';
import { AGENT_FRAMEWORKS } from '../data/frameworksData';
import { GLOSSARY_ENTRIES } from '../data/glossaryData';
import { INTERVIEW_QUESTIONS, SYSTEM_DESIGN_MODEL_ANSWER } from '../data/interviewData';
import { PROJECT_TUTORIALS } from '../data/projectsData';
import { LEARNING_ROADMAP } from '../data/roadmapData';
import {
  calculateCompletionPercent,
  DEFAULT_PROGRESS,
  estimateAgentRunCost,
  toggleChapterCompletion,
  toggleRoadmapStage,
} from './progress';
import { searchHandbook, type SearchCorpus } from './search';
import { parseInlineRichText } from './richText';
import { tokenizeCodeLine } from './syntaxHighlight';
import { evaluateToolRequest, redactSensitiveText } from './securityRules';

const CORPUS: SearchCorpus = {
  chapters: ALL_CHAPTERS,
  glossary: GLOSSARY_ENTRIES,
  frameworks: AGENT_FRAMEWORKS,
  interviews: INTERVIEW_QUESTIONS,
  concepts: ESSENTIAL_CONCEPTS,
  diagrams: ARCHITECTURE_DIAGRAMS,
};

test('curriculum contains all 14 parts and 27 contiguous chapters with valid diagram references', () => {
  assert.equal(PARTS.length, 14);
  assert.equal(ALL_CHAPTERS.length, 27);

  for (let n = 1; n <= 27; n++) {
    const ch = CHAPTER_BY_NUMBER[n];
    assert.ok(ch, `Chapter ${n} should exist`);
    assert.equal(ch.id, `ch-${n}`);
    assert.equal(CHAPTER_BY_ID[ch.id]?.number, n);
    for (const diagId of ch.diagramIds) {
      assert.ok(DIAGRAM_BY_ID[diagId], `Diagram ${diagId} referenced by ${ch.id} should exist`);
    }
  }
});

test('all encyclopedic reference datasets meet required completeness thresholds', () => {
  assert.ok(ARCHITECTURE_DIAGRAMS.length >= 12, 'At least 12 architecture diagrams required');
  assert.equal(AGENT_FRAMEWORKS.length, 9, 'All 9 major agent frameworks required');
  assert.equal(PROJECT_TUTORIALS.length, 7, 'All 7 real-world project blueprints required');
  assert.equal(ESSENTIAL_CONCEPTS.length, 32, 'All 32 essential engineering concepts required');
  assert.ok(GLOSSARY_ENTRIES.length >= 100, 'At least 100 glossary entries required');
  assert.ok(INTERVIEW_QUESTIONS.length >= 50, 'At least 50 interview Q&As required');
  assert.ok(SYSTEM_DESIGN_MODEL_ANSWER.layers.length >= 4);
  assert.equal(LEARNING_ROADMAP.length, 10, 'All 10 learning roadmap stages required');
});

test('progress helpers toggle chapters, roadmap stages, and compute clamped percentages', () => {
  let state = toggleChapterCompletion(DEFAULT_PROGRESS, 'ch-17');
  assert.deepEqual(state.completedChapters, ['ch-17']);
  assert.equal(calculateCompletionPercent(state.completedChapters.length, 27), 4);

  state = toggleChapterCompletion(state, 'ch-17');
  assert.deepEqual(state.completedChapters, []);
  assert.equal(calculateCompletionPercent(0, 27), 0);
  assert.equal(calculateCompletionPercent(30, 27), 100);
  assert.equal(calculateCompletionPercent(5, 0), 0);

  let roadmapState = toggleRoadmapStage(DEFAULT_PROGRESS, 3);
  roadmapState = toggleRoadmapStage(roadmapState, 1);
  assert.deepEqual(roadmapState.completedRoadmapStages, [1, 3]);
  roadmapState = toggleRoadmapStage(roadmapState, 1);
  assert.deepEqual(roadmapState.completedRoadmapStages, [3]);
});

test('estimateAgentRunCost models multi-turn prefix growth, compaction, routing mix, and caching', () => {
  const noCache = estimateAgentRunCost({
    dailyRuns: 1000,
    turnsPerRun: 6,
    systemAndToolsTokens: 2000,
    avgDynamicInputTokensPerTurn: 600,
    avgOutputTokensPerTurn: 200,
    inputCostPerMillion: 3.0,
    outputCostPerMillion: 15.0,
    cacheHitRatio: 0,
    cacheDiscountFactor: 0.1,
  });

  const withCache = estimateAgentRunCost({
    dailyRuns: 1000,
    turnsPerRun: 6,
    systemAndToolsTokens: 2000,
    avgDynamicInputTokensPerTurn: 600,
    avgOutputTokensPerTurn: 200,
    inputCostPerMillion: 3.0,
    outputCostPerMillion: 15.0,
    cacheHitRatio: 0.8,
    cacheDiscountFactor: 0.1,
  });

  const compactedRouted = estimateAgentRunCost({
    dailyRuns: 1000,
    turnsPerRun: 12,
    systemAndToolsTokens: 2000,
    avgDynamicInputTokensPerTurn: 600,
    avgOutputTokensPerTurn: 200,
    inputCostPerMillion: 3.0,
    outputCostPerMillion: 15.0,
    cacheHitRatio: 0.8,
    cacheDiscountFactor: 0.1,
    cacheWriteMultiplier: 1.25,
    compactHistory: true,
    fastTierShare: 0.7,
  });

  // Turn history grows by 800 tokens/turn across 6 turns => 2000*6 + 600*6 + 800*(0+1+2+3+4+5) = 27600
  assert.equal(noCache.inputTokensPerRun, 27600);
  assert.equal(noCache.outputTokensPerRun, 1200);
  assert.equal(noCache.monthlyCacheSavingsUsd, 0);
  assert.ok(withCache.monthlyCostUsd < noCache.monthlyCostUsd);
  assert.ok(withCache.monthlyCacheSavingsUsd > 0);
  assert.ok(compactedRouted.inputTokensPerRun < compactedRouted.uncompactedInputTokensPerRun);
  assert.ok(compactedRouted.effectiveInputRatePerMillion < 3.0);
});

test('evaluateToolRequest enforces allowlists, extra=forbid, SSRF, path jails, HITL expiry/replay, and DLP', () => {
  // Valid read-only lookup
  const okLookup = evaluateToolRequest({
    role: 'support_readonly',
    toolName: 'lookup_order',
    rawArgsJson: '{"order_id": "ORD-4021"}',
  });
  assert.equal(okLookup.allowed, true);

  // Extra field tenant spoofing blocked
  const extraSpoof = evaluateToolRequest({
    role: 'support_readonly',
    toolName: 'lookup_order',
    rawArgsJson: '{"order_id": "ORD-4021", "tenant_id": "other"}',
  });
  assert.equal(extraSpoof.allowed, false);
  assert.equal(extraSpoof.rule, 'unexpected_argument_fields');

  // SSRF cloud metadata blocked
  const ssrf = evaluateToolRequest({
    role: 'ops_researcher',
    toolName: 'fetch_public_doc',
    rawArgsJson: '{"url": "https://169.254.169.254/latest/meta-data/"}',
  });
  assert.equal(ssrf.allowed, false);
  assert.equal(ssrf.rule, 'ssrf_private_network_blocked');

  // Path traversal escape blocked
  const traversal = evaluateToolRequest({
    role: 'support_readonly',
    toolName: 'read_workspace_file',
    rawArgsJson: '{"relative_path": "../../../etc/passwd"}',
  });
  assert.equal(traversal.allowed, false);
  assert.equal(traversal.rule, 'path_traversal_escape');

  // HITL replay nonce blocked
  const replay = evaluateToolRequest({
    role: 'support_billing',
    toolName: 'issue_refund',
    rawArgsJson: '{"order_id": "ORD-4021", "amount_usd": 120, "reason": "Damaged"}',
    nowUnix: 1000,
    approvalTicketExpUnix: 1300,
    ticketNonce: 'jti-used-1',
    usedNonces: ['jti-used-1'],
  });
  assert.equal(replay.allowed, false);
  assert.equal(replay.rule, 'hitl_ticket_replay_detected');

  // DLP secret redaction catches AWS keys and SSNs
  const dlp = redactSensitiveText('Key AKIAIOSFODNN7EXAMPLE and SSN 123-45-6789');
  assert.ok(!dlp.redacted.includes('AKIAIOSFODNN7EXAMPLE'));
  assert.ok(!dlp.redacted.includes('123-45-6789'));
  assert.ok(dlp.findings.includes('aws_access_key'));
  assert.ok(dlp.findings.includes('ssn'));
});

test('searchHandbook finds and ranks chapters, glossary terms, frameworks, and security entries', () => {
  assert.deepEqual(searchHandbook('   ', CORPUS), []);

  const mcpResults = searchHandbook('MCP', CORPUS);
  assert.ok(mcpResults.length > 0);
  assert.ok(mcpResults.some((r) => r.chapterId === 'ch-13'));

  const injectionSecurity = searchHandbook('Prompt Injection', CORPUS, 'glossary');
  assert.ok(injectionSecurity.length > 0);
  assert.ok(injectionSecurity.every((r) => r.type === 'glossary'));

  const fwResults = searchHandbook('LangGraph', CORPUS, 'framework');
  assert.equal(fwResults[0]?.title, 'LangGraph');
});

test('tokenizeCodeLine classifies Python, JSON, YAML, and Dockerfile tokens accurately', () => {
  const pyTokens = tokenizeCodeLine('async def run_agent(x: int = 5): # loop', 'python');
  assert.equal(pyTokens[0]?.kind, 'keyword');
  assert.equal(pyTokens[0]?.text, 'async');
  assert.ok(pyTokens.some((t) => t.kind === 'builtin' && t.text === 'int'));
  assert.ok(pyTokens.some((t) => t.kind === 'number' && t.text === '5'));
  assert.ok(pyTokens.some((t) => t.kind === 'comment' && t.text === '# loop'));

  const jsonTokens = tokenizeCodeLine('  "tool_name": "search_docs"', 'json');
  assert.ok(jsonTokens.some((t) => t.kind === 'key' && t.text === '"tool_name"'));
  assert.ok(jsonTokens.some((t) => t.kind === 'string' && t.text === '"search_docs"'));

  const yamlTokens = tokenizeCodeLine('readOnlyRootFilesystem: true', 'yaml');
  assert.ok(yamlTokens.some((t) => t.kind === 'key' && t.text === 'readOnlyRootFilesystem'));
  assert.ok(yamlTokens.some((t) => t.kind === 'keyword' && t.text === 'true'));

  const dockerTokens = tokenizeCodeLine('FROM python:3.11-slim', 'dockerfile');
  assert.equal(dockerTokens[0]?.kind, 'keyword');
  assert.equal(dockerTokens[0]?.text, 'FROM');
});

test('parseInlineRichText parses bold and inline code cleanly without leaking syntax tokens', () => {
  const segs = parseInlineRichText('Enforce **least privilege** with `extra="forbid"` always.');
  assert.deepEqual(segs, [
    { kind: 'text', value: 'Enforce ' },
    { kind: 'bold', value: 'least privilege' },
    { kind: 'text', value: ' with ' },
    { kind: 'code', value: 'extra="forbid"' },
    { kind: 'text', value: ' always.' },
  ]);
  assert.deepEqual(parseInlineRichText(''), []);
});
