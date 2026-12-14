const { spawn } = require("child_process");
const autocannon = require("autocannon");

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function runTest(url, opts = {}, connections = 64) {
  return new Promise((resolve, reject) => {
    autocannon(
      { url, duration: 15, connections, timeout: 8, ...opts },
      (err, res) => {
        if (err) return reject(err);
        resolve(res);
      },
    );
  });
}

function fmt(n) {
  if (!n || n < 0) return "-";
  if (n >= 1000) return (n / 1000).toFixed(1) + "k";
  return String(Math.round(n));
}

(async () => {
  const servers = [
    {
      name: "node:http (raw)",
      cmd: "node",
      args: ["server-node.js"],
      port: 3005,
    },
    { name: "express", cmd: "node", args: ["server-express.js"], port: 3001 },
    { name: "fastify", cmd: "node", args: ["server-fastify.js"], port: 3002 },
    {
      name: "yume-server",
      cmd: "node",
      args: ["server-yume-server.js"],
      port: 3003,
    },
    {
      name: "uWebSockets.js (raw)",
      cmd: "node",
      args: ["server-uws.js"],
      port: 3004,
    },
  ];
  const concurrencies = [64, 256, 512];
  const routes = [
    { label: "GET /", method: "GET", path: "/" },
    { label: "GET /user/:id", method: "GET", path: "/user/123" },
    { label: "POST /user", method: "POST", path: "/user" },
  ];

  const all = {};

  for (const s of servers) {
    console.log("\n=== " + s.name + " ===");
    const p = spawn(s.cmd, s.args, { stdio: "inherit" });
    await sleep(1500);
    all[s.name] = {};
    try {
      for (const c of concurrencies) {
        console.log("\n-- concurrency " + c + " --");
        all[s.name][c] = {};
        for (const route of routes) {
          const r = await runTest(
            `http://localhost:${s.port}${route.path}`,
            route.method === "POST" ? { method: "POST" } : {},
            c,
          );
          const avg = Math.round(r.requests.average);
          all[s.name][c][route.label] = avg;
          console.log(`${route.label} req/s: ${avg}`);
        }
      }
    } catch (e) {
      console.error("err", e && e.message ? e.message : e);
    }
    p.kill();
    await sleep(500);
  }

  console.log("\n\n## Simple table (requests/sec, higher = better)\n");
  console.log("Sorted fastest to slowest by 256-connections result.\n");
  console.log(
    "| Rank | Framework | Test | 64 connections | 256 connections | 512 connections |",
  );
  console.log("|---:|---|---|---:|---:|---:|");
  for (const route of routes) {
    const rows = servers
      .map((s) => {
        const v64 =
          all[s.name] && all[s.name][64] ? all[s.name][64][route.label] : 0;
        const v256 =
          all[s.name] && all[s.name][256] ? all[s.name][256][route.label] : 0;
        const v512 =
          all[s.name] && all[s.name][512] ? all[s.name][512][route.label] : 0;
        return { name: s.name, v64, v256, v512 };
      })
      .sort((a, b) => b.v256 - a.v256);
    rows.forEach((r, i) => {
      console.log(
        `| ${i + 1} | ${r.name} | ${route.label} | ${fmt(r.v64)} | ${fmt(r.v256)} | ${fmt(r.v512)} |`,
      );
    });
  }

  console.log("\n## Fastest in each test\n");
  console.log("| Connections | Test | Fastest | Result |");
  console.log("|---:|---|---|---:|");
  for (const c of concurrencies) {
    for (const route of routes) {
      let bestName = "";
      let bestVal = -1;
      for (const s of servers) {
        const v =
          all[s.name] && all[s.name][c] ? all[s.name][c][route.label] : 0;
        if (v > bestVal) {
          bestVal = v;
          bestName = s.name;
        }
      }
      console.log(
        `| ${c} | ${route.label} | ${bestName} | ${fmt(bestVal)} req/s |`,
      );
    }
  }
})();
