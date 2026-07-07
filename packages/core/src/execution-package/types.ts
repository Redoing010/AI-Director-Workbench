import type { DirectorIntelligence } from '../director-intelligence/types';
import type { ModelPromptFormat } from '../model-adapters/types';
import type { ReviewFailureReason } from '../review/types';

export type Project = {
  id: string;
  name: string;
  type: 'short_drama' | 'short_film' | 'commercial' | 'music_video' | 'previs' | 'other';
  targetPlatform?: string;
  aspectRatio?: '16:9' | '9:16' | '1:1' | '4:3' | 'custom';
  visualStyle?: string;
  targetModels: string[];
  createdAt: string;
  updatedAt: string;
};

export type Scene = {
  id: string;
  projectId: string;
  orderIndex: number;
  heading: string;
  summary: string;
  location: string;
  timeOfDay: string;
  characters: string[];
  dramaticPurpose: string;
  conflict: string;
  emotionalStateIn: string;
  emotionalStateOut: string;
  informationRevealed: string[];
  continuityIn: string[];
  continuityOut: string[];
};

export type Beat = {
  id: string;
  sceneId: string;
  orderIndex: number;
  summary: string;
  characterFocus: string[];
  action: string;
  revelation: string;
  powerShift: string;
  emotionIn: string;
  emotionOut: string;
  tensionLevel: number;
};

export type Shot = {
  id: string;
  sceneId: string;
  beatId: string;
  orderIndex: number;
  label: string;
  scriptExcerpt: string;
  primaryAction: string;
  dramaticQuestion: string;
  shotSize: string;
  shotAngle: string;
  movementType: string;
  estimatedDurationSec: number;
  screenDirection: string;
  eyelineTarget: string;
  continuityGroupId: string | null;
};

export type PackageSourceRef = {
  sourceType: 'script_document' | 'storyboard' | 'scene_description' | 'video_prompt' | 'knowledge_source' | string;
  sourceId: string;
  startOffset?: number;
  endOffset?: number;
  path?: string;
};

export type ExecutionPlanSection = {
  decision: string;
  reason: string;
  executionSteps: string[];
  constraints: string[];
  risks: string[];
  lockedFields: string[];
};

export type ExecutionPlan = {
  performance: ExecutionPlanSection;
  blocking: ExecutionPlanSection;
  camera: ExecutionPlanSection;
  lighting: ExecutionPlanSection;
  sound: ExecutionPlanSection;
  editing: ExecutionPlanSection;
  blenderPreviz: ExecutionPlanSection;
  aiVideoConstraints: ExecutionPlanSection;
};

export type PackageLock = {
  fieldPath: string;
  reason: string;
  lockedBy: string;
  lockedAt: string;
};

export type PackageQaSummary = {
  status: 'pending' | 'passed' | 'warning' | 'failed';
  warnings: string[];
  blockers: string[];
  score: number;
};

export type ShotExecutionPackage = {
  packageId: string;
  projectId: string;
  sceneId: string;
  beatId: string;
  shotId: string;
  inputSnapshotId: string;
  version: number;
  status: 'draft' | 'generated' | 'reviewed' | 'approved' | 'locked';
  createdFromRunId: string | null;
  updatedFromRunId: string | null;
  sourceRefs: PackageSourceRef[];
  directorIntelligence: DirectorIntelligence;
  executionPlan: ExecutionPlan;
  modelAdaptation: {
    targetFormats: ModelPromptFormat[];
    primaryFormat: ModelPromptFormat;
    notes: string[];
  };
  reviewPlan: {
    requiredChecks: string[];
    blockingFailureReasons: ReviewFailureReason[];
    nextRunPolicy: string;
  };
  locks: PackageLock[];
  qa: PackageQaSummary;
  createdAt: string;
  updatedAt: string;
};

export type KnowledgeSource = {
  knowledgeSourceId: string;
  title: string;
  sourceType: 'curated_doc' | 'project_note' | 'imported_markdown' | 'external_reference' | string;
  uri?: string;
  evidencePath?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

export type SkillRule = {
  skillRuleId: string;
  name: string;
  category: string;
  priority: number;
  conditions: string[];
  guidance: string[];
  knowledgeSourceIds: string[];
  enabled: boolean;
};

export type SkillInvocationTrace = {
  traceId: string;
  skillRuleId: string;
  knowledgeSourceId: string;
  targetPackageId: string;
  targetSectionPath: string;
  reason: string;
  inputExcerpt: string;
  outputEffect: string;
  confidence: number;
  createdAt: string;
};
