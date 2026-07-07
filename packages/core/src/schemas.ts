import { z } from 'zod';
import {
  AxisStatuses,
  JobStatuses,
  MovementTypes,
  PackageStatuses,
  QaStatuses,
  SectionStatuses,
  ShotAngles,
  ShotSizes
} from './domain';

export const SourceRefSchema = z.object({
  sourceType: z.string(),
  sourceId: z.string(),
  startOffset: z.number().int().nonnegative(),
  endOffset: z.number().int().nonnegative()
});

export const ShotSchema = z.object({
  shotId: z.string(),
  sceneId: z.string(),
  beatId: z.string(),
  orderIndex: z.number().int().nonnegative(),
  shotLabel: z.string(),
  shotSize: z.enum(ShotSizes),
  shotAngle: z.enum(ShotAngles),
  movementType: z.enum(MovementTypes),
  estimatedDurationSec: z.number().positive(),
  primarySubject: z.string(),
  primaryAction: z.string(),
  dramaticQuestion: z.string(),
  startEmotionalState: z.string(),
  endEmotionalState: z.string(),
  screenDirection: z.string(),
  eyelineTarget: z.string(),
  axisStatus: z.enum(AxisStatuses),
  continuityGroupId: z.string().nullable(),
  packageStatus: z.enum(PackageStatuses),
  lockedFields: z.array(z.string())
});

export const PackageSectionSchema = z.object({
  content: z.string().min(1),
  status: z.enum(SectionStatuses),
  sourceRefs: z.array(SourceRefSchema),
  createdFromRunId: z.string().nullable(),
  updatedBy: z.string().nullable(),
  updatedAt: z.string()
});

export const ShotProductionPackageSchema = z.object({
  packageId: z.string(),
  shotId: z.string(),
  sections: z.object({
    directorAnalysis: PackageSectionSchema,
    actorBlocking: PackageSectionSchema,
    staging: PackageSectionSchema,
    cameraPlan: PackageSectionSchema,
    lightingPlan: PackageSectionSchema,
    soundPlan: PackageSectionSchema,
    axisPlan: PackageSectionSchema
  }),
  blenderPrevizId: z.string().nullable(),
  promptPackageId: z.string().nullable(),
  qaReportId: z.string().nullable(),
  completenessScore: z.number().min(0).max(100),
  status: z.enum(['draft', 'generated', 'reviewed', 'approved', 'locked']),
  createdFromRunId: z.string().nullable(),
  updatedFromRunId: z.string().nullable()
});

export const JobSchema = z.object({
  jobId: z.string(),
  workspaceId: z.string(),
  projectId: z.string(),
  type: z.string(),
  status: z.enum(JobStatuses),
  progress: z.number().min(0).max(100),
  targetType: z.string(),
  targetId: z.string(),
  generationRunId: z.string().nullable()
});

export const QaCheckSchema = z.object({
  ruleCode: z.string(),
  title: z.string(),
  result: z.enum(['pass', 'warning', 'fail']),
  severity: z.enum(['low', 'medium', 'high', 'blocking']),
  evidence: z.string(),
  suggestion: z.string()
});

export const QaReportSchema = z.object({
  qaReportId: z.string(),
  targetType: z.string(),
  targetId: z.string(),
  status: z.enum(QaStatuses),
  checks: z.array(QaCheckSchema),
  createdAt: z.string()
});

export const QaSummaryCheckSchema = QaCheckSchema.pick({
  ruleCode: true,
  title: true,
  result: true,
  severity: true
});

export const ModelProviderIdSchema = z.enum(['openai', 'deepseek', 'mock']);

export const ModelProfileSchema = z.object({
  modelProfileId: z.string(),
  providerId: ModelProviderIdSchema,
  providerLabel: z.string(),
  modelName: z.string(),
  displayName: z.string(),
  taskTypes: z.array(z.string()),
  capabilities: z.array(z.string()),
  supportedParameters: z.array(z.string()),
  defaultParameters: z.record(z.unknown()),
  apiKeyEnvVar: z.string().nullable(),
  apiKeyStatus: z.enum(['configured', 'missing', 'not_required']),
  baseUrlEnvVar: z.string().nullable().optional(),
  defaultBaseUrl: z.string().nullable().optional(),
  endpointPath: z.string().nullable().optional(),
  liveModeEnvVar: z.string().nullable().optional(),
  enabled: z.boolean()
});

