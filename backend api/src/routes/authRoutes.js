const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../middlewares/authMiddleware");
const authRateLimiter = require("../middlewares/authRateLimiter");

// POST /auth/register — Registro de usuario (protegido por rate limiter)
router.post("/register", authRateLimiter, authController.register);

// POST /auth/login — Login y obtención de JWT (protegido por rate limiter)
router.post("/login", authRateLimiter, authController.login);

// GET /auth/me — Perfil del usuario autenticado (requiere token)
router.get("/me", authMiddleware, authController.me);

module.exports = router;
