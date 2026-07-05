import type { Shot, ShotProductionPackage } from './schemas';

const now = '2026-07-05T00:00:00.000Z';

export const sampleShot: Shot = {
  shotId: 'shot_001',
  sceneId: 'scene_001',
  beatId: 'beat_001',
  orderIndex: 0,
  shotLabel: '1A',
  shotSize: 'MS',
  shotAngle: 'eye_level',
  movementType: 'dolly',
  estimatedDurationSec: 8,
  primarySubject: 'Lead character',
  primaryAction: 'hesitates before crossing the threshold',
  dramaticQuestion: 'Will the character reveal the hidden intention?',
  startEmotionalState: 'controlled',
  endEmotionalState: 'exposed',
  screenDirection: 'left_to_right',
  eyelineTarget: 'closed door',
  axisStatus: 'clear',
  continuityGroupId: null,
  packageStatus: 'empty',
  lockedFields: []
};

const sourceRefs = [
  {
    sourceType: 'script_document',
    sourceId: 'script_001',
    startOffset: 0,
    endOffset: 120
  }
];

export const sampleShotPackage: ShotProductionPackage = {
  packageId: 'pkg_001',
  shotId: 'shot_001',
  sections: {
    directorAnalysis: {
      content: 'The shot exists to make the hesitation visible before the reveal.',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    actorBlocking: {
      content: 'The actor holds breath, stops the hand near the handle, then lowers the eyes.',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    staging: {
      content: 'Place the character foreground left and the door mid-ground right.',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    cameraPlan: {
      content: 'Medium shot, eye-level, slow dolly in that stops before the hand touches the handle.',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    lightingPlan: {
      content: 'Motivated window key from screen left and practical hallway spill from screen right.',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    soundPlan: {
      content: 'Sync sound only: breath, cloth movement, and distant room tone.',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    axisPlan: {
      content: 'Keep the door on screen right and preserve left-to-right approach direction.',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    }
  },
  blenderPrevizId: null,
  promptPackageId: null,
  qaReportId: null,
  completenessScore: 88,
  status: 'generated',
  createdFromRunId: 'run_001',
  updatedFromRunId: 'run_001'
};
