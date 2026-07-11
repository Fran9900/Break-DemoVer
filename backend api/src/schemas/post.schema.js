const Joi = require("joi");

// userId ya no es requerido en el body: se obtiene desde req.user (token JWT)
const createPostSchema = Joi.object({
  description: Joi.string().min(1).required(),
  userId: Joi.string().hex().length(24), // opcional: sobrescribe el del token si se provee
  tags: Joi.array().items(Joi.string().hex().length(24)).default([]),
  images: Joi.array().items(Joi.string()).default([]),
});

const updatePostSchema = Joi.object({
  description: Joi.string().min(1),
}).min(1);

module.exports = { createPostSchema, updatePostSchema };
