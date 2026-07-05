import cors from '@fastify/cors';
import Fastify from 'fastify';
import { MemoryGenerationRunRepository } from './repositories/generation-runs';
import { MemoryJobRepository } from './repositories/jobs';
import { MemoryProjectRepository } from './repositories/projects';
import { MemoryScriptRepository } from './repositories/scripts';
import { healthRoutes } from './routes/health';
import { jobRoutes } from './routes/jobs';
import { packageRoutes } from './routes/packages';
import { projectRoutes } from './routes/projects';
import { scriptRoutes } from './routes/scripts';

export type ServerOptions = {
  useMemoryStore?: boolean;
};

export function createServer(_options: ServerOptions = {}) {
  const app = Fastify({ logger: false });
  const projectRepo = new MemoryProjectRepository();
  const scriptRepo = new MemoryScriptRepository();
  const generationRunRepo = new MemoryGenerationRunRepository();
  const jobRepo = new MemoryJobRepository();

  app.register(cors, { origin: true });
  app.register(healthRoutes);
  app.register(async (scoped) => {
    await projectRoutes(scoped, projectRepo);
    await scriptRoutes(scoped, scriptRepo);
    await packageRoutes(scoped, jobRepo, generationRunRepo);
    await jobRoutes(scoped, jobRepo);
  });

  return app;
}
