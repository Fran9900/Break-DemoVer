const Joi = require("joi");

// userId ya no es requerido en el body: se obtiene desde req.user (token JWT)
const createCommentSchema = Joi.object({
  content: Joi.string().min(1).required(),
  userId: Joi.string().hex().length(24), // opcional: se usa req.user si no se provee
  postId: Joi.string().hex().length(24).required(),
  parentId: Joi.string().hex().length(24).allow(null).optional(),
});

const updateCommentSchema = Joi.object({
  content: Joi.string().min(1).required(),
});

module.exports = { createCommentSchema, updateCommentSchema };
