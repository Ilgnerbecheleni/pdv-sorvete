const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');

const login = async (req, res, next) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ ok: false, message: 'Email e senha são obrigatórios' });
    }

    const usuario = await prisma.usuario.findUnique({ where: { email } });

    if (!usuario) {
      return res.status(401).json({ ok: false, message: 'Credenciais inválidas' });
    }

    if (!usuario.ativo) {
      return res.status(401).json({ ok: false, message: 'Usuário inativo' });
    }

    const isMatch = await bcrypt.compare(senha, usuario.senha);
    if (!isMatch) {
      return res.status(401).json({ ok: false, message: 'Credenciais inválidas' });
    }

    const token = jwt.sign(
      { id: usuario.id, perfil: usuario.perfil, nome: usuario.nome },
      process.env.JWT_SECRET || 'supersecret_pdv_key',
      { expiresIn: '1d' }
    );

    res.json({
      ok: true,
      data: {
        token,
        usuario: {
          id: usuario.id,
          nome: usuario.nome,
          email: usuario.email,
          perfil: usuario.perfil
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
};
