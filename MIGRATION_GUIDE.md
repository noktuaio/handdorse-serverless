# 🔄 Guia de Migração - Laravel para Node.js

Este guia detalha como migrar do backend Laravel para o novo backend Node.js.

## 📋 Resumo da Conversão

### ✅ O que foi convertido

| Funcionalidade | Laravel | Node.js | Status |
|---|---|---|---|
| **Autenticação** | Sanctum | JWT + bcrypt | ✅ Completo |
| **Database ORM** | Eloquent | Prisma | ✅ Completo |
| **Validação** | Form Requests | Zod | ✅ Completo |
| **Upload de Arquivos** | Laravel Storage | Multer + Sharp | ✅ Melhorado |
| **Geração de PDF** | DomPDF | Puppeteer | ✅ Melhorado |
| **Middleware** | Laravel Middleware | Express Middleware | ✅ Completo |
| **Rotas** | Laravel Routes | Express Routes | ✅ Completo |
| **Logs** | Laravel Log | Winston Logger | ✅ Melhorado |
| **Documentação** | Manual | Swagger Auto | ✅ Melhorado |

## 🚀 Principais Melhorias

### 1. **Performance**
- **Node.js**: Melhor para I/O intensivo
- **Prisma**: Queries mais eficientes
- **TypeScript**: Detecção de erros em tempo de compilação

### 2. **Geração de PDF**
- **Problema Laravel**: DomPDF falhava em produção AWS
- **Solução Node.js**: Puppeteer mais estável e consistente
- **Benefícios**: Melhor renderização, suporte a CSS moderno

### 3. **Tipagem**
- **Laravel**: PHP dinâmico
- **Node.js**: TypeScript com tipagem estática completa

### 4. **Documentação**
- **Laravel**: Manual
- **Node.js**: Swagger automático integrado

## 🔧 Passos para Migração

### 1. **Backup dos Dados**
```bash
# Backup do banco Laravel
pg_dump your_laravel_db > laravel_backup.sql

# Backup dos uploads
tar -czf uploads_backup.tar.gz storage/app/public/
```

### 2. **Setup do Novo Backend**
```bash
cd hand-horse-api-node
npm install
cp .env.example .env
# Configure DATABASE_URL no .env
npm run db:generate
npm run db:migrate
npm run db:seed  # Dados de exemplo
```

### 3. **Migração dos Dados**

#### Opção A: Migração Automática (Recomendado)
O schema Prisma foi criado para ser compatível com o Laravel:

```bash
# Se usar o mesmo banco
npm run db:migrate

# Os dados existentes serão preservados
```

#### Opção B: Migração Manual
```bash
# Restore do backup no novo banco
psql new_database < laravel_backup.sql

# Execute as migrações do Prisma
npm run db:migrate
```

### 4. **Migração dos Uploads**
```bash
# Copie os arquivos de upload
cp -r ../hand-horse-api/storage/app/public/animals ./uploads/

# Ajuste permissões
chmod -R 755 uploads/
```

### 5. **Teste da API**
```bash
# Inicie o servidor
npm run dev

# Teste os endpoints
curl http://localhost:3000/health
curl http://localhost:3000/api-docs
```

## 📡 Compatibilidade de Endpoints

### Autenticação
| Endpoint | Laravel | Node.js | Compatível |
|---|---|---|---|
| `POST /api/register` | ✅ | ✅ | ✅ |
| `POST /api/login` | ✅ | ✅ | ✅ |
| `POST /api/logout` | ✅ | ✅ | ✅ |
| `GET /api/user` | ✅ | `GET /api/auth/profile` | ⚠️ Rota alterada |

### Animais
| Endpoint | Laravel | Node.js | Compatível |
|---|---|---|---|
| `GET /api/animals` | ✅ | ✅ | ✅ |
| `POST /api/animals` | ✅ | ✅ | ✅ |
| `GET /api/animals/{id}` | ✅ | ✅ | ✅ |
| `PUT /api/animals/{id}` | ✅ | ✅ | ✅ |
| `DELETE /api/animals/{id}` | ✅ | ✅ | ✅ |
| `POST /api/animals/{id}/upload-photo` | ✅ | `POST /api/animals/{id}/photos` | ⚠️ Rota alterada |
| `GET /api/animals/{id}/history-pdf` | ✅ | ✅ | ✅ |

