import express from 'express';
import helmet from 'helmet';
import pino from 'pino';
import pinoHttp from 'pino-http';

const serviceName = 'cart-service';
const port = Number(process.env.PORT || 3003);

const logger = pino({ name: serviceName, level: process.env.LOG_LEVEL || 'info' });
const app = express();

app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(pinoHttp({ logger }));

app.get('/health', (_req, res) => res.status(200).send('ok'));
app.get('/readiness', (_req, res) => res.status(200).send('ready'));

type CartItem = { productId: string; qty: number };
type Cart = { id: string; userId?: string; items: CartItem[] };
const carts: Record<string, Cart> = {};

app.get('/', (_req, res) => res.json({ service: serviceName, status: 'running' }));

app.post('/carts', (req, res) => {
  const id = `${Date.now()}`;
  const cart: Cart = { id, userId: req.body.userId, items: [] };
  carts[id] = cart;
  res.status(201).json(cart);
});

app.get('/carts/:id', (req, res) => {
  const cart = carts[req.params.id];
  if (!cart) return res.status(404).send('Not found');
  res.json(cart);
});

app.post('/carts/:id/items', (req, res) => {
  const cart = carts[req.params.id];
  if (!cart) return res.status(404).send('Not found');
  const item: CartItem = { productId: req.body.productId, qty: Number(req.body.qty || 1) };
  cart.items.push(item);
  res.status(201).json(cart);
});

app.delete('/carts/:id/items/:productId', (req, res) => {
  const cart = carts[req.params.id];
  if (!cart) return res.status(404).send('Not found');
  cart.items = cart.items.filter(i => i.productId !== req.params.productId);
  res.json(cart);
});

app.listen(port, () => {
  logger.info({ port }, `${serviceName} listening`);
});


