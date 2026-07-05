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

export type Shot = z.infer<typeof ShotSchema>;
export type ShotProductionPackage = z.infer<typeof ShotProductionPackageSchema>;
export type QaReport = z.infer<typeof QaReportSchema>;
