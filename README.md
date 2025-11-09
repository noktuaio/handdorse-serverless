# Hand Horse API - Node.js

Uma API REST moderna para gestão de cavalos, convertida do Laravel para Node.js com TypeScript.

## 🚀 Funcionalidades

- **Autenticação JWT** - Sistema seguro de login/registro
- **Gestão de Animais** - CRUD completo com upload de fotos
- **Tratamentos Médicos** - Controle de medicamentos e procedimentos
- **Reproduções** - Gestão de cobertura e nascimentos
- **Premiações** - Registro de conquistas e competições
- **Controle Financeiro** - Receitas e despesas
- **Geração de PDF** - Relatórios em PDF com Puppeteer
- **Documentação Swagger** - API totalmente documentada
- **Upload de Imagens** - Otimização automática com Sharp

## 🛠️ Stack Tecnológica

- **Node.js** 18+
- **TypeScript** - Tipagem estática
- **Express.js** - Framework web
- **Prisma** - ORM moderno
- **PostgreSQL** - Banco de dados
- **JWT** - Autenticação
- **Puppeteer** - Geração de PDF
- **Sharp** - Processamento de imagens
- **Zod** - Validação de dados
- **Swagger** - Documentação da API

## 📦 Instalação

### Pré-requisitos

- Node.js 18 ou superior
- PostgreSQL 12 ou superior
- npm ou yarn

### 1. Clone o repositório

```bash
git clone <repository-url>
cd hand-horse-api-node
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
# Application
NODE_ENV=development
PORT=3000
APP_URL=http://localhost:3000

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/hand_horse_db?schema=public"

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# File Upload
MAX_FILE_SIZE=2048000
UPLOAD_PATH=./uploads

# CORS
CORS_ORIGIN=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
```

### 4. Configure o banco de dados

```bash
# Gerar o cliente Prisma
npm run db:generate

# Executar as migrações
npm run db:migrate

# (Opcional) Popular com dados de exemplo
npm run db:seed
```

### 5. Inicie o servidor

```bash
# Desenvolvimento
npm run dev

# Produção
npm run build
npm start
```

## 📚 Documentação da API

Após iniciar o servidor, acesse:

- **Swagger UI**: http://localhost:3000/api-docs
- **Health Check**: http://localhost:3000/health

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev              # Inicia em modo desenvolvimento com hot reload

# Build
npm run build           # Compila TypeScript para JavaScript
npm start              # Inicia o servidor em produção

# Database
npm run db:generate    # Gera o cliente Prisma
npm run db:migrate     # Executa migrações
npm run db:deploy      # Deploy de migrações (produção)
npm run db:studio      # Abre Prisma Studio
npm run db:seed        # Popula o banco com dados de exemplo

# Qualidade de código
npm run lint           # Executa ESLint
npm run lint:fix       # Corrige problemas do ESLint automaticamente
npm test              # Executa testes
npm run test:watch    # Executa testes em modo watch
```

## 📁 Estrutura do Projeto

```
src/
├── config/           # Configurações (database, env)
├── controllers/      # Controllers da API
├── middleware/       # Middlewares (auth, validation, error)
├── routes/          # Definição das rotas
├── services/        # Lógica de negócio
├── types/           # Tipos TypeScript
├── utils/           # Utilitários (logger, validation, response)
├── app.ts           # Configuração do Express
└── server.ts        # Ponto de entrada da aplicação

prisma/
├── schema.prisma    # Schema do banco de dados
└── migrations/      # Migrações do banco

uploads/             # Arquivos enviados pelos usuários
```

## 🔐 Autenticação

A API utiliza JWT (JSON Web Tokens) para autenticação. Inclua o token no header:

```
Authorization: Bearer <seu-jwt-token>
```

### Endpoints de Autenticação

- `POST /api/auth/register` - Registrar usuário
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/profile` - Obter perfil
- `PUT /api/auth/profile` - Atualizar perfil
- `DELETE /api/auth/profile` - Deletar conta

## 📊 Principais Endpoints

### Animais
- `GET /api/animals` - Listar animais
- `POST /api/animals` - Criar animal
- `GET /api/animals/:id` - Obter animal
- `PUT /api/animals/:id` - Atualizar animal
- `DELETE /api/animals/:id` - Deletar animal
- `POST /api/animals/:id/photos` - Upload de fotos
- `GET /api/animals/:id/history-pdf` - Gerar PDF do histórico

### Tratamentos
- `GET /api/treatments` - Listar tratamentos
- `POST /api/treatments` - Criar tratamento
- `POST /api/treatments/all-animals` - Aplicar a todos os animais
- `PUT /api/treatments/:id` - Atualizar tratamento
- `DELETE /api/treatments/:id` - Deletar tratamento

## 🔄 Migração do Laravel

Esta API foi convertida do Laravel mantendo compatibilidade com:

- **Estrutura de dados** idêntica
- **Endpoints** com mesmas rotas
- **Autenticação** JWT substituindo Sanctum
- **Upload de arquivos** mantendo estrutura de pastas
- **Geração de PDF** melhorada com Puppeteer

### Principais Melhorias

- **Performance**: Node.js oferece melhor performance para I/O
- **TypeScript**: Tipagem estática reduz bugs
- **Prisma**: ORM mais moderno e type-safe
- **PDF**: Puppeteer gera PDFs mais consistentes
- **Documentação**: Swagger integrado automaticamente

## 🚀 Deploy

### Docker (Recomendado)

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

### Variáveis de Ambiente - Produção

```env
NODE_ENV=production
DATABASE_URL=postgresql://...
JWT_SECRET=strong-production-secret
APP_URL=https://your-domain.com
```

## 🧪 Testes

```bash
# Executar todos os testes
npm test

# Testes em modo watch
npm run test:watch

# Coverage
npm run test:coverage
```

## 📝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 🆘 Suporte

- **Documentação**: http://localhost:3000/api-docs
- **Issues**: Abra uma issue no GitHub
- **Email**: support@handhorseapi.com

## 🔧 Troubleshooting

### Problemas Comuns

1. **Erro de conexão com banco**
   - Verifique se o PostgreSQL está rodando
   - Confirme a string de conexão no `.env`

2. **Erro de permissão em uploads**
   - Verifique permissões da pasta `uploads/`
   - No Linux: `chmod 755 uploads/`

3. **Erro na geração de PDF**
   - Instale dependências do Puppeteer: `npx puppeteer browsers install chrome`

4. **Porta já em uso**
   - Altere a variável `PORT` no `.env`
   - Ou mate o processo: `lsof -ti:3000 | xargs kill`
