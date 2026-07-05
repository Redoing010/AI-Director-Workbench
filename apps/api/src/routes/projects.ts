import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { MemoryProjectRepository } from '../repositories/projects';

const CreateProjectSchema = z.object({
  workspaceId: z.string().min(1),
  title: z.string().min(1),
  logline: z.string().default('')
});

export async function projectRoutes(app: FastifyInstance, repo: MemoryProjectRepository) {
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
}
