import express from 'express';
import helmet from 'helmet';
import pino from 'pino';
import pinoHttp from 'pino-http';

const serviceName = 'notification-service';
const port = Number(process.env.PORT || 3006);

const logger = pino({ name: serviceName, level: process.env.LOG_LEVEL || 'info' });
const app = express();

app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(pinoHttp({ logger }));

app.get('/health', (_req, res) => res.status(200).send('ok'));
app.get('/readiness', (_req, res) => res.status(200).send('ready'));

app.get('/', (_req, res) => res.json({ service: serviceName, status: 'running' }));

app.post('/notifications/email', (req, res) => {
  res.status(202).json({ status: 'queued', to: req.body.to, subject: req.body.subject });
});

app.post('/notifications/sms', (req, res) => {
  res.status(202).json({ status: 'queued', to: req.body.to, text: req.body.text });
});

app.listen(port, () => {
  logger.info({ port }, `${serviceName} listening`);
});


