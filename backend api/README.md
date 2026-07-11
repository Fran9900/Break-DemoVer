# BreakCore API - Backend Engine

API REST robusta y de alto rendimiento que sirve como motor (backend) para la red social **Break!**. Diseñada como un proyecto fullstack premium orientado a portafolio, esta API está construida con **Node.js, Express, MongoDB (Mongoose), Multer, Joi y autenticación basada en tokens JWT**.

---

## 🚀 Características Clave

1. **Gestión de Usuarios y Relaciones**:
   * Registro seguro y autenticación con contraseñas cifradas y tokens JWT.
   * Sistema dinámico de seguidores y seguidos (*Followers / Following*).

2. **Publicaciones e Imágenes (Posts)**:
   * Creación, actualización y eliminación de posts con soporte de carga física de múltiples imágenes a través de **Multer**.
   * Sistema real de "Me gusta" (Likes) persistidos en la base de datos de MongoDB.

3. **Comentarios y Reglas de Negocio**:
   * Creación y administración de comentarios asociados a publicaciones.
   * Filtro automatizado de comentarios antiguos: oculta los comentarios cuya antigüedad supere el límite configurable en meses (por defecto 6 meses) mediante variables de entorno.

4. **Etiquetado (Tags)**:
   * Categorización de posts con tags únicos asociados en relaciones de muchos a muchos.

5. **Documentación del API**:
   * Documentación interactiva y autodescriptiva generada con **Swagger UI** (conforme al estándar OpenAPI 3.0).

---

## 🛠️ Tecnologías y Librerías Utilizadas

* **Runtime**: [Node.js](https://nodejs.org/)
* **Framework Web**: [Express.js](https://expressjs.com/) (v5.x)
* **Base de Datos**: [MongoDB](https://www.mongodb.com/) con [Mongoose ODM](https://mongoosejs.com/) (v9.x)
* **Validación de Datos**: [Joi](https://joi.dev/)
* **Carga de Archivos**: [Multer](https://github.com/expressjs/multer)
* **Documentación**: [Swagger UI Express](https://github.com/scottie198x/swagger-ui-express)
* **Seguridad**: [Bcrypt.js](https://github.com/dcodeIO/bcrypt.js) y [JSON Web Token (JWT)](https://jwt.io/)

---

## ⚙️ Configuración del Entorno

Para ejecutar la API en modo local, crea un archivo `.env` en la raíz del backend basándote en el archivo `.env.example`:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/breakcore
JWT_SECRET=tu_clave_secreta_super_segura
COMMENT_VISIBILITY_MONTHS=6
```

---

## 📦 Instalación y Ejecución

1. **Instalar dependencias**:
   ```bash
   npm install
   ```

2. **Iniciar servidor en desarrollo (con Nodemon)**:
   ```bash
   npm run dev
   ```

3. **Acceder a la documentación interactive**:
   Una vez iniciado, abre [http://localhost:3000/api-docs](http://localhost:3000/api-docs) en tu navegador para ver y probar los endpoints interactivos en tiempo real.
