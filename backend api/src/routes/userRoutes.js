const express = require("express");
const router = express.Router();
const controller = require("../controllers/userController");
const authMiddleware = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const upload = require("../middlewares/upload");
const {
  createUserSchema,
  updateUserSchema,
} = require("../schemas/user.schema");

router.post("/request-email-change", authMiddleware, controller.requestEmailChange);
router.post("/verify-email-change", authMiddleware, controller.verifyEmailChange);

router.get("/", authMiddleware, controller.getLista);
router.get("/:id", authMiddleware, controller.getId);

// Rutas de administración / registro (crear usuario de forma directa, opcional)
router.post("/", validate(createUserSchema), controller.crear);

// Rutas protegidas por JWT (el usuario solo puede modificarse a sí mismo)
router.put("/:id", authMiddleware, controller.update);
router.delete("/:id", authMiddleware, controller.remove);

// Rutas de seguimiento protegidas
router.post("/:id/follow", authMiddleware, controller.follow);
router.delete("/:id/unfollow", authMiddleware, controller.unfollow);

// Ruta para subir foto de perfil localmente
router.post("/:id/avatar", authMiddleware, upload.single("avatar"), controller.uploadAvatar);

module.exports = router;
