const { createApp } = require("../dist");
const app = createApp();
app.get("/", (req, res) => res.status(200).send(""));
app.get("/user/:id", (req, res) => res.status(200).send(req.params.id));
app.post("/user", (req, res) => res.status(200).send(""));
app.listen(3003, () => console.log("yume-server :3003"));
