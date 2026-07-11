const rateLimit = require("express-rate-limit");

/**
 * Middleware de límite de intentos (Rate Limiting) para rutas críticas de login y registro.
 * Permite un máximo de 10 intentos cada 15 minutos por dirección IP.
 */
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // Límite de 10 peticiones
  message: {
    error: "Demasiados intentos de acceso desde esta dirección IP. Por favor, intentá de nuevo en 15 minutos."
  },
  standardHeaders: true, // Retorna info de límites en cabeceras estándar
  legacyHeaders: false, // Oculta cabeceras heredadas X-RateLimit-*
});

module.exports = authRateLimiter;
