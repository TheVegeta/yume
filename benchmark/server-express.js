const express = require("express");
const app = express();
app.get("/", (req, res) => res.status(200).send(""));
app.get("/user/:id", (req, res) => res.status(200).send(req.params.id));
app.post("/user", (req, res) => res.status(200).send(""));
app.listen(3001, () => console.log("express :3001"));
