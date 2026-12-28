import { createServer } from 'node:http';
import pg from 'pg';

const database = new pg.Pool({ connectionString: process.env.DATABASE_URL });

await database.query('CREATE TABLE IF NOT EXISTS visits (at timestamptz DEFAULT now())');

const server = createServer(async (request, response) => {
  if (request.url === '/crash') process.exit(1);
  if (request.url !== '/') return response.writeHead(404).end();

  await database.query('INSERT INTO visits DEFAULT VALUES');
  const { rows } = await database.query('SELECT count(*) FROM visits');

  response.end(`Visits: ${rows[0].count}\n`);
});

server.listen(3000, () => console.log('Counter is running on port 3000'));
