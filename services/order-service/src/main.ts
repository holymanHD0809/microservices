import express from 'express';
import helmet from 'helmet';
import pino from 'pino';
import pinoHttp from 'pino-http';

const serviceName = 'order-service';
const port = Number(process.env.PORT || 3004);

const logger = pino({ name: serviceName, level: process.env.LOG_LEVEL || 'info' });
const app = express();

app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(pinoHttp({ logger }));

app.get('/health', (_req, res) => res.status(200).send('ok'));
app.get('/readiness', (_req, res) => res.status(200).send('ready'));

type Order = { id: string; userId: string; items: Array<{ productId: string; qty: number }>; status: 'created'|'paid'|'cancelled' };
const orders: Record<string, Order> = {};

app.get('/', (_req, res) => res.json({ service: serviceName, status: 'running' }));

app.post('/orders', (req, res) => {
  const id = `${Date.now()}`;
  const order: Order = { id, userId: req.body.userId, items: req.body.items || [], status: 'created' };
  orders[id] = order;
  res.status(201).json(order);
});

app.get('/orders/:id', (req, res) => {
  const order = orders[req.params.id];
  if (!order) return res.status(404).send('Not found');
  res.json(order);
});

app.post('/orders/:id/cancel', (req, res) => {
  const order = orders[req.params.id];
  if (!order) return res.status(404).send('Not found');
  order.status = 'cancelled';
  res.json(order);
});

app.listen(port, () => {
  logger.info({ port }, `${serviceName} listening`);
});


