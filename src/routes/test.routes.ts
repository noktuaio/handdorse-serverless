import { Router } from 'express';

const router = Router();

/**
 * Endpoint para testar CORS diretamente pelo navegador
 */
router.get('/', (req, res) => {
  // Log para rastrear requisições
  console.log('Requisição de teste recebida:', {
    ip: req.ip,
    method: req.method,
    path: req.path,
    headers: {
      origin: req.headers.origin,
      host: req.headers.host,
      referer: req.headers.referer
    }
  });
  
  // Configurar manualmente os cabeçalhos CORS
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  
  // Resposta HTML que realiza um fetch para o próprio servidor
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Teste de CORS Interno</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .success { color: green; }
          .error { color: red; }
          button { padding: 10px; margin: 5px; }
          pre { background-color: #f5f5f5; padding: 10px; }
        </style>
      </head>
      <body>
        <h1>Teste de CORS Direto no Servidor</h1>
        <p>Esta página já está sendo servida pelo seu servidor Node.js.</p>
        
        <button onclick="testApi('/api/cors-test')">Testar API CORS</button>
        <button onclick="testApi('/health')">Testar Health Check</button>
        
        <h2>Resultado:</h2>
        <pre id="result">Clique em um botão para testar...</pre>
        
        <script>
          async function testApi(endpoint) {
            const resultEl = document.getElementById('result');
            resultEl.textContent = 'Fazendo requisição...';
            resultEl.className = '';
            
            try {
              const url = endpoint;
              console.log('Fazendo requisição para:', url);
              
              const response = await fetch(url, {
                method: 'GET',
                headers: { 
                  'Accept': 'application/json',
                  'Content-Type': 'application/json'
                }
              });
              
              const data = await response.json();
              resultEl.textContent = 'SUCESSO!\\n\\nStatus: ' + response.status + '\\n\\nDados:\\n' + JSON.stringify(data, null, 2);
              resultEl.className = 'success';
            } catch (error) {
              resultEl.textContent = 'ERRO!\\n\\n' + error.message;
              resultEl.className = 'error';
              console.error('Erro ao fazer requisição:', error);
            }
          }
        </script>
      </body>
    </html>
  `;
  
  res.set('Content-Type', 'text/html');
  res.send(html);
});

export default router;
