import type { Beat, Project, Scene, Shot, ShotExecutionPackage } from './types';
import type { DirectorModelProfile } from '../model-adapters/types';

const now = '2026-07-07T00:00:00.000Z';

export const sampleDirectorProject: Project = {
  id: 'project_001',
  name: 'ALIVE',
  type: 'short_film',
  targetPlatform: 'web',
  aspectRatio: '16:9',
  visualStyle: '冷静克制的现实主义',
  targetModels: ['seedance', 'kling'],
  createdAt: now,
  updatedAt: now
};

export const sampleDirectorScene: Scene = {
  id: 'scene_001',
  projectId: 'project_001',
  orderIndex: 1,
  heading: 'INT. 走廊 - 夜',
  summary: '角色停在门前，决定是否进入。',
  location: '走廊',
  timeOfDay: 'night',
  characters: ['char_hero'],
  dramaticPurpose: '逼出角色面对真相。',
  conflict: '开门会暴露隐藏目标。',
  emotionalStateIn: '克制警觉',
  emotionalStateOut: '压住恐惧后的决定',
  informationRevealed: ['角色知道门后有危险'],
  continuityIn: ['角色从走廊入口进入'],
  continuityOut: ['角色停在门把手前']
};

export const sampleDirectorBeat: Beat = {
  id: 'beat_001',
  sceneId: 'scene_001',
  orderIndex: 1,
  summary: '手停在门把手前。',
  characterFocus: ['char_hero'],
  action: '靠近门后停住。',
  revelation: '角色并不确定门后的人是否发现自己。',
  powerShift: '空间从角色控制转向门后未知者控制。',
  emotionIn: '警觉',
  emotionOut: '决定',
  tensionLevel: 7
};

export const sampleDirectorShot: Shot = {
  id: 'shot_001',
  sceneId: 'scene_001',
  beatId: 'beat_001',
  orderIndex: 1,
  label: '1A',
  scriptExcerpt: '她停在门前，手悬在门把手上方。',
  primaryAction: '手在门把手前停住。',
  dramaticQuestion: '她会不会开门？',
  shotSize: 'MS',
  shotAngle: 'eye_level',
  movementType: 'slow_push_in',
  estimatedDurationSec: 8,
  screenDirection: 'left_to_right',
  eyelineTarget: 'door_gap',
  continuityGroupId: 'corridor_axis_001'
};

export const sampleDirectorModelProfiles: DirectorModelProfile[] = [
  {
    modelProfileId: 'profile_general',
    providerId: 'mock',
    modelName: 'general-director',
    displayName: 'General Director',
    supportedFormats: ['general', 'custom'],
    supportedCapabilities: ['text_to_video', 'negative_prompt', 'camera_control'],
    unsupportedCapabilities: ['first_last_frame'],
    parameterSchema: {
      temperature: { type: 'number', min: 0, max: 1, description: '采样温度' }
    },
    defaultParameters: { temperature: 0.25 },
    promptLimits: { maxCharacters: 4000, notes: ['保持一个主要动作。'] },
    referenceSupport: {
      supported: true,
      maxImages: 2,
      notes: ['支持角色和空间参考。']
    },
    firstLastFrameSupport: {
      supported: false,
      notes: ['不假设首尾帧能力。']
    },
    motionControlSupport: {
      supported: true,
      notes: ['只使用单一运动。']
    },
    negativePromptSupport: {
      supported: true,
      notes: ['支持负面约束。']
    },
    notes: ['通用文本到视频配置。']
  },
  {
    modelProfileId: 'profile_seedance',
    providerId: 'seedance',
    modelName: 'seedance-director',
    displayName: 'Seedance Director',
    supportedFormats: ['seedance'],
    supportedCapabilities: ['text_to_video', 'image_reference', 'negative_prompt', 'camera_control', 'character_consistency'],
    unsupportedCapabilities: [],
    parameterSchema: {
      durationSec: { type: 'number', min: 3, max: 10, description: '镜头时长秒数' }
    },
    defaultParameters: { durationSec: 8 },
    promptLimits: {
      maxCharacters: 3000,
      notes: ['压缩为可执行镜头描述。']
    },
    referenceSupport: {
      supported: true,
      maxImages: 4,
      notes: ['角色与空间参考分离。']
    },
    firstLastFrameSupport: {
      supported: true,
      notes: ['按项目配置决定是否启用。']
    },
    motionControlSupport: {
      supported: true,
      notes: ['优先单一慢推。']
    },
    negativePromptSupport: {
      supported: true,
      notes: ['支持约束项。']
    },
    notes: ['Seedance phase-one profile。']
  }
];

