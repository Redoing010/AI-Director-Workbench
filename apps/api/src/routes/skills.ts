import { evaluateSkillQuality } from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { SkillRepository } from '../repositories/skills';

const SkillKnowledgePayloadSchema = {
  applicableScenes: z.array(z.string().min(1)).optional(),
  inputRequirements: z.array(z.string().min(1)).optional(),
  analysisMethods: z.array(z.string().min(1)).optional(),
  outputFormats: z.array(z.string().min(1)).optional(),
  promptTemplate: z.string().min(1).optional(),
  qualityStandards: z.array(z.string().min(1)).optional(),
  negativeExamples: z.array(z.string().min(1)).optional()
};

const CreateSkillSchema = z.object({
  workspaceId: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  description: z.string().min(1),
  prompt: z.string().min(1),
  ...SkillKnowledgePayloadSchema,
  createdBy: z.string().min(1)
});

const UpdateSkillSchema = z.object({
  name: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  prompt: z.string().min(1).optional(),
  ...SkillKnowledgePayloadSchema,
  status: z.enum(['active', 'archived']).optional()
});

const BindSkillSchema = z.object({
  workspaceId: z.string().min(1),
  skillId: z.string().min(1),
  targetType: z.enum(['project', 'scene', 'shot']),
  targetId: z.string().min(1),
  createdBy: z.string().min(1)
});

const EvaluateSkillSchema = z.object({
  sampleInput: z.string().min(1).optional()
});

const ListSkillQuerySchema = z.object({
  workspaceId: z.string().optional(),
  q: z.string().optional(),
  category: z.string().optional(),
  status: z.enum(['active', 'archived']).optional()
});

const ListSkillBindingQuerySchema = z.object({
  workspaceId: z.string().optional(),
  skillId: z.string().optional(),
  targetType: z.enum(['project', 'scene', 'shot']).optional(),
  targetId: z.string().optional()
});

export async function skillRoutes(app: FastifyInstance, repo: SkillRepository) {
  app.get('/api/skills', async (request) => {
    const query = ListSkillQuerySchema.parse(request.query);
    return repo.list(query);
  });

  app.post('/api/skills', async (request, reply) => {
    const input = CreateSkillSchema.parse(request.body);
    return reply.code(201).send(repo.create(input));
  });

  app.patch('/api/skills/:skillId', async (request, reply) => {
    const params = z.object({ skillId: z.string() }).parse(request.params);
    const input = UpdateSkillSchema.parse(request.body);
    const updated = repo.update(params.skillId, input);

    if (!updated) {
      return reply.code(404).send({ error: 'skill_not_found' });
    }

    return updated;
  });

  app.get('/api/skills/:skillId/versions', async (request, reply) => {
    const params = z.object({ skillId: z.string() }).parse(request.params);
    const skill = repo.get(params.skillId);

    if (!skill) {
      return reply.code(404).send({ error: 'skill_not_found' });
    }

    return repo.listVersions(params.skillId);
  });

  app.post('/api/skills/:skillId/evaluate', async (request, reply) => {
    const params = z.object({ skillId: z.string() }).parse(request.params);
    const input = EvaluateSkillSchema.parse(request.body ?? {});
    const skill = repo.get(params.skillId);

    if (!skill) {
      return reply.code(404).send({ error: 'skill_not_found' });
    }

    const evaluation = evaluateSkillQuality(
      input.sampleInput !== undefined
        ? {
            skill,
            sampleInput: input.sampleInput
          }
        : {
            skill
          }
    );

    return reply.code(200).send({
      skillId: skill.skillId,
      ...evaluation,
      optimizedSkillVersion: {
        ...evaluation.optimizedSkillVersion,
        version: skill.version + 1
      }
    });
  });

  app.post('/api/skills/:skillId/optimize', async (request, reply) => {
    const params = z.object({ skillId: z.string() }).parse(request.params);
    const input = EvaluateSkillSchema.parse(request.body ?? {});
    const skill = repo.get(params.skillId);

    if (!skill) {
      return reply.code(404).send({ error: 'skill_not_found' });
    }

    const evaluation = evaluateSkillQuality(
      input.sampleInput !== undefined
        ? {
            skill,
            sampleInput: input.sampleInput
          }
        : {
            skill
          }
    );

    const updated = repo.update(
      skill.skillId,
      {
        description: evaluation.optimizedSkillVersion.description,
        prompt: evaluation.optimizedSkillVersion.prompt,
        applicableScenes: evaluation.optimizedSkillVersion.applicableScenes,
        inputRequirements: evaluation.optimizedSkillVersion.inputRequirements,
        analysisMethods: evaluation.optimizedSkillVersion.analysisMethods,
        outputFormats: evaluation.optimizedSkillVersion.outputFormats,
        promptTemplate: evaluation.optimizedSkillVersion.promptTemplate,
        qualityStandards: evaluation.optimizedSkillVersion.qualityStandards,
        negativeExamples: evaluation.optimizedSkillVersion.negativeExamples,
        status: 'active'
      },
      'optimized'
    );
    const skillVersion = updated ? repo.latestVersion(updated.skillId) : null;

    return reply.code(200).send({
      skill: updated,
      skillVersion,
      evaluation
    });
  });

  app.post('/api/projects/:projectId/skill-bindings', async (request, reply) => {
    const params = z.object({ projectId: z.string() }).parse(request.params);
    const input = BindSkillSchema.parse(request.body);
    return reply.code(201).send(repo.bind({ ...input, projectId: params.projectId }));
  });

  app.get('/api/projects/:projectId/skill-bindings', async (request) => {
    const params = z.object({ projectId: z.string() }).parse(request.params);
    const query = ListSkillBindingQuerySchema.parse(request.query);
    return repo.listBindings({ ...query, projectId: params.projectId });
  });

  app.delete('/api/skill-bindings/:bindingId', async (request, reply) => {
    const params = z.object({ bindingId: z.string() }).parse(request.params);
    const deleted = repo.deleteBinding(params.bindingId);

    if (!deleted) {
      return reply.code(404).send({ error: 'skill_binding_not_found' });
    }

    return reply.code(204).send();
  });
}
