const jwt = require("jsonwebtoken");
const { User } = require("../models");
const { ErrorDatoInvalido, ErrorNoEncontrado } = require("../utils/errors");
const { generateBlindIndex } = require("../utils/crypto");

/**
 * Genera un token JWT firmado con el ID del usuario.
 */
const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

/**
 * Registra un nuevo usuario.
 * El modelo User hashea automáticamente la contraseña y cifra el email.
 */
const register = async ({ nickName, email, password }) => {
  const emailIndex = generateBlindIndex(email);
  // Verificar si ya existe el nickName o emailIndex
  const existing = await User.findOne({ $or: [{ nickName }, { emailIndex }] });
  if (existing) {
    const field = existing.nickName === nickName ? "nickName" : "email";
    throw new ErrorDatoInvalido(`El ${field} "${field === "nickName" ? nickName : email}" ya está en uso`);
  }

  const user = new User({ nickName, email, password });
  await user.save(); // dispara el hook pre-save (hash y cifrado)

  const userWithoutPassword = user.toObject();
  delete userWithoutPassword.password;

  return { message: "Usuario registrado correctamente", user: userWithoutPassword };
};

/**
 * Autentica un usuario por nickName o email y retorna un token JWT.
 */
const login = async ({ emailOrNickName, password }) => {
  if (!emailOrNickName || !password) {
    throw new ErrorDatoInvalido("Email/usuario y contraseña son requeridos");
  }

  const emailIndex = generateBlindIndex(emailOrNickName);
  // Buscar por emailIndex (blind index) o nickName
  const user = await User.findOne({
    $or: [{ emailIndex }, { nickName: emailOrNickName }],
  });

  if (!user) {
    throw new ErrorDatoInvalido("Credenciales incorrectas");
  }

  // Comparar contraseña con el hash almacenado (soporta bcrypt y argon2)
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ErrorDatoInvalido("Credenciales incorrectas");
  }

  const token = signToken(user._id);

  const userWithoutPassword = user.toObject();
  delete userWithoutPassword.password;

  return { token, user: userWithoutPassword };
};

/**
 * Retorna el perfil del usuario autenticado (sin contraseña).
 */
const getMe = async (userId) => {
  const user = await User.findById(userId).select("-password").lean();
  if (!user) throw new ErrorNoEncontrado("Usuario no encontrado");
  return user;
};

module.exports = { register, login, getMe };