export const CreativeInputKindSchema = z.enum([
  'script',
  'storyboard',
  'scene_description',
  'character_setting',
  'shooting_requirement',
  'ai_video_request',
  'video_prompt',
  'mixed_creative_text'
]);

export const CreativeStructureSchema = z.object({
  storyPremise: z.string(),
  theme: z.string(),
  characters: z.array(z.string()),
  characterRelationships: z.array(z.string()),
  characterGoals: z.array(z.string()),
  conflict: z.string(),
  scene: z.string(),
  emotion: z.string(),
  actions: z.array(z.string()),
  dialogue: z.array(z.string()),
  camera: z.string(),
  time: z.string(),
  space: z.string(),
  rhythm: z.string(),
  visualStyle: z.string(),
  videoConstraints: z.array(z.string())
});

export const SkillMatchSchema = z.object({
  skillId: z.string(),
  name: z.string(),
  category: z.string(),
  reason: z.string(),
  confidence: z.number().min(0).max(1)
});

export const ProfessionalAdviceSchema = z.object({
  screenwriting: z.array(z.string()),
  directing: z.array(z.string()),
  cinematography: z.array(z.string()),
  performance: z.array(z.string()),
  storyboard: z.array(z.string()),
  aiVideo: z.array(z.string())
});

export const PerformancePlanSchema = z.object({
  actingObjective: z.string(),
  emotionalArc: z.string(),
  breath: z.string(),
  eyeLine: z.string(),
  pauseAndGesture: z.string(),
  bodyBehavior: z.string(),
  distanceShift: z.string(),
  movementPath: z.string(),
  cameraRelationship: z.string()
});

export const ShotStoryboardPlanSchema = z.object({
  shotType: z.string(),
  framing: z.string(),
  cameraPosition: z.string(),
  cameraMovement: z.string(),
  shotRhythm: z.string(),
  editPoint: z.string(),
  continuityRisk: z.string(),
  generationNote: z.string()
});

export const SkillStatusSchema = z.enum(['active', 'archived']);

export const SkillKnowledgeFieldsSchema = z.object({
  applicableScenes: z.array(z.string()),
  inputRequirements: z.array(z.string()),
  analysisMethods: z.array(z.string()),
  outputFormats: z.array(z.string()),
  promptTemplate: z.string(),
  qualityStandards: z.array(z.string()),
  negativeExamples: z.array(z.string())
});

export const SkillSchema = z.object({
  skillId: z.string(),
  workspaceId: z.string(),
  name: z.string(),
  category: z.string(),
  description: z.string(),
  prompt: z.string(),
  ...SkillKnowledgeFieldsSchema.shape,
  status: SkillStatusSchema,
  version: z.number().int().positive(),
  createdBy: z.string(),
  updatedAt: z.string()
});

export const SkillVersionSchema = z.object({
  skillVersionId: z.string(),
  skillId: z.string(),
  workspaceId: z.string(),
  version: z.number().int().positive(),
  name: z.string(),
  category: z.string(),
  description: z.string(),
  prompt: z.string(),
  ...SkillKnowledgeFieldsSchema.shape,
  status: SkillStatusSchema,
  changeReason: z.enum(['created', 'updated', 'optimized', 'status_changed']),
  createdBy: z.string(),
  createdAt: z.string()
});

export const AnalysisResultSchema = z.object({
  analysisResultId: z.string(),
  workspaceId: z.string(),
  projectId: z.string(),
  inputSnapshotId: z.string(),
  generationRunId: z.string(),
  providerId: z.string(),
  modelName: z.string(),
  inputKind: CreativeInputKindSchema,
  summary: z.string(),
  structure: CreativeStructureSchema.optional(),
  strengths: z.array(z.string()),
  problems: z.array(z.string()),
  risks: z.array(z.string()),
  missingInfo: z.array(z.string()),
  priorityFixes: z.array(z.string()),
  suggestions: z.array(z.string()),
  professionalAdvice: ProfessionalAdviceSchema,
  performancePlan: PerformancePlanSchema,
  shotStoryboardPlan: ShotStoryboardPlanSchema,
  skillIds: z.array(z.string()),
  skillMatches: z.array(SkillMatchSchema),
  copyReadyPrompt: z.string(),
  createdBy: z.string(),
  createdAt: z.string()
});

export const InputContentSchema = z.object({
  inputContentId: z.string(),
  workspaceId: z.string(),
  projectId: z.string(),
  contentKind: CreativeInputKindSchema,
  title: z.string(),
  rawText: z.string(),
  metadata: z.record(z.unknown()),
  analysisStatus: z.enum(['pending', 'analyzed', 'failed']),
  createdBy: z.string(),
  createdAt: z.string(),
  updatedAt: z.string()
});

