import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { query } from './db/pool.js';
import { createSymptomService } from './services/symptomService.js';
import { createSymptomController } from './controllers/symptomController.js';
import { createPatientRouter, createSymptomRouter } from './routes/symptomRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export const createApp = ({
  symptomService = createSymptomService(),
  checkDb = async () => {
    await query('SELECT 1');
    return true;
  },
} = {}) => {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigins,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', async (_req, res) => {
    try {
      await checkDb();
      res.json({
        status: 'ok',
        service: 'healthtrack-api',
        database: 'connected',
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      res.status(503).json({
        status: 'degraded',
        service: 'healthtrack-api',
        database: 'disconnected',
        message: err.message,
      });
    }
  });

  const symptomController = createSymptomController({ symptomService });

  app.use('/api/symptoms', createSymptomRouter(symptomController));
  app.use('/api/patients', createPatientRouter(symptomController));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