export const sampleShotExecutionPackage: ShotExecutionPackage = {
  packageId: 'sep_001',
  projectId: sampleDirectorProject.id,
  sceneId: sampleDirectorScene.id,
  beatId: sampleDirectorBeat.id,
  shotId: sampleDirectorShot.id,
  inputSnapshotId: 'snapshot_001',
  version: 1,
  status: 'draft',
  createdFromRunId: 'run_001',
  updatedFromRunId: 'run_001',
  sourceRefs: [{ sourceType: 'script_document', sourceId: 'script_001', startOffset: 0, endOffset: 120 }],
  directorIntelligence: {
    dramaticIntent: {
      scenePurpose: '逼出角色是否愿意越过门槛的选择。',
      plotMovement: '从回避推进到必须行动。',
      relationshipChange: '角色从被空间压迫转为主动面对门后的人。',
      audienceInformation: '观众需要看见角色其实知道门后有危险。',
      shotFunction: 'pressure',
      conflictSource: '显性目标是开门，隐藏阻碍是害怕暴露真实动机。',
      whyThisShot: '用停顿把选择变成可见行动。',
      executionConsequence: '镜头必须保留手停在门把手前的半秒迟疑。'
    },
    characterObjectives: [
      {
        characterId: 'char_hero',
        visibleGoal: '打开门。',
        hiddenGoal: '确认对方是否已经发现自己说谎。',
        obstacle: '门后的人掌握更多信息。',
        informationGap: '角色不知道对方是否听见了刚才的电话。',
        tactic: '试探',
        truthStatus: 'concealing',
        behavioralEvidence: '不直接开门，先听门后的呼吸声。',
        dialogueAlignment: '没有对白，避免暴露目标。',
        externalizedAction: '手停住、视线下压、肩膀收紧。'
      }
    ],
    emotionalArc: {
      emotionIn: '克制的警觉',
      turningPoint: '手碰到门把手前听见门后轻响。',
      pressureBuild: '呼吸变浅，手指收紧但没有开门。',
      emotionOut: '压住恐惧后的决定',
      shotInternalRhythm: '靠近、停住、吸气、抬眼。',
      riskOfJump: '不能从平静直接跳到爆发。',
      requiredBridge: '加入半秒沉默和一次浅吸气。',
      visibleBehavior: '眼神先避开门缝，再重新锁定门把手。'
    },
    subtext: [
      {
        spokenLayer: '无台词。',
        trueIntention: '我知道你在里面，但我还不能暴露。',
        controlMove: '用沉默拖延对方反应。',
        concealment: '隐藏自己已经害怕。',
        silenceBeats: ['听见门后声响后停半秒'],
        playAgainstLine: '没有台词时用动作反着演，表面镇定、身体紧张。',
        reactionShotPriority: '优先停在角色听见声音后的反应。'
      }
    ],
    performanceDirection: [
      {
        characterId: 'char_hero',
        eyeLine: '眼神先落在门把手，再短暂看向门缝。',
        breath: '靠近时屏息，听见声音后浅吸一口气。',
        pause: '手指触碰门把手前停半秒。',
        speechRate: '无台词。',
        volume: '无台词。',
        bodyTension: '肩膀收紧但不要耸肩。',
        microActions: ['右手指节轻微发白', '下颌肌肉轻绷'],
        faceControl: '不要皱眉，用眼神回避体现压力。',
        hands: '右手悬在门把手前，不要立刻握实。',
        weightShift: '重心从后脚慢慢压到前脚。',
        distanceToPartner: '门把手距离角色手掌约十厘米。',
        suppressionOrRelease: 'suppression',
        innerOuterGap: '内心恐惧，外表维持冷静。'
      }
    ],
    blockingPlan: {
      startPositions: ['角色在走廊左前景，门在右中景。'],
      movementPaths: ['角色沿左到右方向接近门。'],
      distanceChanges: ['角色与门的距离从两米缩短到十厘米。'],
      approachRetreat: '角色靠近门，但身体在最后一刻停止。',
      spacePower: '门占据画面右侧主动位置，角色被压在左侧。',
      frameEntriesExits: ['角色不出画，门始终在画面内。'],
      turnsAndStops: ['到门前停住，不转身。'],
      relationshipFunction: '空间距离缩短体现角色被迫面对真相。',
      executionNotes: ['不要增加第二个人入画。'],
      cameraConflictRisks: ['如果环绕角色会破坏门的方向连续性。']
    },
    cameraStrategy: {
      shotSizeReason: '中景保留手、门把手和上半身紧张。',
      cameraPositionReason: '平视让观众和角色共同等待。',
      movementDecision: 'slow_push_in',
      subjectiveOrObjective: 'objective',
      lensLogic: '35mm 等效视角，保留走廊空间压迫。',
      compositionPriority: '门把手和角色手的间距是视觉重点。',
      motionEmotionSync: '推进速度跟随角色呼吸变慢。',
      complexityRisk: '低',
      aiVideoExecutionRisk: '单一慢推可执行。',
      simplificationRule: '禁止同时加入环绕、变焦和手持晃动。'
    },
    miseEnScene: {
      subjectHierarchy: ['手与门把手', '角色眼神', '走廊阴影'],
      propFunction: ['门把手代表选择门槛。'],
      spaceFunction: '狭窄走廊压缩角色退路。',
      lightFunction: '门缝漏光提供动机光源。',
      colorFunction: '冷白走廊与暖色门缝形成信息差。',
      backgroundControl: '背景保持干净，不加入额外人物或装饰。',
      costumeAndMakeupNotes: '服装保持上一镜头一致，不增加汗光。',
      visualOverloadRisks: ['道具过多会削弱门把手重点。'],
      whatToEmphasize: ['门把手前停住的手'],
      whatToSuppress: ['无关墙面装饰']
    },
    continuityPlan: {
      characterContinuity: ['发型和外套延续上一镜头。'],
      wardrobeContinuity: ['深色外套领口保持半开。'],
      propContinuity: ['门把手在画面右侧。'],
      spatialDirection: '角色始终左到右接近门。',
      eyelineContinuity: '视线目标为门缝和门把手。',
      actionContinuity: ['上一镜头结束时角色已站在走廊入口。'],
      emotionContinuity: '从克制警觉延续到压住恐惧。',
      lightingContinuity: '走廊冷光与门缝暖光不变。',
      axisStatus: 'clear',
      previousNextRelations: ['下一镜头可切门内反应，但不能反转轴线。'],
      riskFlags: ['反打时需要保持门在相同银幕方向。']
    },
    aiVideoFeasibility: {
      complexityScore: 2,
      actionComplexity: '单人、单一动作。',
      cameraComplexity: '单一慢推。',
      characterCountRisk: 'low',
      identityStabilityRisk: 'low',
      environmentCrowding: 'low',
      referenceAssetNeed: '需要角色定妆参考和走廊空间参考。',
      promptConflictRisk: 'low',
      styleOverloadRisk: 'low',
      splitRecommendation: { shouldSplit: false, reason: '动作简单且情绪转折可在一个镜头内完成。' },
      firstLastFrameNeed: { required: false, reason: '无需复杂位置终态。' },
      referenceImageNeed: { required: true, reason: '角色外观和走廊方向需要稳定。' },
      simplerExecution: '保持单人、单一慢推、单一动作。'
    },
    modelAdaptationPlan: {
      targetModelIds: ['profile_seedance'],
      modelProfilesUsed: ['profile_seedance'],
      capabilityAssumptions: ['模型支持文本到视频基础运镜描述。'],
      parameterPolicy: '只传 profile 支持的参数。',
      unsupportedFeatures: ['复杂环绕运动'],
      modelSpecificWarnings: ['如果不支持参考图，需要强化文字中的服装连续性。'],
      formatOutputs: ['seedance']
    },
    reviewAndIterationPlan: {
      expectedFailureModes: ['wrong_camera', 'wrong_performance'],
      reviewChecklist: ['手是否停在门把手前', '轴线是否保持', '光源是否来自门缝'],
      retakeDecisionRules: ['如果角色直接开门，下一版强化停顿和手部动作。'],
      revisionLevers: ['降低动作数量', '缩短镜头运动描述', '加强连续性约束'],
      nextVersionStrategy: '先修正表演动作，再调整运镜强度。'
    }
  },
  executionPlan: {
    performance: {
      decision: '克制表演',
      reason: '恐惧不能外露',
      executionSteps: ['停半秒', '浅吸气'],
      constraints: ['不爆发'],
      risks: ['演成普通害怕'],
      lockedFields: ['performanceDirection']
    },
    blocking: {
      decision: '门前停住',
      reason: '让选择可见',
      executionSteps: ['左到右接近门'],
      constraints: ['不出画'],
      risks: ['空间方向反转'],
      lockedFields: ['blockingPlan']
    },
    camera: {
      decision: '平视慢推',
      reason: '压迫但不炫技',
      executionSteps: ['单一慢推'],
      constraints: ['不环绕'],
      risks: ['运动过复杂'],
      lockedFields: ['cameraStrategy']
    },
    lighting: {
      decision: '门缝暖光',
      reason: '光源有动机',
      executionSteps: ['保留走廊冷光'],
      constraints: ['无无来源轮廓光'],
      risks: ['脸部油亮'],
      lockedFields: ['miseEnScene.lightFunction']
    },
    sound: {
      decision: '同期声',
      reason: '放大沉默',
      executionSteps: ['保留呼吸'],
      constraints: ['不加音乐'],
      risks: ['情绪被配乐替代'],
      lockedFields: ['sound']
    },
    editing: {
      decision: '镜头内完成',
      reason: '停顿不能被剪掉',
      executionSteps: ['保持完整动作'],
      constraints: ['不快切'],
      risks: ['情绪跳跃'],
      lockedFields: ['emotionalArc']
    },
    blenderPreviz: {
      decision: '走廊门前阻挡',
      reason: '验证轴线',
      executionSteps: ['门在右侧'],
      constraints: ['米制比例'],
      risks: ['空间过宽'],
      lockedFields: ['spatialDirection']
    },
    aiVideoConstraints: {
      decision: '单人单动作',
      reason: '提高模型可执行性',
      executionSteps: ['减少风格词'],
      constraints: ['不增加剧情'],
      risks: ['模型自行开门'],
      lockedFields: ['aiVideoFeasibility']
    }
  },
  modelAdaptation: {
    targetFormats: ['general', 'seedance', 'runway', 'veo', 'kling', 'custom'],
    primaryFormat: 'seedance',
    notes: ['按 profile 能力输出。']
  },
  reviewPlan: {
    requiredChecks: ['表演', '轴线', '光源'],
    blockingFailureReasons: ['wrong_performance', 'wrong_camera'],
    nextRunPolicy: '失败后只修改一个变量。'
  },
  locks: [
    {
      fieldPath: 'directorIntelligence.cameraStrategy.movementDecision',
      reason: '防止复杂运镜',
      lockedBy: 'system',
      lockedAt: now
    }
  ],
  qa: { status: 'pending', warnings: [], blockers: [], score: 90 },
  createdAt: now,
  updatedAt: now
};