export const PromptModelFormatSchema = z.enum([
  'general',
  'runway',
  'kling',
  'pika',
  'sora',
  'midjourney_video',
  'custom'
]);

export const PromptModelFormatOutputSchema = z.object({
  format: PromptModelFormatSchema,
  label: z.string(),
  prompt: z.string(),
  notes: z.array(z.string())
});

export const VideoPromptFieldKeySchema = z.enum([
  'subject',
  'character',
  'action',
  'performance',
  'blocking',
  'camera',
  'shotType',
  'lens',
  'lighting',
  'environment',
  'mood',
  'visualStyle',
  'pace',
  'continuity',
  'negativePrompt',
  'modelSpecificNotes'
]);

export const GeneratedPromptSchema = z.object({
  generatedPromptId: z.string(),
  workspaceId: z.string(),
  projectId: z.string(),
  shotId: z.string(),
  promptPackageId: z.string(),
  generationRunId: z.string(),
  providerId: z.string(),
  modelName: z.string(),
  targetModelFamily: z.enum(['internal_text', 'text_to_video_prompt_package']),
  chinesePrompt: z.string(),
  modelFormats: z.array(PromptModelFormatOutputSchema),
  skillIds: z.array(z.string()).default([]),
  lockedPromptFields: z.array(VideoPromptFieldKeySchema).default([]),
  versionSource: z.enum(['model_generated', 'manual_edit', 'model_format']).default('model_generated'),
  editedFromPromptPackageId: z.string().nullable().default(null),
  editedPromptFields: z.array(VideoPromptFieldKeySchema).default([]),
  editSummary: z.array(z.string()).default([]),
  qaStatus: z.enum(['pending', ...QaStatuses]),
  qaReportId: z.string().nullable().default(null),
  qaSummary: z.array(QaSummaryCheckSchema).default([]),
  deliveryStatus: z.enum(['draft', 'final']),
  createdBy: z.string(),
  createdAt: z.string()
});

export const PromptTemplateSchema = z.object({
  promptTemplateId: z.string(),
  workspaceId: z.string(),
  name: z.string(),
  category: z.string(),
  taskType: z.string(),
  targetModelFamily: z.enum(['internal_text', 'text_to_video_prompt_package']),
  templateText: z.string().min(1),
  variables: z.array(z.string()),
  qualityCriteria: z.array(z.string()),
  status: z.enum(['active', 'draft', 'archived']),
  version: z.number().int().positive(),
  createdBy: z.string(),
  createdAt: z.string(),
  updatedAt: z.string()
});

export const UserPreferenceSchema = z.object({
  userPreferenceId: z.string(),
  workspaceId: z.string(),
  userId: z.string(),
  locale: z.enum(['zh-CN', 'en-US']),
  defaultProviderId: ModelProviderIdSchema,
  defaultModelName: z.string(),
  defaultPromptFormat: PromptModelFormatSchema,
  settings: z.record(z.unknown()),
  createdAt: z.string(),
  updatedAt: z.string()
});

export type ProductionShot = z.infer<typeof ShotSchema>;
export type LegacyShot = ProductionShot;
export type Shot = ProductionShot;
export type ShotProductionPackage = z.infer<typeof ShotProductionPackageSchema>;
export type QaReport = z.infer<typeof QaReportSchema>;
export type ModelProviderId = z.infer<typeof ModelProviderIdSchema>;
export type ModelProfile = z.infer<typeof ModelProfileSchema>;
export type CreativeStructureRecord = z.infer<typeof CreativeStructureSchema>;
export type Skill = z.infer<typeof SkillSchema>;
export type SkillVersion = z.infer<typeof SkillVersionSchema>;
export type InputContent = z.infer<typeof InputContentSchema>;
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;
export type PerformancePlan = z.infer<typeof PerformancePlanSchema>;
export type ShotStoryboardPlan = z.infer<typeof ShotStoryboardPlanSchema>;
export type GeneratedPrompt = z.infer<typeof GeneratedPromptSchema>;
export type PromptTemplate = z.infer<typeof PromptTemplateSchema>;
export type UserPreference = z.infer<typeof UserPreferenceSchema>;
export type PromptModelFormatOutputRecord = z.infer<typeof PromptModelFormatOutputSchema>;
