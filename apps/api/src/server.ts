import cors from '@fastify/cors';
import Fastify from 'fastify';
import { MemoryProjectRepository } from './repositories/projects';
import { MemoryScriptRepository } from './repositories/scripts';
import { healthRoutes } from './routes/health';
import { projectRoutes } from './routes/projects';
import { scriptRoutes } from './routes/scripts';

export type ServerOptions = {
  useMemoryStore?: boolean;
};

export function createServer(_options: ServerOptions = {}) {
  const app = Fastify({ logger: false });
  const projectRepo = new MemoryProjectRepository();
  const scriptRepo = new MemoryScriptRepository();

  app.register(cors, { origin: true });
  app.register(healthRoutes);
  app.register(async (scoped) => {
    await projectRoutes(scoped, projectRepo);
    await scriptRoutes(scoped, scriptRepo);
  });

  return app;
}
