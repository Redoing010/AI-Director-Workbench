import { GeneratedPromptSchema } from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { GeneratedPromptRepository } from '../repositories/generated-prompts';

const CreateGeneratedPromptSchema = GeneratedPromptSchema.omit({
  generatedPromptId: true,
  projectId: true,
  createdAt: true
}).extend({
  modelFormats: GeneratedPromptSchema.shape.modelFormats.default([]),
  qaStatus: GeneratedPromptSchema.shape.qaStatus.default('pending'),
  qaReportId: GeneratedPromptSchema.shape.qaReportId.default(null),
  qaSummary: GeneratedPromptSchema.shape.qaSummary.default([]),
  deliveryStatus: GeneratedPromptSchema.shape.deliveryStatus.optional()
});

function deriveDeliveryStatus(input: {
  qaStatus: z.infer<typeof GeneratedPromptSchema.shape.qaStatus>;
  deliveryStatus?: z.infer<typeof GeneratedPromptSchema.shape.deliveryStatus> | undefined;
}) {
  return input.deliveryStatus ?? (input.qaStatus === 'passed' ? 'final' : 'draft');
}

export async function generatedPromptRoutes(app: FastifyInstance, repo: GeneratedPromptRepository) {
  app.post('/api/projects/:projectId/generated-prompts', async (request, reply) => {
    const params = z.object({ projectId: z.string().min(1) }).parse(request.params);
    const input = CreateGeneratedPromptSchema.parse(request.body);
    const generatedPrompt = await repo.create({
      ...input,
      deliveryStatus: deriveDeliveryStatus(input),
      projectId: params.projectId
    });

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
}
