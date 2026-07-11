const nodemailer = require("nodemailer");
const { User, Post, VerificationCode } = require("../models");
const { ErrorNoEncontrado, ErrorDatoInvalido } = require("../utils/errors");
const { generateBlindIndex } = require("../utils/crypto");

// Configurar transporte de email tolerante a fallos
let transporter;
const getTransporter = async () => {
  if (transporter) return transporter;
  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log(`Nodemailer Ethereal listo. Usuario: ${testAccount.user}`);
  } catch (err) {
    transporter = {
      sendMail: async (options) => {
        console.log(`\n==================================================`);
        console.log(`[SIMULACIÓN EMAIL]`);
        console.log(`Para: ${options.to}`);
        console.log(`Asunto: ${options.subject}`);
        console.log(`Cuerpo: ${options.text}`);
        console.log(`==================================================\n`);
        return { messageId: "mock-id", previewUrl: null };
      }
    };
    console.log("Nodemailer: Ejecutando en modo simulacion (consola).");
  }
  return transporter;
};

const crear = async (userData) => {
  return await User.create(userData);
};

const obtenerTodos = async () => {
  return await User.find();
};

const obtenerPorId = async (id) => {
  const user = await User.findById(id).lean();
  if (!user) throw new ErrorNoEncontrado("Usuario no encontrado");
  
  const posts = await Post.find({ userId: id });
  user.Posts = posts;
  
  return user;
};

const actualizar = async (id, userData) => {
  const user = await User.findById(id);
  if (!user) throw new ErrorNoEncontrado("Usuario no encontrado");

  // Si se intenta cambiar la contraseña
  if (userData.password) {
    if (!userData.currentPassword) {
      throw new Error("Se requiere la contraseña actual para realizar la modificación.");
    }
    const isMatch = await user.comparePassword(userData.currentPassword);
    if (!isMatch) {
      throw new Error("La contraseña actual ingresada es incorrecta.");
    }
    user.password = userData.password;
    delete userData.password;
    delete userData.currentPassword;
  }

  // Actualizar el resto de campos (excluyendo email que se maneja por su propio flujo seguro)
  Object.keys(userData).forEach((key) => {
    if (key !== "email") {
      user[key] = userData[key];
    }
  });

  await user.save();
  return user;
};

const eliminar = async (id) => {
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new ErrorNoEncontrado("Usuario no encontrado");
  return user;
};

const followUser = async (userId, targetUserId) => {
  if (userId === targetUserId) throw new Error("No puedes seguirte a ti mismo");
  
  const targetUser = await User.findById(targetUserId);
  if (!targetUser) throw new ErrorNoEncontrado("Usuario a seguir no encontrado");

  await User.findByIdAndUpdate(userId, { $addToSet: { following: targetUserId } });
  await User.findByIdAndUpdate(targetUserId, { $addToSet: { followers: userId } });
  
  return { message: "Usuario seguido correctamente" };
};

const unfollowUser = async (userId, targetUserId) => {
  await User.findByIdAndUpdate(userId, { $pull: { following: targetUserId } });
  await User.findByIdAndUpdate(targetUserId, { $pull: { followers: userId } });
  
  return { message: "Dejaste de seguir al usuario" };
};

/**
 * Solicita el cambio de correo electrónico generando un código de verificación.
 */
const solicitarCambioEmail = async (userId, newEmail) => {
  if (!newEmail) throw new ErrorDatoInvalido("El nuevo correo electrónico es requerido.");

  const emailIndex = generateBlindIndex(newEmail);
  // Verificar que el correo no esté ocupado por otro usuario
  const existingUser = await User.findOne({ emailIndex });
  if (existingUser) {
    throw new ErrorDatoInvalido("El correo electrónico ya se encuentra registrado por otro usuario.");
  }

  // Generar un código numérico aleatorio de 6 dígitos
  const code = Math.floor(100000 + Math.random() * 900000).toString();

  // Almacenar el código en la base de datos (con TTL de 10 min)
  await VerificationCode.findOneAndUpdate(
    { userId },
    { newEmail, code, createdAt: new Date() },
    { upsert: true, new: true }
  );

  // Enviar correo electrónico
  const mailTransporter = await getTransporter();
  const mailOptions = {
    from: '"Break! Soporte" <no-reply@breakapp.com>',
    to: newEmail,
    subject: "Código de verificación para cambio de correo",
    text: `Hola. Tu código de verificación para confirmar el cambio de correo electrónico es: ${code}. Este código expirará en 10 minutos.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
        <h2 style="color: #0095f6; text-align: center;">Break! Social App</h2>
        <p>Hola,</p>
        <p>Recibimos una solicitud para cambiar tu dirección de correo electrónico en Break!.</p>
        <div style="background-color: #f4f4f4; padding: 15px; border-radius: 6px; text-align: center; margin: 20px 0;">
          <span style="font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #333;">${code}</span>
        </div>
        <p style="color: #777; font-size: 12px; text-align: center;">Este código expirará en 10 minutos por razones de seguridad.</p>
      </div>
    `
  };

  const info = await mailTransporter.sendMail(mailOptions);
  
  // Imprimir en consola de manera destacada para facilitar desarrollo
  console.log(`\n==================================================`);
  console.log(`CODIGO DE VERIFICACION GENERADO PARA ${newEmail}: ${code}`);
  if (info.previewUrl || nodemailer.getTestMessageUrl(info)) {
    const preview = info.previewUrl || nodemailer.getTestMessageUrl(info);
    console.log(`Ver preview de email en: ${preview}`);
  }
  console.log(`==================================================\n`);

  return { message: "Código de verificación enviado correctamente." };
};

/**
 * Valida el código de verificación y aplica el cambio de correo.
 */
const verificarCambioEmail = async (userId, code, newEmail) => {
  if (!code || !newEmail) {
    throw new ErrorDatoInvalido("El código y el nuevo correo son requeridos.");
  }

  // Buscar el código en la base de datos
  const record = await VerificationCode.findOne({ userId });
  if (!record || record.code !== code || record.newEmail !== newEmail) {
    throw new ErrorDatoInvalido("El código de verificación es incorrecto, no corresponde al correo, o ha expirado.");
  }

  // Actualizar el correo en el usuario
  const user = await User.findById(userId);
  if (!user) throw new ErrorNoEncontrado("Usuario no encontrado.");

  user.email = newEmail;
  await user.save(); // disparará el setter (encriptación) y pre-save (emailIndex)

  // Eliminar el código usado
  await VerificationCode.deleteOne({ _id: record._id });

  return user;
};

module.exports = {
  crear,
  obtenerTodos,
  obtenerPorId,
  actualizar,
  eliminar,
  followUser,
  unfollowUser,
  solicitarCambioEmail,
  verificarCambioEmail
};
