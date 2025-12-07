export enum Sender {
  USER = 'USER',
  AI = 'AI'
}

export interface ChatMessage {
  id: string;
  sender: Sender;
  text: string;
  timestamp: Date;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string; // ISO string
  lastModified: string; // ISO string
}

export interface GrowthMetrics {
  researchQuestionClarity: number;
  projectPlanning: number;
  timeManagement: number;
  reflectionDepth: number;
  litReviewUnderstanding: number;
  methodologicalConfidence: number;
  technicalSkills: number;
  emotionalResilience: number;
  problemSolving: number;
  communicationClarity: number;
}

export interface ReflectionNote {
  id: string;
  timestamp: string; // ISO string
  summary: string;
  topic_tags: string[];
  emotional_tone: string;
  progress_updates: string[];
  obstacles: string[];
  decisions: string[];
  learning: string[];
  tasks_planned: string[];
  metrics_snapshot: GrowthMetrics; // The AI's assessment at this moment
  metrics_evidence: Record<keyof GrowthMetrics, string>; // Evidence/Reasoning for the score
}

export interface JournalEntry {
  id: string;
  type: 'WEEKLY' | 'FINAL';
  title: string;
  dateRange: string;
  content: string; // Markdown/Text content
  createdAt: string;
}

export interface ScratchpadEntry {
  id: string;
  content: string;
  createdAt: string;
  isArchived: boolean;
}

export type ViewMode = 'CHAT' | 'JOURNALS' | 'METRICS' | 'SCRATCHPAD';
