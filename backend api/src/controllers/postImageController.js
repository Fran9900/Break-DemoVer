const { postImageService, postService } = require("../services");
const { BadRequestError } = require("../utils/errors");

const crear = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new BadRequestError("Se requiere un archivo de imagen válido");
    }
    
    // Verificar propiedad de la publicación asociada
    const post = await postService.obtenerPorId(req.body.postId);
    const postAuthorId = post.userId?._id || post.userId;
    if (req.user && postAuthorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Acción no permitida. Solo puedes añadir imágenes a tus propias publicaciones." });
    }

    const url = `/uploads/${req.file.filename}`;
    const postImage = await postImageService.crear({ ...req.body, url });
    res.status(201).json(postImage);
  } catch (error) {
    next(error);
  }
};

const getLista = async (req, res, next) => {
  try {
    const images = await postImageService.obtenerTodos();
    res.json(images);
  } catch (error) {
    next(error);
  }
};

const getId = async (req, res, next) => {
  try {
    const image = await postImageService.obtenerPorId(req.params.id);
    res.json(image);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const image = await postImageService.obtenerPorId(req.params.id);
    
    // Verificar propiedad de la publicación asociada a la imagen
    const post = await postService.obtenerPorId(image.postId);
    const postAuthorId = post.userId?._id || post.userId;
    if (req.user && postAuthorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Acción no permitida. Solo puedes eliminar imágenes de tus propias publicaciones." });
    }

    await postImageService.eliminar(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = { crear, getLista, getId, remove };
