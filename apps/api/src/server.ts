import cors from '@fastify/cors';
import Fastify from 'fastify';
import { MemoryProjectRepository } from './repositories/projects';
import { healthRoutes } from './routes/health';
import { projectRoutes } from './routes/projects';

export type ServerOptions = {
  useMemoryStore?: boolean;
};

export function createServer(_options: ServerOptions = {}) {
  const app = Fastify({ logger: false });
  const projectRepo = new MemoryProjectRepository();

  app.register(cors, { origin: true });
  app.register(healthRoutes);
  app.register(async (scoped) => {
    await projectRoutes(scoped, projectRepo);
  });

  return app;
}
