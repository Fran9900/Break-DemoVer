const express = require("express");
const router = express.Router();
const controller = require("../controllers/tagController");
const authMiddleware = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { createTagSchema, updateTagSchema } = require("../schemas/tag.schema");

router.get("/", controller.getLista);
router.get("/:id", controller.getId);

// Rutas protegidas (creación, edición y eliminación de etiquetas requieren inicio de sesión)
router.post("/", authMiddleware, validate(createTagSchema), controller.crear);
router.put("/:id", authMiddleware, validate(updateTagSchema), controller.update);
router.delete("/:id", authMiddleware, controller.remove);

module.exports = router;
