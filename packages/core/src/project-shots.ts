import type { ShotProductionPackage } from './schemas';
import { sampleShotPackage } from './fixtures';

export type DirectorWorkspaceShot = {
  sceneId: string;
  beatId: string;
  shotId: string;
  navLabel: string;
  title: string;
  summary: string;
  scriptExcerpt: string;
  primaryAction: string;
  dramaticQuestion: string;
  shotProductionPackage: ShotProductionPackage;
};

type BuildShotPackageInput = {
  packageId: string;
  shotId: string;
  directorAnalysis: string;
  actorBlocking: string;
  staging: string;
  cameraPlan: string;
  lightingPlan: string;
  soundPlan: string;
  axisPlan: string;
};

function sectionWithContent<TSection extends ShotProductionPackage['sections']['directorAnalysis']>(
  section: TSection,
  content: string
): TSection {
  return {
    ...section,
    content
  };
}

export function buildDirectorShotPackage(input: BuildShotPackageInput): ShotProductionPackage {
  return {
    ...sampleShotPackage,
    packageId: input.packageId,
    shotId: input.shotId,
    sections: {
      directorAnalysis: sectionWithContent(sampleShotPackage.sections.directorAnalysis, input.directorAnalysis),
      actorBlocking: sectionWithContent(sampleShotPackage.sections.actorBlocking, input.actorBlocking),
      staging: sectionWithContent(sampleShotPackage.sections.staging, input.staging),
      cameraPlan: sectionWithContent(sampleShotPackage.sections.cameraPlan, input.cameraPlan),
      lightingPlan: sectionWithContent(sampleShotPackage.sections.lightingPlan, input.lightingPlan),
      soundPlan: sectionWithContent(sampleShotPackage.sections.soundPlan, input.soundPlan),
      axisPlan: sectionWithContent(sampleShotPackage.sections.axisPlan, input.axisPlan)
    }
  };
}

export function buildDefaultDirectorWorkspaceShots(input: {
  firstShotPackage?: ShotProductionPackage | undefined;
  explicitShotId?: string | undefined;
} = {}): [DirectorWorkspaceShot, ...DirectorWorkspaceShot[]] {
  const firstPackage = input.firstShotPackage
    ? { ...input.firstShotPackage, shotId: input.explicitShotId ?? input.firstShotPackage.shotId }
    : buildDirectorShotPackage({
        packageId: 'pkg_shot_001',
        shotId: input.explicitShotId ?? 'shot_001',
        directorAnalysis: '门前停顿让角色的隐藏意图第一次变成可见压力。',
        actorBlocking: '演员先吸气停住，手悬在门把手前三指距离，视线向下压半秒。',
        staging: '人物站在画面左前景，门在画面右中景，身体重心从前脚退回后脚。',
        cameraPlan: '中近景眼平缓慢推进，到手指触门前停住。',
        lightingPlan: '窗光从画左进入，门缝走廊光从画右下方泄出，不增加额外轮廓光。',
        soundPlan: '同期声只保留呼吸、衣料轻响和远处房间底噪。',
        axisPlan: '门保持画面右侧，人物始终面向画右，行动方向不反转。'
      });

  return [
    {
      sceneId: 'scene_001',
      beatId: 'beat_001',
      shotId: firstPackage.shotId,
      navLabel: 'S01-01 门前停顿',
      title: 'S01-01 门前停顿',
      summary: '一个主要动作、一个摄影运动、一个有动机的光源。',
      scriptExcerpt: firstPackage.sections.directorAnalysis.content,
      primaryAction: '角色在门把手前停顿并压住呼吸',
      dramaticQuestion: '角色是否会在触碰门把手前暴露真实意图？',
      shotProductionPackage: firstPackage
    },
    {
      sceneId: 'scene_001',
      beatId: 'beat_002',
      shotId: 'shot_002',
      navLabel: 'S01-02 硬币落地',
      title: 'S01-02 硬币落地',
      summary: '硬币撞击地面，隐藏信息变成可听见的证据。',
      scriptExcerpt: '硬币撞击地面，在空走廊里拖出短促金属声；人物本能压住袖口。',
      primaryAction: '硬币滚落到画面右下，人物冻结后压住袖口',
      dramaticQuestion: '硬币是否会暴露人物藏起的证据？',
      shotProductionPackage: buildDirectorShotPackage({
        packageId: 'pkg_shot_002',
        shotId: 'shot_002',
        directorAnalysis: '硬币落地让人物失去控制，观众必须看见隐藏信息变成可听见的证据。',
        actorBlocking: '演员先冻结呼吸，右手本能压向袖口，眼神追随硬币滚向画面右下。',
        staging: '硬币从人物袖口下方掉出，人物留在画面左侧，硬币停在画面右下角。',
        cameraPlan: '低机位近景跟随硬币滚动半步，再抬到人物僵住的手部。',
        lightingPlan: '唯一主光来自走廊尽头冷色顶灯，硬币边缘只允许地面反射形成短促高光。',
        soundPlan: '同期声突出硬币第一次撞击、滚动减速和人物被截断的呼吸。',
        axisPlan: '人物在画面左，硬币向画面右下滚动，视线方向始终从左指向右下。'
      })
    },
    {
      sceneId: 'scene_001',
      beatId: 'beat_003',
      shotId: 'shot_003',
      navLabel: 'S01-03 回望镜面',
      title: 'S01-03 回望镜面',
      summary: '人物回望镜面，确认自己已经被空间暴露。',
      scriptExcerpt: '人物听见硬币停住后回望镜面，镜中出现被打断的第二视线。',
      primaryAction: '人物缓慢回头看向镜面，身体没有离开原地',
      dramaticQuestion: '镜面是否会让人物意识到自己已经被看见？',
      shotProductionPackage: buildDirectorShotPackage({
        packageId: 'pkg_shot_003',
        shotId: 'shot_003',
        directorAnalysis: '回望镜面让人物意识到自己不再掌控空间，情绪从压制转为暴露。',
        actorBlocking: '演员不转身逃离，只让颈部先动，眼神晚半拍对上镜中反光。',
        staging: '人物站在画面左，镜面在画面右后方，只露出半个反射空间。',
        cameraPlan: '肩后中景微幅横移，让人物后脑、镜面反射和门边光线形成三点关系。',
        lightingPlan: '镜面只反射门边实际漏光，禁止无来源高亮和美颜式柔光。',
        soundPlan: '同期声保留硬币停住后的短静默、人物吞咽和远处门轴轻响。',
        axisPlan: '镜面反射不改变银幕方向，人物视线从画左指向画右后方。'
      })
    }
  ];
}
