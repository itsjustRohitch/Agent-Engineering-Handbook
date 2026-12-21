export type ChapterSpecialView =
  | 'standard'
  | 'frameworks'
  | 'projects'
  | 'concepts'
  | 'glossary'
  | 'cheatsheets'
  | 'interviews'
  | 'roadmap';

export type InteractiveLabType =
  | 'none'
  | 'agent-loop-sim'
  | 'token-cost-estimator'
  | 'security-policy-sandbox';

export interface CodeExample {
  id: string;
  title: string;
  language: 'python' | 'json' | 'yaml' | 'dockerfile' | 'bash' | 'sql';
  filename?: string;
  versionNote?: string;
  summary: string;
  whyDesigned: string;
  installCmd?: string;
  code: string;
  expectedInput: string;
  expectedOutput: string;
  lineNotes: { lines: string; explanation: string }[];
  failureModes: string[];
  securityNotes: string[];
}

export interface ComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface ChapterSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: { label: string; detail: string }[];
  table?: ComparisonTable;
  callout?: {
    kind: 'architecture' | 'security' | 'warning' | 'tradeoff';
    title: string;
    body: string;
  };
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'true-false' | 'scenario';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SourceLink {
  label: string;
  url: string;
}

export interface ChapterData {
  id: string;
  number: number;
  partId: string;
  partLabel: string;
  title: string;
  subtitle: string;
  readingTimeMin: number;
  difficulty: 'Foundational' | 'Intermediate' | 'Advanced' | 'Principal';
  specialView?: ChapterSpecialView;
  lab?: InteractiveLabType;
  diagramIds: string[];
  learningObjectives: string[];
  whyItExists: string;
  howItWorksInternally: string;
  sections: ChapterSection[];
  practicalExample: {
    title: string;
    scenario: string;
    walkthrough: string[];
  };
  codeExamples: CodeExample[];
  engineeringConsiderations: string[];
  commonMistakes: { mistake: string; consequence: string; fix: string }[];
  securityImplications: string[];
  performanceConsiderations: string[];
  realWorldUseCases: { domain: string; application: string; boundaryNote: string }[];
  bestPractices: string[];
  keyTakeaways: string[];
  quiz: QuizQuestion[];
  sources: SourceLink[];
}

export interface PartGroup {
  id: string;
  roman: string;
  title: string;
  chapterNumbers: number[];
}

export interface DiagramNode {
  id: string;
  label: string;
  shortRole: string;
  layer: 'probabilistic' | 'deterministic' | 'tool' | 'data' | 'security' | 'user';
  x: number;
  y: number;
  width?: number;
  height?: number;
  explanation: string;
  responsibilities: string[];
  failureControls: string[];
  interfaces: string;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

export interface ArchitectureDiagram {
  id: string;
  title: string;
  category: string;
  summary: string;
  viewBoxWidth: number;
  viewBoxHeight: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export interface FrameworkProfile {
  id: string;
  name: string;
  maintainer: string;
  versionContext: string;
  category: 'Graph Orchestration' | 'General Toolkit' | 'Multi-Agent Roleplay' | 'Enterprise SDK' | 'Data & RAG Agents';
  whatItIs: string;
  corePhilosophy: string;
  architecture: string;
  abstractions: string[];
  executionModel: string;
  toolIntegration: string;
  memorySupport: string;
  multiAgentCapabilities: string;
  observability: string;
  deploymentConsiderations: string;
  advantages: string[];
  limitations: string[];
  idealUseCases: string[];
  codeSnippet: string;
  codeNote: string;
  docsUrl: string;
}

export interface ProjectTutorial {
  id: string;
  number: number;
  title: string;
  difficulty: 'Intermediate' | 'Advanced' | 'Enterprise';
  problemStatement: string;
  requirements: string[];
  diagramId: string;
  techStack: string[];
  directoryStructure: string;
  files: { path: string; purpose: string; code: string; language: 'python' | 'yaml' | 'dockerfile' | 'bash' | 'json' }[];
  envConfig: string;
  installSteps: string[];
  runCommands: string[];
  testingStrategy: string;
  securityConsiderations: string[];
  productionImprovements: string[];
}

export interface EssentialConcept {
  id: string;
  name: string;
  category: 'APIs & Schemas' | 'Concurrency & Runtime' | 'Data & Storage' | 'Auth & Security' | 'Distributed Systems & Ops';
  summary: string;
  whyAgentRelevant: string;
  concretePattern: string;
  pitfall: string;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  category:
    | 'Foundations'
    | 'Architecture'
    | 'Tools & Protocols'
    | 'Memory & RAG'
    | 'Multi-Agent'
    | 'Security'
    | 'Evaluation & Ops'
    | 'Systems Engineering';
  definition: string;
  technicalExplanation: string;
  practicalExample: string;
  related: string[];
}

export interface InterviewQuestion {
  id: string;
  number: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Security' | 'Production' | 'Scenario';
  question: string;
  answer: string;
  keySignals: string[];
}

export interface RoadmapStage {
  stage: number;
  title: string;
  durationEstimate: string;
  whatToLearn: string[];
  whyToLearn: string;
  whatToBuild: string;
  skillsToAcquire: string[];
  readinessCriteria: string[];
}

export interface SearchResultItem {
  id: string;
  type: 'chapter' | 'glossary' | 'framework' | 'code' | 'security' | 'interview' | 'concept' | 'diagram';
  title: string;
  subtitle: string;
  chapterId: string;
  sectionAnchor?: string;
  score: number;
}
