import express from "express";
import helmet from "helmet";
import pino from "pino";
import pinoHttp from "pino-http";

const serviceName = "user-service";
const port = Number(process.env.PORT || 3001);

const logger = pino({
  name: serviceName,
  level: process.env.LOG_LEVEL || "info",
});
const app = express();

app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(pinoHttp({ logger }));

app.get("/health", (_req, res) => res.status(200).send("ok"));
app.get("/readiness", (_req, res) => res.status(200).send("ready"));

type User = { id: string; email: string; name?: string };
const users: Record<string, User> = {};

app.get("/", (_req, res) =>
  res.json({ service: serviceName, status: "running" })
);

app.get("/users", (_req, res) => {
  res.json(Object.values(users));
});

app.post("/users", (req, res) => {
  const id = `${Date.now()}`;
  const user: User = { id, email: req.body.email, name: req.body.name };
  users[id] = user;
  res.status(201).json(user);
});

app.get("/users/:id", (req, res) => {
  const user = users[req.params.id];
  if (!user) return res.status(404).send("Not found");
  res.json(user);
});

app.put("/users/:id", (req, res) => {
  const user = users[req.params.id];
  if (!user) return res.status(404).send("Not found");
  users[req.params.id] = { ...user, ...req.body };
  res.json(users[req.params.id]);
});

app.delete("/users/:id", (req, res) => {
  if (!users[req.params.id]) return res.status(404).send("Not found");
  delete users[req.params.id];
  res.status(204).send();
});

app.listen(port, () => {
  logger.info({ port }, `${serviceName} listening`);
});
