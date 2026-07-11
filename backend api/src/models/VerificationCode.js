const mongoose = require("mongoose");

const verificationCodeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    newEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    code: {
      type: String,
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 600, // Elimina automáticamente el documento después de 10 minutos (600 segundos)
    },
  },
  {
    versionKey: false,
  }
);

// Asegurar índice único por usuario o por combinación para evitar registros redundantes
verificationCodeSchema.index({ userId: 1 }, { unique: true });

module.exports = mongoose.model("VerificationCode", verificationCodeSchema);
