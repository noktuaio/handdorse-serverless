import { Router } from 'express';

const router = Router();

/**
 * @route   GET /cors-test
 * @desc    Endpoint simples para teste de CORS
 * @access  Public
 */
router.get('/', (req, res) => {
  // Adicionando cabeçalhos CORS especificamente para este endpoint
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');

  // Retorna uma resposta simples
  res.json({
    success: true,
    message: 'CORS está funcionando corretamente!',
    timestamp: new Date().toISOString(),
    headers: req.headers['origin'] || 'No origin header found'
  });
});

export default router;
