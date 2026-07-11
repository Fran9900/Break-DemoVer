const crypto = require("crypto");

const algorithm = "aes-256-gcm";
const key = Buffer.from(
  process.env.EMAIL_ENCRYPTION_KEY || "d7a98c8c5c7d81a9c3b8b9f1d0a5e8f498c8c5c7d81a9c3b8b9f1d0a5e8f4123",
  "hex"
);

/**
 * Cifra un correo electrónico usando AES-256-GCM.
 * Retorna el formato iv:encryptedText:authTag en hexadecimal.
 */
const encryptEmail = (text) => {
  if (!text) return text;
  // Si ya tiene formato cifrado (por ejemplo, en guardados redundantes), no volver a cifrar
  if (text.split(":").length === 3) return text;

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");
  return `${iv.toString("hex")}:${encrypted}:${authTag}`;
};

/**
 * Descifra un correo electrónico cifrado con AES-256-GCM.
 * Soporta correos electrónicos antiguos en texto plano de forma transparente.
 */
const decryptEmail = (encryptedText) => {
  if (!encryptedText) return encryptedText;
  const parts = encryptedText.split(":");
  if (parts.length !== 3) {
    // Si no tiene 3 secciones delimitadas por dos puntos, asumimos texto plano
    return encryptedText;
  }

  try {
    const [ivHex, encryptedHex, authTagHex] = parts;
    const iv = Buffer.from(ivHex, "hex");
    const authTag = Buffer.from(authTagHex, "hex");
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(encryptedHex, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch (err) {
    // En caso de fallo de descifrado, devolvemos el texto cifrado original para evitar corrupciones
    return encryptedText;
  }
};

/**
 * Genera un índice ciego (Blind Index) determinista usando HMAC-SHA256 y un salt.
 * Permite buscar registros de email con un índice único sin exponer el valor original.
 */
const generateBlindIndex = (email) => {
  if (!email) return email;
  const salt = process.env.BLIND_INDEX_SALT || "breakcore_secure_blind_index_salt_12345";
  return crypto.createHmac("sha256", salt).update(email.toLowerCase().trim()).digest("hex");
};

module.exports = { encryptEmail, decryptEmail, generateBlindIndex };
