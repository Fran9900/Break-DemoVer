const { Comment } = require("../models");
const { ErrorNoEncontrado } = require("../utils/errors");

const crear = async (commentData) => {
  const { content, userId, postId, parentId } = commentData;

  if (parentId) {
    const parentComment = await Comment.findById(parentId);
    if (!parentComment) throw new ErrorNoEncontrado("Comentario padre no encontrado");

    // Verificar si el padre ya tiene un parentId
    if (parentComment.parentId) {
      const grandParentComment = await Comment.findById(parentComment.parentId);
      // Si el abuelo también tiene parentId, entonces el padre es de nivel 3 (Contestación),
      // por lo que no se permite responder (límite de 3 niveles: Comentario -> Respuesta -> Contestación).
      if (grandParentComment && grandParentComment.parentId) {
        throw new Error("No se permite anidar más respuestas (límite de 3 niveles alcanzado).");
      }
    }
  }

  const comment = await Comment.create({
    content,
    userId,
    postId,
    parentId: parentId || null
  });

  return await obtenerPorId(comment._id);
};

const obtenerTodos = async () => {
  return await Comment.find()
    .populate("userId", "nickName displayName avatar")
    .populate("postId", "description");
};

const obtenerPorId = async (id) => {
  const comment = await Comment.findById(id)
    .populate("userId", "nickName displayName avatar")
    .populate("postId", "description")
    .lean();
  if (!comment) throw new ErrorNoEncontrado("Comentario no encontrado");
  return comment;
};

const actualizar = async (id, commentData) => {
  const comment = await Comment.findByIdAndUpdate(id, commentData, { new: true, runValidators: true });
  if (!comment) throw new ErrorNoEncontrado("Comentario no encontrado");
  return comment;
};

const eliminar = async (id) => {
  const comment = await Comment.findByIdAndDelete(id);
  if (!comment) throw new ErrorNoEncontrado("Comentario no encontrado");
  return comment;
};

module.exports = { crear, obtenerTodos, obtenerPorId, actualizar, eliminar };
