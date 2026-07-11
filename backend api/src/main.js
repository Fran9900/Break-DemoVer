require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");
const connectDB = require("./config/database");
const routes = require("./routes");
const errorHandler = require("./middlewares/errorHandler");

const app = express();
const PORT = process.env.PORT || 3000;

// ---- CORS ----
// Permite peticiones cross-origin desde el frontend (Vite dev server)
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ---- Body Parsing ----
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- Swagger ----
const swaggerDocument = YAML.load(path.join(__dirname, "docs", "swagger.yaml"));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get("/", (req, res) => res.redirect("/api-docs"));

// ---- Archivos estáticos (uploads) ----
app.use("/uploads", express.static(path.join(__dirname, "../assets/uploads")));

// ---- Rutas ----
app.use("/", routes);

// ---- Manejador de errores ----
app.use(errorHandler);

// ---- Inicio del servidor ----
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\nBreakCore API escuchando en http://localhost:${PORT}`);
    console.log(`Documentacion disponible en http://localhost:${PORT}/api-docs\n`);
  });
});

module.exports = app;
