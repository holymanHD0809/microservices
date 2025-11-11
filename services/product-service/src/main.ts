import express from 'express';
import helmet from 'helmet';
import pino from 'pino';
import pinoHttp from 'pino-http';

const serviceName = 'product-service';
const port = Number(process.env.PORT || 3002);

const logger = pino({ name: serviceName, level: process.env.LOG_LEVEL || 'info' });
const app = express();

app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(pinoHttp({ logger }));

app.get('/health', (_req, res) => res.status(200).send('ok'));
app.get('/readiness', (_req, res) => res.status(200).send('ready'));

type Product = { id: string; name: string; price: number; stock?: number };
const products: Record<string, Product> = {};

app.get('/', (_req, res) => res.json({ service: serviceName, status: 'running' }));

app.get('/products', (_req, res) => {
  res.json(Object.values(products));
});

app.post('/products', (req, res) => {
  const id = `${Date.now()}`;
  const product: Product = { id, name: req.body.name, price: Number(req.body.price || 0), stock: Number(req.body.stock || 0) };
  products[id] = product;
  res.status(201).json(product);
});

app.get('/products/:id', (req, res) => {
  const product = products[req.params.id];
  if (!product) return res.status(404).send('Not found');
  res.json(product);
});

app.put('/products/:id', (req, res) => {
  const product = products[req.params.id];
  if (!product) return res.status(404).send('Not found');
  products[req.params.id] = { ...product, ...req.body };
  res.json(products[req.params.id]);
});

app.delete('/products/:id', (req, res) => {
  if (!products[req.params.id]) return res.status(404).send('Not found');
  delete products[req.params.id];
  res.status(204).send();
});

app.listen(port, () => {
  logger.info({ port }, `${serviceName} listening`);
});


