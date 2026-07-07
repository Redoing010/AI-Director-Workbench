import { PromptTemplateSchema } from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { MemoryPromptTemplateRepository } from '../repositories/prompt-templates';

const ListPromptTemplatesQuerySchema = z.object({
  taskType: z.string().optional(),
  targetModelFamily: PromptTemplateSchema.shape.targetModelFamily.optional(),
  status: PromptTemplateSchema.shape.status.optional()
});

export async function promptTemplateRoutes(app: FastifyInstance, repo: MemoryPromptTemplateRepository) {
  app.get('/api/prompt-templates', async (request) => {
    const query = ListPromptTemplatesQuerySchema.parse(request.query);
    return repo.list(query);
  });
}
