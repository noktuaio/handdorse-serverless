import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import path from 'path';

import env from '@/config/env';
import logger from '@/utils/logger';
import { errorHandler, notFoundHandler } from '@/middleware/error';
import { handleOptionsRequests, addCorsHeaders } from '@/middleware/cors.middleware';
import { forceCors } from '@/middleware/force-cors.middleware';

// Import routes
import apiRoutes from '@/routes';
import testRoutes from '@/routes/test.routes';

const app = express();

// Aplicar o middleware forceCors ANTES de qualquer outro middleware
// Este middleware vai garantir cabeçalhos CORS em todas as respostas
app.use(forceCors);

// Os middlewares abaixo são mantidos por segurança, mas o forceCors deve resolver o problema
// Middleware OPTIONS request handler
app.use(handleOptionsRequests);

// Adiciona cabeçalhos CORS explicitamente
app.use(addCorsHeaders);

// CORS configuration - pacote cors padrão
app.use(cors({
  origin: '*',  // Permitir qualquer origem
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['*'],  // Permitir qualquer cabeçalho
  preflightContinue: false,
  optionsSuccessStatus: 204
}));

// Desabilitando temporariamente o Helmet para eliminar qualquer problema de CORS
// Descomente e use a versão comentada quando o CORS estiver funcionando
// app.use(helmet({
//   crossOriginResourcePolicy: { policy: 'cross-origin' },
//   crossOriginOpenerPolicy: { policy: 'unsafe-none' }
// }));

// Rate limiting
const limiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
  },
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Servir o arquivo de teste CORS diretamente
app.get('/cors-test.html', (req, res) => {
  res.sendFile(path.join(process.cwd(), 'cors-test.html'));
});

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Hand Horse API',
      version: '1.0.0',
      description: 'API for managing horses and related data',
      contact: {
        name: 'API Support',
        email: 'support@handhorseapi.com',
      },
    },
    servers: [
      {
        url: env.APP_URL,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.ts'], // Path to the API docs
};

const specs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
  });
});

// Rota de teste CORS diretamente do servidor (HTML)
app.use('/test-cors', testRoutes);

// API routes
app.use('/api', apiRoutes);

// Endpoint global para OPTIONS requests
app.options('*', (req, res) => {
  res.status(200).end();
});

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

export default app;
