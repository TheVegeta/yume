# yume-server

High-performance TypeScript HTTP framework on top of [uWebSockets.js](https://github.com/uNetworking/uWebSockets.js), with Express-like routing and middleware API.

## Install

```bash
npm install yume-server uWebSockets.js
```

## Quick start

```ts
import { createApp } from "yume-server";

const app = createApp();

app.use((req, res, next) => {
  console.log(req.method, req.path);
  next();
});

app.get("/hello/:name", (req, res) => {
  res.json({ hello: req.params.name });
});

app.listen(3000, () => {
  console.log("listening on http://localhost:3000");
});
```

## Benchmark

Settings: `autocannon`, duration 15s, timeout 8s, concurrency 64/256/512.
Routes tested:

- `GET /` -> empty response
- `GET /user/:id` -> returns `id` param
- `POST /user` -> empty response

### Simple results (requests/sec, higher = better)

#### GET /

| Rank | Framework            | 64 conn | 256 conn | 512 conn |
| ---: | -------------------- | ------: | -------: | -------: |
|    1 | node:http (raw)      |   21.6k |    20.3k |    20.0k |
|    2 | yume-server (this)   |   20.9k |    19.9k |    19.6k |
|    3 | uWebSockets.js (raw) |   20.2k |    18.8k |    18.7k |
|    4 | fastify              |   17.9k |    17.2k |    17.2k |
|    5 | express              |   11.4k |    11.3k |    11.0k |

#### GET /user/:id

| Rank | Framework            | 64 conn | 256 conn | 512 conn |
| ---: | -------------------- | ------: | -------: | -------: |
|    1 | node:http (raw)      |   20.5k |    19.5k |    17.9k |
|    2 | yume-server (this)   |   20.0k |    19.4k |    19.1k |
|    3 | uWebSockets.js (raw) |   19.1k |    17.9k |    17.8k |
|    4 | fastify              |   17.2k |    16.4k |    17.0k |
|    5 | express              |   10.6k |    10.5k |    10.3k |

#### POST /user

| Rank | Framework            | 64 conn | 256 conn | 512 conn |
| ---: | -------------------- | ------: | -------: | -------: |
|    1 | node:http (raw)      |   21.8k |    20.3k |    19.2k |
|    2 | yume-server (this)   |   21.0k |    20.2k |    19.6k |
|    3 | uWebSockets.js (raw) |   20.2k |    18.9k |    18.6k |
|    4 | fastify              |   17.9k |    16.8k |    17.5k |
|    5 | express              |   11.2k |    11.1k |    10.9k |

### What this means (plain language)

- yume-server is close to raw node:http and raw uWebSockets.js, and clearly faster than express and fastify.
- Raw servers are usually fastest because they do less work. yume-server adds routing/middleware convenience while staying near raw speed.

Re-run benchmark:

```bash
cd benchmark
npm install
npm run bench
```

## Notes

- Routing/middleware patterns inspired by Express.
- Body parsing not included (add your own middleware).
- API surface is minimal by design for speed.
