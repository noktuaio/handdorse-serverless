import { Request, Response, NextFunction } from 'express';

/**
 * Middleware que força os cabeçalhos CORS em todas as respostas
 * Esta é uma solução radical quando outros métodos falham
 */
export const forceCors = (req: Request, res: Response, next: NextFunction): void => {
  // Adicionar cabeçalhos CORS de forma agressiva, para todos os domínios e métodos
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  // Lidar com requisições OPTIONS de forma especial
  if (req.method === 'OPTIONS') {
    console.log('Interceptando requisição OPTIONS');
    res.status(200).end();
    return;
  }
  
  next();
};
