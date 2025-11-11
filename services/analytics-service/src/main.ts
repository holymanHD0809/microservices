import express from "express";
import helmet from "helmet";
import pino from "pino";
import pinoHttp from "pino-http";

const serviceName = "analytics-service";
const port = Number(process.env.PORT || 3007);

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

type Event = { id: string; type: string; payload: any };
const events: Record<string, Event> = {};

app.get("/", (_req, res) =>
  res.json({ service: serviceName, status: "running" })
);

app.post("/events", (req, res) => {
  const id = `${Date.now()}`;
  const ev: Event = { id, type: req.body.type, payload: req.body.payload };
  events[id] = ev;
  res.status(201).json(ev);
});

app.get("/events", (_req, res) => {
  res.json(Object.values(events));
});

app.listen(port, () => {
  logger.info({ port }, `${serviceName} listening`);
});
