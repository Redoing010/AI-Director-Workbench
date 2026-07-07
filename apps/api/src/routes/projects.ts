import type { FastifyInstance } from 'fastify';
import { buildDefaultDirectorWorkspaceShots, buildDirectorShotPackage } from '@aidir/core';
import { z } from 'zod';
import type { ProjectRepository } from '../repositories/projects';
import type { ScriptRepository } from '../repositories/scripts';
import type { ShotPackageRepository } from '../repositories/shot-packages';

const CreateProjectSchema = z.object({
  workspaceId: z.string().min(1),
  title: z.string().min(1),
  logline: z.string().default(''),
  projectType: z.string().min(1).optional(),
  visualStyle: z.string().min(1).optional(),
  targetPlatform: z.string().min(1).optional(),
  videoDuration: z.string().min(1).optional(),
  targetAudience: z.string().min(1).optional(),
  defaultModel: z.string().min(1).optional()
});

export async function projectRoutes(
  app: FastifyInstance,
  repo: ProjectRepository,
  scripts: ScriptRepository,
  shotPackages: ShotPackageRepository
) {
  app.get('/api/projects', async (request) => {
    const query = z.object({ workspaceId: z.string().optional() }).parse(request.query);
    return repo.list(query.workspaceId);
  });

  app.post('/api/projects', async (request, reply) => {
    const input = CreateProjectSchema.parse(request.body);
    const project = repo.create(input);

    return reply.code(201).send(project);
  });

  app.get('/api/projects/:projectId', async (request, reply) => {
    const params = z.object({ projectId: z.string() }).parse(request.params);
    const project = repo.find(params.projectId);

    if (!project) {
      return reply.code(404).send({ error: 'project_not_found' });
    }

    return project;
  });

  app.get('/api/projects/:projectId/shots', async (request, reply) => {
    const params = z.object({ projectId: z.string().min(1) }).parse(request.params);
    const query = z.object({ workspaceId: z.string().min(1) }).parse(request.query);
    const project = repo.find(params.projectId);

    if (!project && params.projectId !== 'project_demo') {
      return reply.code(404).send({ error: 'project_not_found' });
    }

    const parsed = scripts.findLatestParsedByProject(params.projectId);
    const sourceShots = parsed
      ? parsed.shots.map((shot) => {
          const scene = parsed.scenes.find((candidate) => candidate.sceneId === shot.sceneId);
          const sceneNumber = scene?.sceneNumber ?? String(shot.orderIndex + 1);
          const sceneCode = `S${sceneNumber.padStart(2, '0')}`;
          const navLabel = `${sceneCode}-01 ${shot.shotLabel}`;
          const scriptExcerpt = shot.primaryAction;

          return {
            sceneId: shot.sceneId,
            beatId: shot.beatId,
            shotId: shot.shotId,
            navLabel,
            title: navLabel,
            summary: scene?.summary ?? scriptExcerpt,
            scriptExcerpt,
            primaryAction: shot.primaryAction,
            dramaticQuestion: '观众必须看见什么变化？',
            shotProductionPackage: buildDirectorShotPackage({
              packageId: `pkg_${shot.shotId}`,
              shotId: shot.shotId,
              directorAnalysis: `候选镜头 ${shot.shotLabel}：${scriptExcerpt}。观众必须看见动作从意图变成可见证据。`,
              actorBlocking: `表演以气息、视线停顿、手部动作和身体重量变化呈现：${scriptExcerpt}`,
              staging: `围绕 ${shot.primarySubject} 与场景目标建立前景/中景关系，行动方向保持 ${shot.screenDirection}。`,
              cameraPlan: `中近景起幅，摄影机只做一个缓慢推进或跟随动作，停在动作终点：${scriptExcerpt}`,
              lightingPlan: '先按场景真实光源建立主光方向，禁止额外无动机轮廓光。',
              soundPlan: '同期声优先：保留环境底噪、呼吸、衣料和动作触发声，不添加解释性配乐。',
              axisPlan: `轴线状态：${shot.axisStatus}；保持视线目标 ${shot.eyelineTarget} 和银幕方向，不反转空间关系。`
            })
          };
        })
      : buildDefaultDirectorWorkspaceShots();

    return sourceShots.map((shot) => {
      const persistedPackage = shotPackages.findLatest({
        workspaceId: query.workspaceId,
        projectId: params.projectId,
        shotId: shot.shotId
      });

      return {
        workspaceId: query.workspaceId,
        projectId: params.projectId,
        ...shot,
        shotProductionPackage: persistedPackage ?? shot.shotProductionPackage
      };
    });
  });
}
