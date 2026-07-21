import http from 'http';
import { createServer } from 'http';
import { once } from 'events';

const server = createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
  } else if (req.url === '/orders') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify([{ id: 1, item: 'widget', amount: 10 }]));
  } else if (req.url === '/orders?fail=true') {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'simulated order failure' }));
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'not found' }));
  }
});

server.listen(3002, '127.0.0.1', async () => {
  const req = http.get('http://127.0.0.1:3002/health', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log(JSON.stringify({ statusCode: res.statusCode, body: JSON.parse(data) }));
      server.close();
    });
  });
  req.on('error', err => {
    console.error(err.message);
    server.close();
    process.exitCode = 1;
  });
});
