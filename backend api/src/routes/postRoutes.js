const express = require("express");
const router = express.Router();
const controller = require("../controllers/postController");
const authMiddleware = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const {
  createPostSchema,
  updatePostSchema,
} = require("../schemas/post.schema");

// Rutas públicas (con usuario autenticado para hasLiked, pero no obligatorio)
router.get("/", authMiddleware, controller.getLista);
router.get("/:id", authMiddleware, controller.getId);

// Rutas protegidas (requieren JWT)
router.post("/", authMiddleware, validate(createPostSchema), controller.crear);
router.put("/:id", authMiddleware, validate(updatePostSchema), controller.update);
router.delete("/:id", authMiddleware, controller.remove);

// Tags
router.post("/:id/tags", authMiddleware, controller.addTag);
router.delete("/:id/tags/:tagId", authMiddleware, controller.removeTag);

// Likes
router.post("/:id/like", authMiddleware, controller.like);
router.delete("/:id/like", authMiddleware, controller.unlike);

module.exports = router;
