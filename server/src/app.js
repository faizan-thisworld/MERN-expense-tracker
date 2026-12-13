import { fileURLToPath } from 'node:url';
import express from 'express';
import { config } from './config.js';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.js';
import importRoutes from './routes/import.js';
import billRoutes from './routes/bills.js';
import dashboardRoutes from './routes/dashboard.js';
import transactionRoutes from './routes/transactions.js';
import { errorHandler } from './middleware/errorHandler.js';

export const app = express();

app.set('trust proxy', 1); // the host's proxy, so rate limits see real client IPs
app.use(helmet());
app.use(express.json({ limit: '300kb' }));
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/import', importRoutes);
app.use('/api', dashboardRoutes);
// In production one server serves both the API and the built React app.
if (config.isProd) {
  const dist = fileURLToPath(new URL('../../client/dist', import.meta.url));
  app.use(express.static(dist));
  app.use((req, res, next) =>
    req.method === 'GET' && !req.path.startsWith('/api') ? res.sendFile('index.html', { root: dist }) : next(),
  );
}
app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);
