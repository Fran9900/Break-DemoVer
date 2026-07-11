const express = require("express");
const router = express.Router();
const controller = require("../controllers/commentController");
const authMiddleware = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const {
  createCommentSchema,
  updateCommentSchema,
} = require("../schemas/comment.schema");

router.get("/", controller.getLista);
router.get("/:id", controller.getId);
router.post("/", authMiddleware, validate(createCommentSchema), controller.crear);
router.put("/:id", authMiddleware, validate(updateCommentSchema), controller.update);
router.delete("/:id", authMiddleware, controller.remove);

module.exports = router;
