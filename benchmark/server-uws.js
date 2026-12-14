const uWS = require("uWebSockets.js");

const port = 3004;
const app = uWS.App();

app.get("/", (res) => {
  res.end("");
});

app.get("/user/:id", (res, req) => {
  res.end(req.getParameter(0));
});

app.post("/user", (res) => {
  res.end("");
});

app.listen(port, (token) => {
  if (token) console.log("uws :" + port);
  else console.error("uws failed to listen");
});
