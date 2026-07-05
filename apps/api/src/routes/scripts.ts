import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { MemoryScriptRepository } from '../repositories/scripts';

const ImportScriptSchema = z.object({
  projectId: z.string(),
  title: z.string(),
  sourceFormat: z.enum(['plain_text', 'fountain', 'docx', 'pdf', 'final_draft']),
  canonicalText: z.string().min(1)
});

export async function scriptRoutes(app: FastifyInstance, repo: MemoryScriptRepository) {
  app.post('/api/scripts/import', async (request, reply) => {
    const input = ImportScriptSchema.parse(request.body);
    const script = repo.create(input);

    return reply.code(201).send(script);
  });

  app.post('/api/scripts/:scriptId/parse', async (request, reply) => {
    const params = z.object({ scriptId: z.string() }).parse(request.params);
    const parsed = repo.parse(params.scriptId);

    if (!parsed) {
      return reply.code(404).send({ error: 'script_not_found' });
    }

    return parsed;
  });
}
