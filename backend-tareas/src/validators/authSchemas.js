const { z } = require('zod');

const registerSchema = z.object({
  name: z
    .string({ required_error: 'El nombre es requerido' })
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(50, 'El nombre no puede superar los 50 caracteres')
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, 'El nombre solo puede contener letras y espacios'),

  email: z
    .string({ required_error: 'El email es requerido' })
    .trim()
    .toLowerCase()
    .email('El email no tiene un formato válido')
    .max(100, 'El email no puede superar los 100 caracteres'),

  password: z
    .string({ required_error: 'La contraseña es requerida' })
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(72, 'La contraseña no puede superar los 72 caracteres')
});

const loginSchema = z.object({
  email: z
    .string({ required_error: 'El email es requerido' })
    .trim()
    .toLowerCase()
    .email('El email no tiene un formato válido'),

  password: z
    .string({ required_error: 'La contraseña es requerida' })
    .min(1, 'La contraseña es requerida')
});

module.exports = { registerSchema, loginSchema };
