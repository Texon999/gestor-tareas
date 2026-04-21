const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { registerSchema, loginSchema } = require('../validators/authSchemas');

/**
 * Formats Zod validation errors into a flat object: { field: message }
 * and a flat array of messages for general display.
 */
function parseZodError(zodError) {
  const fields = {};
  for (const issue of zodError.errors) {
    const field = issue.path[0];
    if (field && !fields[field]) {
      fields[field] = issue.message;
    }
  }
  return fields;
}

async function register(req, res) {
  // 1. Validate with Zod
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ errors: parseZodError(result.error) });
  }

  const { name, email, password } = result.data;

  try {
    // 2. Check uniqueness
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ errors: { email: 'El email ya está registrado' } });
    }

    // 3. Hash & save
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });

    return res.status(201).json({ id: user._id, name: user.name });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function login(req, res) {
  // 1. Validate with Zod
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ errors: parseZodError(result.error) });
  }

  const { email, password } = result.data;

  try {
    // 2. Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // 3. Compare password
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // 4. Sign JWT & return token (stored in localStorage on client)
    const token = jwt.sign(
      { id: user._id, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(200).json({ token, name: user.name });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

function logout(req, res) {
  return res.status(200).json({ message: 'Sesión cerrada' });
}

function me(req, res) {
  return res.status(200).json({ id: req.user.id, name: req.user.name });
}

module.exports = { register, login, logout, me };
