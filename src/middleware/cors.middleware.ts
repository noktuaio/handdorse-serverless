import { Request, Response, NextFunction } from 'express';

/**
 * Middleware para garantir que requisições OPTIONS sejam tratadas corretamente
 * Isso é importante para o CORS funcionar bem com navegadores modernos
 */
export const handleOptionsRequests = (req: Request, res: Response, next: NextFunction) => {
  // Se for uma requisição OPTIONS, responder imediatamente com 200 OK
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }
  next();
};

/**
 * Middleware para adicionar cabeçalhos CORS em todas as respostas
 * Isso garante compatibilidade com clientes que esperam cabeçalhos específicos
 */
export const addCorsHeaders = (req: Request, res: Response, next: NextFunction) => {
  // Adiciona cabeçalhos CORS explicitamente
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  next();
};
