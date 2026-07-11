const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const argon2 = require("argon2");
const { encryptEmail, decryptEmail, generateBlindIndex } = require("../utils/crypto");

const userSchema = new mongoose.Schema(
  {
    nickName: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      get: decryptEmail,
      set: encryptEmail
    },
    // Índice ciego único para búsquedas rápidas cifradas de emails
    emailIndex: {
      type: String,
      unique: true,
      sparse: true
    },
    password: {
      type: String,
      required: true,
    },
    bio: {
      type: String,
      default: "",
    },
    displayName: {
      type: String,
      default: null,
      trim: true,
    },
    avatar: {
      type: String,
      default: null,
    },
    showLikesPrivacy: {
      type: Boolean,
      default: true,
    },
    showViewsPrivacy: {
      type: Boolean,
      default: true,
    },
    showCommentsPrivacy: {
      type: Boolean,
      default: true,
    },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  {
    timestamps: true,
    versionKey: false,
    // Obligatorio para que los getters/setters se apliquen al serializar JSON
    toJSON: { getters: true },
    toObject: { getters: true }
  }
);

// Hash automático de contraseña y cálculo del Blind Index antes de guardar
userSchema.pre("save", async function () {
  // 1. Cifrado de Contraseña
  if (this.isModified("password")) {
    this.password = await argon2.hash(this.password);
  }

  // 2. Generación del Blind Index del Email
  if (this.isModified("email") && this.email) {
    this.emailIndex = generateBlindIndex(this.email);
  }
});

// Método de instancia para comparar contraseñas (soporta migración automática de bcrypt a argon2)
userSchema.methods.comparePassword = async function (candidatePassword) {
  // Si comienza con marcas clásicas de bcrypt ($2a$, $2b$, etc.)
  if (this.password.startsWith("$2a$") || this.password.startsWith("$2b$") || this.password.startsWith("$2y$")) {
    const isMatch = await bcrypt.compare(candidatePassword, this.password);
    if (isMatch) {
      // Re-hasheamos a Argon2 de manera transparente para actualizar la cuenta
      this.password = await argon2.hash(candidatePassword);
      await this.save();
    }
    return isMatch;
  }
  // De lo contrario, verificar directamente con Argon2
  return argon2.verify(this.password, candidatePassword);
};

module.exports = mongoose.model("User", userSchema);
