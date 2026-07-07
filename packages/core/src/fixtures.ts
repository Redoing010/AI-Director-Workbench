import type { ShotProductionPackage, ProductionShot } from './schemas';

const now = '2026-07-05T00:00:00.000Z';

export const sampleShot: ProductionShot = {
  shotId: 'shot_001',
  sceneId: 'scene_001',
  beatId: 'beat_001',
  orderIndex: 0,
  shotLabel: '1A',
  shotSize: 'MS',
  shotAngle: 'eye_level',
  movementType: 'dolly',
  estimatedDurationSec: 8,
  primarySubject: '门前角色',
  primaryAction: '在跨过门槛前停顿',
  dramaticQuestion: '角色是否会暴露隐藏意图？',
  startEmotionalState: '克制',
  endEmotionalState: '暴露',
  screenDirection: 'left_to_right',
  eyelineTarget: '关闭的门',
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
      content: '这个镜头要让观众看见角色在揭示前的犹豫。',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    actorBlocking: {
      content: '演员先屏住呼吸，手停在门把手前，再慢慢垂下视线。',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    staging: {
      content: '角色站在画面左前景，门位于画面右侧中景，二者保持清楚距离。',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    cameraPlan: {
      content: '中景、平视机位，缓慢向前推进，在手触碰门把手前停机。',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    lightingPlan: {
      content: '画面左侧窗光作为主光，画面右侧走廊实景漏光作为补充光源。',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    soundPlan: {
      content: '仅保留同期声：呼吸、衣料轻微摩擦和远处房间底噪。',
      status: 'generated',
      sourceRefs,
      createdFromRunId: 'run_001',
      updatedBy: null,
      updatedAt: now
    },
    axisPlan: {
      content: '门始终保持在画面右侧，角色从左向右接近的银幕方向不反转。',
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
