const express = require("express");
const router = express.Router();
const controller = require("../controllers/postImageController");
const authMiddleware = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const {
  createPostImageSchema,
} = require("../schemas/postImage.schema");
const upload = require("../middlewares/upload");

router.get("/", controller.getLista);
router.get("/:id", controller.getId);
router.post(
  "/",
  authMiddleware,
  upload.single("image"),
  validate(createPostImageSchema),
  controller.crear
);
router.delete("/:id", authMiddleware, controller.remove);

module.exports = router;
