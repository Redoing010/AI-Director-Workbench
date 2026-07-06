import { InputContentSchema } from '@aidir/core';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { InputContentRepository } from '../repositories/input-contents';

const CreateInputContentSchema = InputContentSchema.omit({
  inputContentId: true,
  projectId: true,
  analysisStatus: true,
  createdAt: true,
  updatedAt: true
}).extend({
  metadata: InputContentSchema.shape.metadata.default({})
});

export async function inputContentRoutes(app: FastifyInstance, repo: InputContentRepository) {
  app.post('/api/projects/:projectId/input-contents', async (request, reply) => {
    const params = z.object({ projectId: z.string().min(1) }).parse(request.params);
    const input = CreateInputContentSchema.parse(request.body);
    const inputContent = repo.create({
      ...input,
      projectId: params.projectId
    });

    return reply.code(201).send(inputContent);
  });

  app.get('/api/projects/:projectId/input-contents', async (request) => {
    const params = z.object({ projectId: z.string().min(1) }).parse(request.params);
    const query = z.object({ workspaceId: z.string().min(1) }).parse(request.query);

    return repo.list({
      workspaceId: query.workspaceId,
      projectId: params.projectId
    });
  });
}
