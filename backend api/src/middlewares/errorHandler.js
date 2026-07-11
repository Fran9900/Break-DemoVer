const errorHandler = (err, req, res, next) => {
  console.error(`[${new Date().toISOString()}] ERROR:`, err.message || err);

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ error: "El archivo es demasiado grande (máximo 5MB por imagen)" });
  }

  if (err.message && (err.message.includes("permiten") || err.message.includes("Multer") || err.message.includes("multipart"))) {
    return res.status(400).json({ error: err.message });
  }

  if (err.name === "ErrorNoEncontrado") {
    return res.status(404).json({ error: err.message });
  }

  if (err.name === "ErrorDatoInvalido") {
    return res.status(400).json({ error: err.message });
  }

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({ error: "Error de validación", detalles: messages });
  }

  if (err.name === "MongoServerError" && err.code === 11000) {
    let field = Object.keys(err.keyValue || {})[0] || "campo";
    let value = err.keyValue?.[field] || "";
    if (field === "emailIndex") {
      field = "correo electrónico";
      value = "indicado";
    }
    return res.status(409).json({
      error: `El ${field} "${value}" ya se encuentra registrado`,
    });
  }

  if (err.name === "CastError" && err.kind === "ObjectId") {
    return res.status(400).json({ error: "Formato de ID inválido" });
  }

  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({ error: "Token inválido" });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({ error: "El token ha expirado" });
  }

  res.status(500).json({ error: "Error interno del servidor" });
};

module.exports = errorHandler;
