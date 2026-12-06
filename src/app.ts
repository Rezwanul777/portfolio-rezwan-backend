import cors from 'cors';
import express, { type Application } from 'express';
import helmet from 'helmet';

import { env } from './config/env';
import { API_PREFIX } from './constants';
import { errorHandler, notFoundHandler } from './middlewares/error-handler';
import { authRouter } from './modules/auth/auth.routes';
import { experiencesRouter } from './modules/experiences/experiences.routes';
import { messagesRouter } from './modules/messages/messages.routes';
import { profileRouter } from './modules/profile/profile.routes';
import { projectsRouter } from './modules/projects/projects.routes';
import { skillsRouter } from './modules/skills/skills.routes';

export function createApp(): Application {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/', (_req, res) => {
    res.redirect(`${API_PREFIX}/health`);
  });

  app.get(`${API_PREFIX}/health`, (_req, res) => {
    res.json({
      success: true,
      message: 'OK',
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        environment: env.NODE_ENV,
      },
    });
  });

  app.use(`${API_PREFIX}/auth`, authRouter);
  app.use(`${API_PREFIX}/profile`, profileRouter);
  app.use(`${API_PREFIX}/skills`, skillsRouter);
  app.use(`${API_PREFIX}/experiences`, experiencesRouter);
  app.use(`${API_PREFIX}/projects`, projectsRouter);
  app.use(`${API_PREFIX}/messages`, messagesRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp();
