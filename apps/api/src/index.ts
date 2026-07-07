import { createServer } from './server';
import { createRuntimeServerOptions } from './runtime';

const port = Number(process.env.API_PORT ?? 4000);
const runtime = createRuntimeServerOptions(process.env);
const app = createServer(runtime.options);

if (runtime.prisma?.$disconnect) {
  app.addHook('onClose', async () => {
    await runtime.prisma?.$disconnect?.();
  });
}

await app.listen({ port, host: '0.0.0.0' });
