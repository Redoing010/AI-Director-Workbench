export const reviewFailureReasons = [
  'character_instability',
  'wrong_action',
  'wrong_performance',
  'wrong_camera',
  'wrong_composition',
  'wrong_scene',
  'wrong_lighting',
  'overloaded_style',
  'prompt_conflict',
  'model_noncompliance',
  'missing_reference_asset',
  'motion_artifact',
  'audio_visual_mismatch'
] as const;

export type ReviewFailureReason = (typeof reviewFailureReasons)[number];

export type ReviewResult = {
  reviewResultId: string;
  shotExecutionPackageId: string;
  modelPromptPackageId: string;
  generationRunId: string;
  reviewedBy: 'user' | 'system' | 'qa' | string;
  status: 'pass' | 'needs_revision' | 'blocked';
  observedFailures: string[];
  successfulElements: string[];
  failureReasons: ReviewFailureReason[];
  revisionInstructions: string[];
  nextPromptPatch: Record<string, string | string[]>;
  nextExecutionPackagePatch: Record<string, unknown>;
  createdAt: string;
};
