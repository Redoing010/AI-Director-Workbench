import { createServer } from './server';

const port = Number(process.env.API_PORT ?? 4000);
const dataDir = process.env.AIDIR_DATA_DIR;
const app = createServer(dataDir ? { dataDir } : {});

await app.listen({ port, host: '0.0.0.0' });
