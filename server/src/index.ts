import dotenv from 'dotenv';
dotenv.config({ path: '../../.env' });

import express from 'express';
import cors from 'cors';
import searchRouter from './routes/search';
import campgroundsRouter from './routes/campgrounds';
import { errorHandler, notFound } from './middleware/errorHandler';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/search', searchRouter);
app.use('/api/campgrounds', campgroundsRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`CampDate server running on http://localhost:${PORT}`);
  if (!process.env.RECREATION_GOV_API_KEY || process.env.RECREATION_GOV_API_KEY === 'your_key_here') {
    console.warn('⚠️  RECREATION_GOV_API_KEY is not set. Add it to .env before making API calls.');
  }
});

export default app;
