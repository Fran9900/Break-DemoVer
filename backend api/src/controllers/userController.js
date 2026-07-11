const { userService } = require("../services");

const crear = async (req, res, next) => {
  try {
    const user = await userService.crear(req.body);
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

const getLista = async (req, res, next) => {
  try {
    const users = await userService.obtenerTodos();
    res.json(users);
  } catch (error) {
    next(error);
  }
};

const getId = async (req, res, next) => {
  try {
    const user = await userService.obtenerPorId(req.params.id);
    res.json(user);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    // Validar que el usuario autenticado es quien intenta actualizar
    if (req.user && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ error: "Acción no permitida. Solo puedes actualizar tu propio perfil." });
    }
    const user = await userService.actualizar(req.params.id, req.body);
    res.json(user);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    // Validar que el usuario autenticado es quien intenta eliminar
    if (req.user && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ error: "Acción no permitida. Solo puedes eliminar tu propio perfil." });
    }
    await userService.eliminar(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

const follow = async (req, res, next) => {
  try {
    // Validar que el usuario autenticado es el seguidor
    if (req.user && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ error: "Acción no permitida. Solo puedes realizar acciones de seguimiento en tu nombre." });
    }
    const result = await userService.followUser(req.params.id, req.body.targetUserId);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const unfollow = async (req, res, next) => {
  try {
    // Validar que el usuario autenticado es el seguidor
    if (req.user && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ error: "Acción no permitida. Solo puedes realizar acciones de seguimiento en tu nombre." });
    }
    const result = await userService.unfollowUser(req.params.id, req.body.targetUserId);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const uploadAvatar = async (req, res, next) => {
  try {
    // Validar que el usuario autenticado es el mismo
    if (req.user && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ error: "Acción no permitida. Solo puedes subir fotos a tu propio perfil." });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Se requiere un archivo de imagen válido" });
    }
    const url = `/uploads/${req.file.filename}`;
    const user = await userService.actualizar(req.params.id, { avatar: url });
    res.json(user);
  } catch (error) {
    next(error);
  }
};

/**
 * Solicita el código de verificación para cambiar el correo electrónico del usuario autenticado.
 */
const requestEmailChange = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { newEmail } = req.body;
    const result = await userService.solicitarCambioEmail(userId, newEmail);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Verifica el código recibido y aplica el cambio de correo electrónico del usuario autenticado.
 */
const verifyEmailChange = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { code, newEmail } = req.body;
    const user = await userService.verificarCambioEmail(userId, code, newEmail);
    
    // Devolvemos el usuario sin la contraseña sensible
    const userWithoutPassword = user.toObject();
    delete userWithoutPassword.password;
    
    res.json({ message: "Correo electrónico actualizado correctamente.", user: userWithoutPassword });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  crear,
  getLista,
  getId,
  update,
  remove,
  follow,
  unfollow,
  uploadAvatar,
  requestEmailChange,
  verifyEmailChange
};
