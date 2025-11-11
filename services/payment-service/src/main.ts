import express from 'express';
import helmet from 'helmet';
import pino from 'pino';
import pinoHttp from 'pino-http';

const serviceName = 'payment-service';
const port = Number(process.env.PORT || 3005);

const logger = pino({ name: serviceName, level: process.env.LOG_LEVEL || 'info' });
const app = express();

app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(pinoHttp({ logger }));

app.get('/health', (_req, res) => res.status(200).send('ok'));
app.get('/readiness', (_req, res) => res.status(200).send('ready'));

type Payment = { id: string; orderId: string; amount: number; status: 'authorized'|'captured'|'failed' };
const payments: Record<string, Payment> = {};

app.get('/', (_req, res) => res.json({ service: serviceName, status: 'running' }));

app.post('/payments/authorize', (req, res) => {
  const id = `${Date.now()}`;
  const payment: Payment = { id, orderId: req.body.orderId, amount: Number(req.body.amount || 0), status: 'authorized' };
  payments[id] = payment;
  res.status(201).json(payment);
});

app.post('/payments/:id/capture', (req, res) => {
  const p = payments[req.params.id];
  if (!p) return res.status(404).send('Not found');
  p.status = 'captured';
  res.json(p);
});

app.listen(port, () => {
  logger.info({ port }, `${serviceName} listening`);
});


