const { postService } = require("../services");

const crear = async (req, res, next) => {
  try {
    // userId viene del token JWT si no está en el body
    const userId = req.body.userId || req.user?._id;
    const result = await postService.crear({ ...req.body, userId });
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

const getLista = async (req, res, next) => {
  try {
    // Pasar userId del usuario autenticado para calcular hasLiked
    const requestingUserId = req.user?._id;
    const posts = await postService.obtenerTodos(requestingUserId);
    res.json(posts);
  } catch (error) {
    next(error);
  }
};

const getId = async (req, res, next) => {
  try {
    const requestingUserId = req.user?._id;
    const post = await postService.obtenerPorId(req.params.id, requestingUserId);
    res.json(post);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const post = await postService.obtenerPorId(req.params.id);
    const postAuthorId = post.userId?._id || post.userId;
    if (req.user && postAuthorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Acción no permitida. Solo puedes editar tus propias publicaciones." });
    }
    const updated = await postService.actualizar(req.params.id, req.body);
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const post = await postService.obtenerPorId(req.params.id);
    const postAuthorId = post.userId?._id || post.userId;
    if (req.user && postAuthorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Acción no permitida. Solo puedes eliminar tus propias publicaciones." });
    }
    await postService.eliminar(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

const addTag = async (req, res, next) => {
  try {
    const post = await postService.obtenerPorId(req.params.id);
    const postAuthorId = post.userId?._id || post.userId;
    if (req.user && postAuthorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Acción no permitida. Solo puedes modificar etiquetas de tus propias publicaciones." });
    }
    const result = await postService.addTag(req.params.id, req.body.tagId);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const removeTag = async (req, res, next) => {
  try {
    const post = await postService.obtenerPorId(req.params.id);
    const postAuthorId = post.userId?._id || post.userId;
    if (req.user && postAuthorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Acción no permitida. Solo puedes modificar etiquetas de tus propias publicaciones." });
    }
    await postService.removeTag(req.params.id, req.params.tagId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

const like = async (req, res, next) => {
  try {
    const result = await postService.likePost(req.params.id, req.user._id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const unlike = async (req, res, next) => {
  try {
    const result = await postService.unlikePost(req.params.id, req.user._id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = { crear, getLista, getId, update, remove, addTag, removeTag, like, unlike };