### Tratamentos
| Endpoint | Laravel | Node.js | Compatível |
|---|---|---|---|
| `GET /api/treatments` | ✅ | ✅ | ✅ |
| `POST /api/treatments` | ✅ | ✅ | ✅ |
| `POST /api/treatments/all-animals` | ✅ | ✅ | ✅ |

## 🔄 Mudanças no Frontend

### 1. **Headers de Autenticação**
```javascript
// Laravel Sanctum
headers: {
  'Accept': 'application/json',
  'X-Requested-With': 'XMLHttpRequest'
}

// Node.js JWT
headers: {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
}
```

### 2. **Estrutura de Resposta**
```javascript
// Laravel
{
  "data": [...],
  "meta": { pagination }
}

// Node.js
{
  "success": true,
  "data": {
    "data": [...],
    "pagination": { ... }
  }
}
```

### 3. **Upload de Arquivos**
```javascript
// Laravel - mesmo FormData
const formData = new FormData();
formData.append('photos[]', file);

// Node.js - mesmo FormData
const formData = new FormData();
formData.append('photos', file);
```

## 🚨 Pontos de Atenção

### 1. **Autenticação**
- **Laravel**: Cookies + CSRF
- **Node.js**: JWT no header Authorization
- **Ação**: Atualizar frontend para usar JWT

### 2. **URLs de Imagem**
- **Laravel**: `/storage/animals/foto.jpg`
- **Node.js**: `/uploads/animals/foto.jpg`
- **Ação**: URLs são geradas automaticamente pela API

### 3. **Validação**
- **Laravel**: Form Requests
- **Node.js**: Zod schemas
- **Ação**: Mesmas regras, implementação diferente

### 4. **Paginação**
- **Laravel**: `?page=1&per_page=10`
- **Node.js**: `?page=1&limit=10`
- **Ação**: Atualizar parâmetro `per_page` para `limit`

## 🧪 Testes de Migração

### 1. **Teste de Autenticação**
```bash
# Registrar usuário
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"123456"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'
```

### 2. **Teste de PDF**
```bash
# Teste básico de PDF
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/test-pdf \
  --output test.pdf

# PDF de animal
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/animals/ANIMAL_ID/history-pdf \
  --output animal-history.pdf
```

### 3. **Teste de Upload**
```bash
curl -X POST http://localhost:3000/api/animals \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "name=Teste" \
  -F "breedId=BREED_ID" \
  -F "sex=male" \
  -F "photos=@/path/to/image.jpg"
```

## 🐳 Deploy com Docker

### 1. **Desenvolvimento**
```bash
docker-compose up -d
```

### 2. **Produção**
```bash
# Build da imagem
docker build -t hand-horse-api .

# Run em produção
docker run -d \
  -p 3000:3000 \
  -e DATABASE_URL="postgresql://..." \
  -e JWT_SECRET="your-secret" \
  -v uploads:/app/uploads \
  hand-horse-api
```

## 📊 Monitoramento

### 1. **Health Check**
```bash
curl http://localhost:3000/health
```

### 2. **Logs**
```bash
# Desenvolvimento
npm run dev

# Produção
tail -f logs/app.log
```

### 3. **Métricas**
- **Endpoint**: `/health`
- **Swagger**: `/api-docs`
- **Database Studio**: `npm run db:studio`

## 🆘 Troubleshooting

### 1. **Erro de Conexão com Banco**
```bash
# Verifique a string de conexão
echo $DATABASE_URL

# Teste a conexão
npm run db:migrate
```

### 2. **Erro na Geração de PDF**
```bash
# Instale dependências do Puppeteer
npx puppeteer browsers install chrome

# Teste básico
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3000/api/test-pdf --output test.pdf
```

### 3. **Erro de Upload**
```bash
# Verifique permissões
ls -la uploads/
chmod 755 uploads/
```

## 📈 Próximos Passos

1. **Teste completo** da API migrada
2. **Atualização do frontend** para usar JWT
3. **Deploy em produção** com Docker
4. **Monitoramento** e logs
5. **Backup** dos dados Laravel (opcional)

## 🎯 Benefícios Pós-Migração

- ✅ **PDF estável** em produção
- ✅ **Performance melhorada**
- ✅ **Tipagem TypeScript**
- ✅ **Documentação automática**
- ✅ **Deploy simplificado**
- ✅ **Logs estruturados**
- ✅ **Testes automatizados**
