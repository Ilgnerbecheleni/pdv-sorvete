const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ ok: false, message: 'Token não fornecido' });
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2) {
    return res.status(401).json({ ok: false, message: 'Erro no token' });
  }

  const [scheme, token] = parts;

  if (!/^Bearer$/i.test(scheme)) {
    return res.status(401).json({ ok: false, message: 'Token mal formatado' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'supersecret_pdv_key', (err, decoded) => {
    if (err) {
      return res.status(401).json({ ok: false, message: 'Token inválido' });
    }

    req.usuarioId = decoded.id;
    req.usuarioPerfil = decoded.perfil;
    req.usuarioNome = decoded.nome;

    return next();
  });
};

module.exports = authMiddleware;
