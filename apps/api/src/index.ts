import { createServer } from './server';

const port = Number(process.env.API_PORT ?? 4000);
const app = createServer();

await app.listen({ port, host: '0.0.0.0' });
