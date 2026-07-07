import { describe, expect, it } from 'vitest';
import { analyzeCreativeInput } from '../src/creative-intake';
import { compilePromptPackage, compilePromptPackageFromCreativeIntake, runPromptPackageQa } from '../src/prompt-package';
import { sampleShotPackage } from '../src/fixtures';

describe('prompt package compiler', () => {
  it('compiles a copy-ready Chinese prompt package from a shot production package', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'gpt-5.4',
      seedHint: 'preserve-shot-001-continuity'
    });

    expect(promptPackage.shotId).toBe('shot_001');
    expect(promptPackage.targetModelFamily).toBe('text_to_video_prompt_package');
    expect(promptPackage.targetModelName).toBe('gpt-5.4');
    expect(promptPackage.chinesePrompt).toContain('【完整提示词｜shot_001】');
    expect(promptPackage.chinesePrompt).toContain('镜头目的');
    expect(promptPackage.chinesePrompt).toContain('Blender预演');
    expect(promptPackage.negativePrompt).toContain('禁止无动机光源');
    expect(promptPackage.continuityConstraints).toContain('保持既定轴线与视线目标，不反转银幕方向。');
  });

  it('keeps the default final prompt Chinese-first without English fallback fixture text', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'gpt-5.4'
    });

    expect(promptPackage.chinesePrompt).toContain('镜头目的：这个镜头要让观众看见角色在揭示前的犹豫。');
    expect(promptPackage.chinesePrompt).not.toContain('The shot exists');
    expect(promptPackage.chinesePrompt).not.toContain('The actor holds breath');
    expect(promptPackage.chinesePrompt).not.toContain('Medium shot, eye-level');
  });

  it('renders complete copy-ready video prompt fields for the selected shot', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'Seedance'
    });

    expect(promptPackage.chinesePrompt).toContain('Subject / 主体');
    expect(promptPackage.chinesePrompt).toContain('Character / 角色');
    expect(promptPackage.chinesePrompt).toContain('Performance / 表演方式');
    expect(promptPackage.chinesePrompt).toContain('Blocking / 演员调度');
    expect(promptPackage.chinesePrompt).toContain('Camera / 摄影机运动');
    expect(promptPackage.chinesePrompt).toContain('Lighting / 灯光');
    expect(promptPackage.chinesePrompt).toContain('Continuity / 连贯性');
    expect(promptPackage.chinesePrompt).toContain('Negative Prompt / 避免项');
    expect(promptPackage.chinesePrompt).toContain('Model-specific Notes / 模型适配说明：Seedance');
  });

  it('renders a director delivery checklist inside the selected-shot final prompt', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'Seedance'
    });

    expect(promptPackage.chinesePrompt).toContain('【导演交付核验】');
    expect(promptPackage.chinesePrompt).toContain('动作终点：');
    expect(promptPackage.chinesePrompt).toContain('表演可执行：');
    expect(promptPackage.chinesePrompt).toContain('调度路径：');
    expect(promptPackage.chinesePrompt).toContain('轴线连续：');
    expect(promptPackage.chinesePrompt).toContain('真实光源：');
    expect(promptPackage.chinesePrompt).toContain('Blender预演：ready_for_manual_previz');
    expect(promptPackage.chinesePrompt).toContain('模型适配：Seedance');
    expect(promptPackage.chinesePrompt).toContain('负面约束：禁止无动机光源');
  });

  it('renders a copy-ready video model execution package inside the selected-shot final prompt', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'Seedance'
    });

    expect(promptPackage.chinesePrompt).toContain('【视频模型执行包】');
    expect(promptPackage.chinesePrompt).toContain('镜头边界：单镜头执行，不拆成蒙太奇，不插入未来剧情。');
    expect(promptPackage.chinesePrompt).toContain('表演呼吸与动作终点：');
    expect(promptPackage.chinesePrompt).toContain(sampleShotPackage.sections.actorBlocking.content);
    expect(promptPackage.chinesePrompt).toContain('摄影机调度：一个主要摄影运动；');
    expect(promptPackage.chinesePrompt).toContain(sampleShotPackage.sections.cameraPlan.content);
    expect(promptPackage.chinesePrompt).toContain('同期声：');
    expect(promptPackage.chinesePrompt).toContain(sampleShotPackage.sections.soundPlan.content);
    expect(promptPackage.chinesePrompt).toContain('轴线硬约束：');
    expect(promptPackage.chinesePrompt).toContain(sampleShotPackage.sections.axisPlan.content);
    expect(promptPackage.chinesePrompt).toContain('光源硬约束：所有高光、轮廓光、反射和阴影必须来自真实光源或场景反射；');
    expect(promptPackage.chinesePrompt).toContain('输出质量门槛：主体清楚、动作终点清楚、摄影机停机点清楚、光源动机清楚、负面约束生效。');
  });

  it('turns selected Skill context into executable final-prompt constraints', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'Seedance',
      skillContexts: [
        {
          skillId: 'skill_performance_breath',
          name: '气息表演调度 Skill',
          category: 'performance',
          version: 3,
          description: '把人物情绪拆成气息、眼神、停顿和身体重量变化。',
          prompt: '表演必须先短促吸气，再出现视线回避，最后用手部停顿结束动作。'
        },
        {
          skillId: 'skill_camera_axis',
          name: '轴线与镜头连续性 Skill',
          category: 'film-language',
          version: 2,
          description: '锁定轴线、视线方向和摄影机停机点。',
          prompt: '镜头必须保持门在画面左侧，摄影机停在动作终点，不改变银幕方向。'
        }
      ]
    });

    expect(promptPackage.chinesePrompt).toContain('【Skill执行约束】');
    expect(promptPackage.chinesePrompt).toContain('气息表演调度 Skill：表演必须先短促吸气');
    expect(promptPackage.chinesePrompt).toContain('轴线与镜头连续性 Skill：镜头必须保持门在画面左侧');
    expect(promptPackage.chinesePrompt).toContain('Skill约束：气息表演调度 Skill');
    expect(promptPackage.actorConstraints).toEqual(
      expect.arrayContaining([expect.stringContaining('气息表演调度 Skill')])
    );
    expect(promptPackage.continuityConstraints).toEqual(
      expect.arrayContaining([expect.stringContaining('轴线与镜头连续性 Skill')])
    );
  });

  it('embeds the selected target model format in the final prompt body', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'kling-v1',
      targetFormats: ['kling']
    });

    expect(promptPackage.modelFormats).toHaveLength(1);
    expect(promptPackage.chinesePrompt).toContain('【当前模型格式｜Kling 风格】');
    expect(promptPackage.chinesePrompt).toContain('单镜头执行：');
    expect(promptPackage.chinesePrompt).toContain('模型格式注意事项：');
    expect(promptPackage.chinesePrompt).toContain('优先保证主体、动作、镜头运动和光源方向稳定');
  });

  it('keeps the same director delivery checklist when compiling from creative intake', () => {
    const analysis = analyzeCreativeInput({
      text: '镜头1：女主在雨夜走进空办公室，发现桌上的辞职信。需要压抑、悬疑，镜头慢慢推进，灯光要冷。',
      targetModel: 'Kling'
    });
    const promptPackage = compilePromptPackageFromCreativeIntake(analysis, {
      shotId: 'shot_intake_ui',
      targetModelName: 'Kling'
    });

    expect(promptPackage.chinesePrompt).toContain('【导演交付核验】');
    expect(promptPackage.chinesePrompt).toContain('【内容结构化解析】');
    expect(promptPackage.chinesePrompt).toContain('人物关系：女主与男主存在被辞职信触发的关系裂缝。');
    expect(promptPackage.chinesePrompt).toContain('人物目标：确认辞职信来源并压住关系失控的恐惧。');
    expect(promptPackage.chinesePrompt).toContain('时间 / 空间：雨夜 / 雨夜空办公室');
    expect(promptPackage.chinesePrompt).toContain('潜在视频生成约束：单镜头执行；动作终点清楚；真实光源；轴线连续');
    expect(promptPackage.chinesePrompt).toContain('动作终点：发现桌上的辞职信');
    expect(promptPackage.chinesePrompt).toContain('表演可执行：');
    expect(promptPackage.chinesePrompt).toContain('轴线连续：');
    expect(promptPackage.chinesePrompt).toContain('真实光源：冷色办公室顶灯');
    expect(promptPackage.chinesePrompt).toContain('模型适配：Kling');
  });

  it('renders the same video model execution package when compiling from creative intake', () => {
    const analysis = analyzeCreativeInput({
      text: 'AI 视频生成需求：8 秒单镜头，男孩在潮声里把戒指放回掌心，镜头缓慢靠近，保留同期声。',
      targetModel: 'Sora'
    });
    const promptPackage = compilePromptPackageFromCreativeIntake(analysis, {
      shotId: 'shot_intake_execution',
      targetModelName: 'Sora'
    });

    expect(promptPackage.chinesePrompt).toContain('【视频模型执行包】');
    expect(promptPackage.chinesePrompt).toContain('镜头边界：单镜头执行，不拆成蒙太奇，不插入未来剧情。');
    expect(promptPackage.chinesePrompt).toContain('同期声：仅保留与动作直接相关的同期声');
    expect(promptPackage.chinesePrompt).toContain('轴线硬约束：');
    expect(promptPackage.chinesePrompt).toContain('光源硬约束：所有高光、轮廓光、反射和阴影必须来自真实光源或场景反射；');
    expect(promptPackage.chinesePrompt).toContain('模型适配说明：Sora');
    expect(promptPackage.chinesePrompt).toContain('输出质量门槛：主体清楚、动作终点清楚、摄影机停机点清楚、光源动机清楚、负面约束生效。');
  });

  it('anchors the final prompt fields to the current shot context', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'Seedance',
      shotContext: {
        primarySubject: '雨夜办公室里的女主和桌面辞职信',
        primaryAction: '女主把辞职信翻面并压住呼吸',
        dramaticQuestion: '辞职信背面的签名是否会暴露真正背叛者？',
        scriptExcerpt: '雨夜办公室，女主发现辞职信背面有一枚湿掉的签名。'
      }
    });

    expect(promptPackage.videoPromptFields.subject).toContain('雨夜办公室里的女主和桌面辞职信');
    expect(promptPackage.videoPromptFields.action).toContain('女主把辞职信翻面并压住呼吸');
    expect(promptPackage.videoPromptFields.environment).toContain('雨夜办公室');
    expect(promptPackage.chinesePrompt).toContain('可见变化：辞职信背面的签名是否会暴露真正背叛者？');
    expect(promptPackage.chinesePrompt).toContain('剧本依据：雨夜办公室，女主发现辞职信背面有一枚湿掉的签名。');
  });

  it('compiles a structured Blender previz contract for the selected shot', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'Seedance',
      shotContext: {
        primarySubject: '门前人物与门把手',
        primaryAction: '角色在门把手前停顿并压住呼吸',
        dramaticQuestion: '角色是否会在触碰门把手前暴露真实意图？',
        scriptExcerpt: '门把手前的停顿是本镜头的戏剧证据。'
      }
    });

    expect(promptPackage.blenderPreviz).toMatchObject({
      coordinateSystem: 'blender_default',
      unit: 'meter',
      validationStatus: 'ready_for_manual_previz'
    });
    expect(promptPackage.blenderPreviz.originDefinition).toContain('主要表演区');
    expect(promptPackage.blenderPreviz.sceneObjects.join(' ')).toContain('门前人物与门把手');
    expect(promptPackage.blenderPreviz.cameras.join(' ')).toContain(sampleShotPackage.sections.cameraPlan.content);
    expect(promptPackage.blenderPreviz.lights.join(' ')).toContain(sampleShotPackage.sections.lightingPlan.content);
    expect(promptPackage.blenderPreviz.keyframes).toEqual(
      expect.arrayContaining([
        expect.stringContaining('Frame 001'),
        expect.stringContaining('Frame 050'),
        expect.stringContaining('Frame 100')
      ])
    );
    expect(promptPackage.chinesePrompt).toContain('【Blender预演合同】');
    expect(promptPackage.chinesePrompt).toContain('coordinate_system: blender_default');
    expect(promptPackage.chinesePrompt).toContain('validation_status: ready_for_manual_previz');
  });

  it('runs QA for Blender executable prompt packages', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'Seedance',
      shotContext: {
        primarySubject: '门前人物与门把手',
        primaryAction: '角色在门把手前停顿并压住呼吸',
        dramaticQuestion: '角色是否会在触碰门把手前暴露真实意图？',
        scriptExcerpt: '门把手前的停顿是本镜头的戏剧证据。'
      }
    });
    const qaReport = runPromptPackageQa(promptPackage);

    expect(qaReport.status).toBe('passed');
    expect(qaReport.targetType).toBe('prompt_package');
    expect(qaReport.targetId).toBe(promptPackage.promptPackageId);
    expect(qaReport.checks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ruleCode: 'blender_executable',
          result: 'pass',
          severity: 'low'
        })
      ])
    );
  });

  it('fails QA instead of throwing when Blender previz is missing', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'Seedance'
    });
    const { blenderPreviz: _omittedBlenderPreviz, ...promptPackageWithoutBlenderPreviz } = promptPackage;
    const qaReport = runPromptPackageQa(promptPackageWithoutBlenderPreviz as typeof promptPackage);

    expect(qaReport.status).toBe('failed');
    expect(qaReport.checks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ruleCode: 'blender_executable',
          result: 'fail',
          severity: 'blocking',
          evidence: 'Blender previz contract is missing'
        })
      ])
    );
  });

  it('fails QA when the video model execution package is missing', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'Seedance'
    });
    const qaReport = runPromptPackageQa({
      ...promptPackage,
      chinesePrompt: promptPackage.chinesePrompt.replace(/【视频模型执行包】[\s\S]*?\n\n声音：/, '声音：')
    });

    expect(qaReport.status).toBe('failed');
    expect(qaReport.checks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ruleCode: 'video_model_execution_package',
          result: 'fail',
          severity: 'blocking'
        })
      ])
    );
  });

  it('fails QA when required final prompt fields are missing', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'Seedance'
    });
    const qaReport = runPromptPackageQa({
      ...promptPackage,
      videoPromptFields: {
        ...promptPackage.videoPromptFields,
        subject: ''
      }
    });

    expect(qaReport.status).toBe('failed');
    expect(qaReport.checks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ruleCode: 'video_prompt_fields_complete',
          result: 'fail',
          severity: 'blocking',
          evidence: expect.stringContaining('Subject / 主体')
        })
      ])
    );
  });

  it('warns when final prompt fields are too vague to execute', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'Seedance'
    });
    const qaReport = runPromptPackageQa({
      ...promptPackage,
      videoPromptFields: {
        ...promptPackage.videoPromptFields,
        subject: '电影感画面',
        action: '氛围感',
        camera: '高级运镜'
      }
    });

    expect(qaReport.status).toBe('warning');
    expect(qaReport.checks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ruleCode: 'video_prompt_fields_specific',
          result: 'warning',
          severity: 'medium',
          evidence: expect.stringContaining('Subject / 主体')
        })
      ])
    );
  });

  it('compiles stable prompt variants for common video model formats', () => {
    const promptPackage = compilePromptPackage(sampleShotPackage, {
      targetModelName: 'Kling',
      targetFormats: ['general', 'runway', 'kling', 'pika', 'sora', 'midjourney_video', 'custom']
    });

    expect(promptPackage.modelFormats.map((format) => format.format)).toEqual([
      'general',
      'runway',
      'kling',
      'pika',
      'sora',
      'midjourney_video',
      'custom'
    ]);
    expect(promptPackage.modelFormats.find((format) => format.format === 'kling')?.prompt).toContain('Kling 风格');
    expect(promptPackage.modelFormats.find((format) => format.format === 'sora')?.prompt).toContain('Sora 风格');
    expect(promptPackage.modelFormats.find((format) => format.format === 'midjourney_video')?.prompt).toContain(
      'Midjourney 视频风格'
    );
    expect(promptPackage.modelFormats.find((format) => format.format === 'custom')?.prompt).toContain('自定义模型风格');
  });
});
