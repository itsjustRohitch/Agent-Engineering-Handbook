export interface LearningProgressState {
  completedChapters: string[];
  completedRoadmapStages: number[];
  quizScores: Record<string, { correct: number; total: number }>;
}

export const DEFAULT_PROGRESS: LearningProgressState = {
  completedChapters: [],
  completedRoadmapStages: [],
  quizScores: {},
};

export const PROGRESS_STORAGE_KEY = 'agentic-engineering-handbook-progress-v1';

export function toggleChapterCompletion(
  state: LearningProgressState,
  chapterId: string
): LearningProgressState {
  const exists = state.completedChapters.includes(chapterId);
  const completedChapters = exists
    ? state.completedChapters.filter((id) => id !== chapterId)
    : [...state.completedChapters, chapterId];
  return { ...state, completedChapters };
}

export function toggleRoadmapStage(
  state: LearningProgressState,
  stage: number
): LearningProgressState {
  const exists = state.completedRoadmapStages.includes(stage);
  const completedRoadmapStages = exists
    ? state.completedRoadmapStages.filter((s) => s !== stage)
    : [...state.completedRoadmapStages, stage].sort((a, b) => a - b);
  return { ...state, completedRoadmapStages };
}

export function calculateCompletionPercent(completedCount: number, totalCount: number): number {
  if (totalCount <= 0) return 0;
  const clamped = Math.max(0, Math.min(completedCount, totalCount));
  return Math.round((clamped / totalCount) * 100);
}

export interface AgentCostInputs {
  dailyRuns: number;
  turnsPerRun: number;
  systemAndToolsTokens: number;
  avgDynamicInputTokensPerTurn: number;
  avgOutputTokensPerTurn: number;
  inputCostPerMillion: number;
  outputCostPerMillion: number;
  cacheHitRatio: number; // 0 to 0.95
  cacheDiscountFactor: number; // e.g. 0.1 means cached tokens cost 10% of base input
  /** Optional cache-write multiplier on Turn 1 cold prefix write (e.g., 1.25 for Anthropic 5-min cache) */
  cacheWriteMultiplier?: number;
  /** Optional rolling context compaction capping history to a 2-turn working window */
  compactHistory?: boolean;
  /** Optional fraction of turns (0..1) routed to a cheaper fast model tier */
  fastTierShare?: number;
  fastInputCostPerMillion?: number;
  fastOutputCostPerMillion?: number;
}

export interface AgentCostEstimate {
  inputTokensPerRun: number;
  cachedTokensPerRun: number;
  uncachedInputTokensPerRun: number;
  outputTokensPerRun: number;
  costPerRunUsd: number;
  monthlyCostUsd: number;
  monthlyCostWithoutCacheUsd: number;
  monthlyCacheSavingsUsd: number;
  uncompactedInputTokensPerRun: number;
  effectiveInputRatePerMillion: number;
  effectiveOutputRatePerMillion: number;
}

/**
 * Models multi-turn agent token accumulation:
 * In each turn t (1..N), the model re-reads the system prompt, tool definitions,
 * and accumulated conversation/observation history from previous turns.
 * Optionally models rolling history compaction, Turn-1 cache-write pricing,
 * and fast/frontier model tier routing.
 */
export function estimateAgentRunCost(inputs: AgentCostInputs): AgentCostEstimate {
  const turns = Math.max(1, Math.floor(inputs.turnsPerRun));
  const dailyRuns = Math.max(1, Math.floor(inputs.dailyRuns));
  const cacheHit = Math.max(0, Math.min(0.95, inputs.cacheHitRatio));
  const cacheWriteMultiplier = inputs.cacheWriteMultiplier ?? 1.0;
  const compactHistory = Boolean(inputs.compactHistory);
  const fastShare = Math.max(0, Math.min(1, inputs.fastTierShare ?? 0));

  const fastIn = inputs.fastInputCostPerMillion ?? 0.25;
  const fastOut = inputs.fastOutputCostPerMillion ?? 1.0;
  const effectiveInputRate =
    inputs.inputCostPerMillion * (1 - fastShare) + fastIn * fastShare;
  const effectiveOutputRate =
    inputs.outputCostPerMillion * (1 - fastShare) + fastOut * fastShare;

  const turnDelta = inputs.avgDynamicInputTokensPerTurn + inputs.avgOutputTokensPerTurn;
  const maxCompactedHistory = turnDelta * 2 + 400; // 2 recent turns + compact state summary

  let totalInputTokens = 0;
  let uncompactedInputTokens = 0;
  let totalCachedTokens = 0;
  let totalCacheWriteTokens = 0;
  let totalOutputTokens = 0;
  let runningHistoryTokens = 0;
  let rawHistoryTokens = 0;

  for (let t = 0; t < turns; t++) {
    const turnInput =
      inputs.systemAndToolsTokens + runningHistoryTokens + inputs.avgDynamicInputTokensPerTurn;
    const rawTurnInput =
      inputs.systemAndToolsTokens + rawHistoryTokens + inputs.avgDynamicInputTokensPerTurn;

    const cacheablePrefix =
      t === 0 ? inputs.systemAndToolsTokens : inputs.systemAndToolsTokens + runningHistoryTokens;
    const cachedThisTurn = Math.round(cacheablePrefix * cacheHit);

    // Turn 1 cold prefix incurs cache-write premium if caching is active and multiplier > 1
    if (t === 0 && cacheHit > 0 && cacheWriteMultiplier > 1) {
      totalCacheWriteTokens += Math.max(0, inputs.systemAndToolsTokens - cachedThisTurn);
    }

    totalInputTokens += turnInput;
    uncompactedInputTokens += rawTurnInput;
    totalCachedTokens += cachedThisTurn;
    totalOutputTokens += inputs.avgOutputTokensPerTurn;

    rawHistoryTokens += turnDelta;
    runningHistoryTokens = compactHistory
      ? Math.min(runningHistoryTokens + turnDelta, maxCompactedHistory)
      : rawHistoryTokens;
  }

  const uncachedInput = Math.max(0, totalInputTokens - totalCachedTokens);
  const normalUncached = Math.max(0, uncachedInput - totalCacheWriteTokens);

  const inputCostWithCache =
    (normalUncached / 1_000_000) * effectiveInputRate +
    (totalCacheWriteTokens / 1_000_000) * effectiveInputRate * cacheWriteMultiplier +
    (totalCachedTokens / 1_000_000) * effectiveInputRate * inputs.cacheDiscountFactor;

  const inputCostWithoutCache = (totalInputTokens / 1_000_000) * effectiveInputRate;
  const outputCost = (totalOutputTokens / 1_000_000) * effectiveOutputRate;

  const costPerRunUsd = inputCostWithCache + outputCost;
  const costWithoutCachePerRun = inputCostWithoutCache + outputCost;
  const monthlyRuns = dailyRuns * 30;

  return {
    inputTokensPerRun: totalInputTokens,
    cachedTokensPerRun: totalCachedTokens,
    uncachedInputTokensPerRun: uncachedInput,
    outputTokensPerRun: totalOutputTokens,
    costPerRunUsd,
    monthlyCostUsd: costPerRunUsd * monthlyRuns,
    monthlyCostWithoutCacheUsd: costWithoutCachePerRun * monthlyRuns,
    monthlyCacheSavingsUsd: Math.max(0, (costWithoutCachePerRun - costPerRunUsd) * monthlyRuns),
    uncompactedInputTokensPerRun: uncompactedInputTokens,
    effectiveInputRatePerMillion: effectiveInputRate,
    effectiveOutputRatePerMillion: effectiveOutputRate,
  };
}
