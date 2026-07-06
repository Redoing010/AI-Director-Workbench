import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { AnalysisResultRepository } from '../repositories/analysis-results';

export async function analysisResultRoutes(app: FastifyInstance, repo: AnalysisResultRepository) {
  app.get('/api/projects/:projectId/analysis-results', async (request) => {
    const params = z.object({ projectId: z.string().min(1) }).parse(request.params);
    const query = z.object({ workspaceId: z.string().min(1) }).parse(request.query);

    return repo.list({
      workspaceId: query.workspaceId,
      projectId: params.projectId
    });
  });
}
