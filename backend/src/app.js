const express = require('express');
const cors = require('cors');

const app = express();

// Configuração do CORS
app.use(cors());

// Parsing de JSON
app.use(express.json());

const routes = require('./routes');

// Rotas Base (serão importadas em breve)
app.get('/api/ping', (req, res) => {
  res.json({ ok: true, data: { message: 'pong' } });
});

app.use('/api', routes);

// Middleware de tratamento de erros global
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ ok: false, message: err.message || 'Erro interno do servidor' });
});

module.exports = app;
