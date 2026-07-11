const { commentService } = require("../services");

const crear = async (req, res, next) => {
  try {
    // userId desde token JWT o desde el body (compatibilidad)
    const userId = req.user?._id || req.body.userId;
    const comment = await commentService.crear({ ...req.body, userId });
    res.status(201).json(comment);
  } catch (error) {
    next(error);
  }
};

const getLista = async (req, res, next) => {
  try {
    const comments = await commentService.obtenerTodos();
    res.json(comments);
  } catch (error) {
    next(error);
  }
};

const getId = async (req, res, next) => {
  try {
    const comment = await commentService.obtenerPorId(req.params.id);
    res.json(comment);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const comment = await commentService.obtenerPorId(req.params.id);
    const commentUserId = comment.userId?._id || comment.userId;
    if (req.user && commentUserId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Acción no permitida. Solo puedes editar tus propios comentarios." });
    }
    const updated = await commentService.actualizar(req.params.id, req.body);
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const comment = await commentService.obtenerPorId(req.params.id);
    const commentUserId = comment.userId?._id || comment.userId;
    if (req.user && commentUserId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Acción no permitida. Solo puedes eliminar tus propios comentarios." });
    }
    await commentService.eliminar(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = { crear, getLista, getId, update, remove };
