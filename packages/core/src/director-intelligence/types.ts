export const directorIntelligenceLayerKeys = [
  'dramaticIntent',
  'characterObjectives',
  'emotionalArc',
  'subtext',
  'performanceDirection',
  'blockingPlan',
  'cameraStrategy',
  'miseEnScene',
  'continuityPlan',
  'aiVideoFeasibility',
  'modelAdaptationPlan',
  'reviewAndIterationPlan'
] as const;

export type DirectorIntelligenceLayerKey = (typeof directorIntelligenceLayerKeys)[number];

export type ShotFunction =
  | 'setup'
  | 'pressure'
  | 'reversal'
  | 'release'
  | 'suspense'
  | 'action_progression'
  | 'emotional_pause'
  | 'reveal'
  | 'transition';

export type CharacterTruthStatus =
  | 'truthful'
  | 'lying'
  | 'concealing'
  | 'testing'
  | 'avoiding'
  | 'pressuring'
  | 'reconciling'
  | 'counterattacking';

export type DramaticIntent = {
  scenePurpose: string;
  plotMovement: string;
  relationshipChange: string;
  audienceInformation: string;
  shotFunction: ShotFunction | string;
  conflictSource: string;
  whyThisShot: string;
  executionConsequence: string;
};

export type CharacterObjective = {
  characterId: string;
  visibleGoal: string;
  hiddenGoal: string;
  obstacle: string;
  informationGap: string;
  tactic: string;
  truthStatus: CharacterTruthStatus | string;
  behavioralEvidence: string;
  dialogueAlignment: string;
  externalizedAction: string;
};

export type EmotionalArc = {
  emotionIn: string;
  turningPoint: string;
  pressureBuild: string;
  emotionOut: string;
  shotInternalRhythm: string;
  riskOfJump: string;
  requiredBridge: string;
  visibleBehavior: string;
};

export type SubtextAnalysis = {
  spokenLayer: string;
  trueIntention: string;
  controlMove: string;
  concealment: string;
  silenceBeats: string[];
  playAgainstLine: string;
  reactionShotPriority: string;
};

export type PerformanceDirection = {
  characterId: string;
  eyeLine: string;
  breath: string;
  pause: string;
  speechRate: string;
  volume: string;
  bodyTension: string;
  microActions: string[];
  faceControl: string;
  hands: string;
  weightShift: string;
  distanceToPartner: string;
  suppressionOrRelease: 'suppression' | 'release' | 'mixed' | string;
  innerOuterGap: string;
};

export type BlockingPlan = {
  startPositions: string[];
  movementPaths: string[];
  distanceChanges: string[];
  approachRetreat: string;
  spacePower: string;
  frameEntriesExits: string[];
  turnsAndStops: string[];
  relationshipFunction: string;
  executionNotes: string[];
  cameraConflictRisks: string[];
};

export type CameraStrategy = {
  shotSizeReason: string;
  cameraPositionReason: string;
  movementDecision: string;
  subjectiveOrObjective: 'subjective' | 'objective' | 'mixed' | string;
  lensLogic: string;
  compositionPriority: string;
  motionEmotionSync: string;
  complexityRisk: string;
  aiVideoExecutionRisk: string;
  simplificationRule: string;
};

export type MiseEnScene = {
  subjectHierarchy: string[];
  propFunction: string[];
  spaceFunction: string;
  lightFunction: string;
  colorFunction: string;
  backgroundControl: string;
  costumeAndMakeupNotes: string;
  visualOverloadRisks: string[];
  whatToEmphasize: string[];
  whatToSuppress: string[];
};

export type ContinuityPlan = {
  characterContinuity: string[];
  wardrobeContinuity: string[];
  propContinuity: string[];
  spatialDirection: string;
  eyelineContinuity: string;
  actionContinuity: string[];
  emotionContinuity: string;
  lightingContinuity: string;
  axisStatus: 'clear' | 'risk' | 'broken' | string;
  previousNextRelations: string[];
  riskFlags: string[];
};

export type SplitRecommendation = {
  shouldSplit: boolean;
  reason: string;
  suggestedShotCount?: number;
};

export type AssetNeed = {
  required: boolean;
  reason: string;
};

export type AIVideoFeasibility = {
  complexityScore: number;
  actionComplexity: string;
  cameraComplexity: string;
  characterCountRisk: 'low' | 'medium' | 'high' | string;
  identityStabilityRisk: 'low' | 'medium' | 'high' | string;
  environmentCrowding: 'low' | 'medium' | 'high' | string;
  referenceAssetNeed: string;
  promptConflictRisk: 'low' | 'medium' | 'high' | string;
  styleOverloadRisk: 'low' | 'medium' | 'high' | string;
  splitRecommendation: SplitRecommendation;
  firstLastFrameNeed: AssetNeed;
  referenceImageNeed: AssetNeed;
  simplerExecution: string;
};

export type ModelAdaptationPlan = {
  targetModelIds: string[];
  modelProfilesUsed: string[];
  capabilityAssumptions: string[];
  parameterPolicy: string;
  unsupportedFeatures: string[];
  modelSpecificWarnings: string[];
  formatOutputs: string[];
};

export type ReviewAndIterationPlan = {
  expectedFailureModes: string[];
  reviewChecklist: string[];
  retakeDecisionRules: string[];
  revisionLevers: string[];
  nextVersionStrategy: string;
};

export type DirectorIntelligence = {
  dramaticIntent: DramaticIntent;
  characterObjectives: CharacterObjective[];
  emotionalArc: EmotionalArc;
  subtext: SubtextAnalysis[];
  performanceDirection: PerformanceDirection[];
  blockingPlan: BlockingPlan;
  cameraStrategy: CameraStrategy;
  miseEnScene: MiseEnScene;
  continuityPlan: ContinuityPlan;
  aiVideoFeasibility: AIVideoFeasibility;
  modelAdaptationPlan: ModelAdaptationPlan;
  reviewAndIterationPlan: ReviewAndIterationPlan;
};
