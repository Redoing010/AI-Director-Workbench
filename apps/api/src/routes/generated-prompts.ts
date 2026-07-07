import { GeneratedPromptSchema } from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { GeneratedPromptRepository } from '../repositories/generated-prompts';

const CreateGeneratedPromptSchema = GeneratedPromptSchema.omit({
  generatedPromptId: true,
  projectId: true,
  createdAt: true
}).extend({
  modelPromptPackageId: z.string().nullable().optional(),
  finalPrompt: z.string().optional(),
  negativePrompt: z.string().nullable().optional(),
  promptStructure: z.record(z.unknown()).optional(),
  qualityWarnings: z.array(z.string()).optional(),
  exportedAt: z.string().nullable().optional(),
  modelFormats: GeneratedPromptSchema.shape.modelFormats.default([]),
  qaStatus: GeneratedPromptSchema.shape.qaStatus.default('pending'),
  qaReportId: GeneratedPromptSchema.shape.qaReportId.default(null),
  qaSummary: GeneratedPromptSchema.shape.qaSummary.default([]),
  deliveryStatus: GeneratedPromptSchema.shape.deliveryStatus.optional()
});

const CreateGeneratedPromptAliasSchema = CreateGeneratedPromptSchema.extend({
  projectId: z.string().min(1)
});

function deriveDeliveryStatus(input: {
  qaStatus: z.infer<typeof GeneratedPromptSchema.shape.qaStatus>;
  deliveryStatus?: z.infer<typeof GeneratedPromptSchema.shape.deliveryStatus> | undefined;
}) {
  return input.deliveryStatus ?? (input.qaStatus === 'passed' ? 'final' : 'draft');
}

function withGeneratedPromptDefaults<
  T extends z.infer<typeof CreateGeneratedPromptAliasSchema> | z.infer<typeof CreateGeneratedPromptSchema>
>(input: T) {
  return {
    ...input,
    modelPromptPackageId: input.modelPromptPackageId ?? null,
    finalPrompt: input.finalPrompt ?? input.chinesePrompt,
    negativePrompt: input.negativePrompt ?? null,
    promptStructure: input.promptStructure ?? {},
    qualityWarnings: input.qualityWarnings ?? [],
    exportedAt: input.exportedAt ?? null,
    deliveryStatus: deriveDeliveryStatus(input)
  };
}

export async function generatedPromptRoutes(app: FastifyInstance, repo: GeneratedPromptRepository) {
  app.post('/api/projects/:projectId/generated-prompts', async (request, reply) => {
    const params = z.object({ projectId: z.string().min(1) }).parse(request.params);
    const input = CreateGeneratedPromptSchema.parse(request.body);
    const generatedPrompt = await repo.create({
      ...withGeneratedPromptDefaults(input),
      projectId: params.projectId
    });

    return reply.code(201).send(generatedPrompt);
  });

  app.post('/api/generated-prompts', async (request, reply) => {
    const input = CreateGeneratedPromptAliasSchema.parse(request.body);
    const generatedPrompt = await repo.create(withGeneratedPromptDefaults(input));

    return reply.code(201).send(generatedPrompt);
  });

  app.get('/api/projects/:projectId/generated-prompts', async (request) => {
    const params = z.object({ projectId: z.string().min(1) }).parse(request.params);
    const query = z.object({ workspaceId: z.string().min(1) }).parse(request.query);

    return await repo.list({
      workspaceId: query.workspaceId,
      projectId: params.projectId
    });
  });

  app.get('/api/projects/:projectId/shots/:shotId/generated-prompts', async (request) => {
    const params = z
      .object({
        projectId: z.string().min(1),
        shotId: z.string().min(1)
      })
      .parse(request.params);

    return await repo.listByShot(params.projectId, params.shotId);
  });
}
