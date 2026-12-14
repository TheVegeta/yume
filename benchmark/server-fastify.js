const fastify = require("fastify")();
fastify.get("/", async (req, reply) => {
  reply.code(200).send("");
});
fastify.get("/user/:id", async (req, reply) => {
  reply.code(200).send(req.params.id);
});
fastify.post("/user", async (req, reply) => {
  reply.code(200).send("");
});
fastify.listen({ port: 3002, host: "0.0.0.0" }, () =>
  console.log("fastify :3002"),
);
