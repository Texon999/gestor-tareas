const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
  // Support both Authorization header (Bearer token) and cookie
  let token = null;

  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7);
  } else if (req.cookies?.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({ error: 'No autorizado: token no encontrado' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, name: decoded.name };
    next();
  } catch {
    return res.status(401).json({ error: 'No autorizado: token inválido o expirado' });
  }
}

module.exports = verifyToken;
