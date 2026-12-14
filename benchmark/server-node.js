const http = require('http');

const server = http.createServer((req, res) => {
  const url = req.url || '/';
  if (req.method === 'GET' && url === '/') {
    res.statusCode = 200;
    res.end('');
    return;
  }
  if (req.method === 'POST' && url === '/user') {
    res.statusCode = 200;
    res.end('');
    return;
  }
  if (req.method === 'GET' && url.startsWith('/user/')) {
    const id = url.slice('/user/'.length).split('?')[0];
    res.statusCode = 200;
    res.end(id);
    return;
  }
  res.statusCode = 404;
  res.end('Not Found');
});

server.listen(3005, () => console.log('node :3005'));
