# Break! Social App

Break! es una aplicacion social moderna inspirada en Instagram, diseñada sobre una arquitectura SPA (Single Page Application) desacoplada con backend en Node.js/Express y frontend en React (Vite). El sistema esta pensado para demostrar practicas avanzadas de desarrollo, accesibilidad y proteccion de datos sensibles.

---

## Proposito de la Aplicacion
El objetivo del proyecto es ofrecer una plataforma social interactiva rapida, responsiva y altamente segura. Sirve como demostracion tecnica de implementaciones de diseño dinamico (temas intercambiables en tiempo real, glassmorphism), adaptabilidad para personas con discapacidad visual (zoom dinamico) y tecnicas modernas de ciberseguridad en base de datos.

---

## Funcionalidades y Subfuncionalidades

### 1. Panel Visual y Accesibilidad
* Temas en tiempo real: Selector dinamico de apariencias (Tema Oscuro Puro, Tema Claro y Tema Glassmorphic con filtros de desenfoque de fondo).
* Distribucion de barra lateral: Alternancia entre vista expandida (con texto e iconos) y compacta (solo iconos) para optimizar el espacio de lectura.
* Zoom interactivo de interfaz: Deslizador de escala que ajusta de forma dinamica el tamaño relativo del texto y los componentes entre 80% y 160% (especial para personas con disminucion visual).

### 2. Publicaciones y Multimedia
* Carrusel de imagenes: Soporte para crear publicaciones que contengan entre 1 y 6 imagenes.
* Carga mixta: Las imagenes de los carruseles pueden ser subidas tanto desde archivos locales del dispositivo como a traves de URLs web directas.
* Navegacion fluida: Desplazamiento horizontal interactivo para visualizar los carruseles de imagenes.

### 3. Comentarios Anidados en Cascada
* Estructura jerarquica: Soporte para hilos de conversacion estructurados de hasta 3 niveles de profundidad (Comentario -> Respuesta -> Contestacion de respuesta).
* Moderacion: El creador del comentario o de la publicacion puede eliminar el contenido de forma segura.

### 4. Seguridad de Datos
* Hashing de contraseñas: Implementacion de Argon2id para el resguardo de credenciales.
* Cifrado en reposo (AES-256-GCM): El correo electronico de los usuarios se almacena encriptado de forma simetrica en la base de datos.
* Indices ciegos (Blind Indexes): Busqueda exacta de correos mediante HMAC-SHA256 para permitir logins y verificaciones unicas sin necesidad de descifrar la base de datos completa.
* Control de fuerza bruta: Limitador de peticiones (Rate Limiting) establecido en un maximo de 10 intentos cada 15 minutos en los endpoints criticos de inicio de sesion y registro.
* Flujo seguro de cambio de correo: Generacion de codigos numericos temporales de 6 digitos con expiracion automatica mediante indices TTL de MongoDB de 10 minutos.

---

## Base de Datos Simulada (Datos Pre-armados)
Para facilitar las pruebas de la aplicacion sin necesidad de crear datos manualmente, el sistema incluye un inicializador de datos (seeder). La base de datos simulada incluye las siguientes cuentas de prueba:

* **lucas_dev** (Contraseña: `password123`)
  * Perfil: Desarrollador de software.
  * Datos cargados: Publicacion con 3 imagenes de tecnologia, sigue a otros usuarios y tiene comentarios y me gustas recibidos.
* **sofia_art** (Contraseña: `password123`)
  * Perfil: Artista digital.
  * Datos cargados: Publicacion sobre diseño glassmorphic con 2 imagenes de Unsplash, sigue a Lucas y tiene un hilo de comentarios interactivo.
* **marina_photo** (Contraseña: `password123`)
  * Perfil: Fotografa amateur.
  * Datos cargados: Publicacion de paisaje con una imagen. Sigue a Lucas y Sofia, y origino el hilo de comentarios de 3 niveles en el post de Sofia.
* **break_admin** (Contraseña: `admin123`)
  * Perfil: Administrador oficial de pruebas.

---

## Guia de Instalacion y Uso

### Requisitos Previos
* Node.js (Version 18 o superior)
* MongoDB corriendo en el puerto 27017 (o un cluster de MongoDB Atlas)

---

### Opcion A: Instalacion Local Estandar

#### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/break-social-app.git
cd break-social-app
```

#### 2. Configurar y Ejecutar el Backend
1. Ingresa a la carpeta del servidor:
   ```bash
   cd "backend api"
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Crea tu archivo de configuracion `.env` copiando el ejemplo:
   ```bash
   cp .env.example .env
   ```
4. Inicializa la base de datos con los datos simulados de prueba:
   ```bash
   npm run seed
   ```
5. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   El servidor correra en: `http://localhost:3000`

#### 3. Configurar y Ejecutar el Frontend
1. Abre otra terminal en la raiz del proyecto e ingresa a la carpeta del cliente:
   ```bash
   cd "frontend api"
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Inicia el cliente de Vite:
   ```bash
   npm run dev
   ```
   El cliente abrira de forma automatica en: `http://localhost:5173`

---

### Opcion B: Ejecucion Unificada con Docker
Si dispones de Docker y Docker Desktop en tu sistema, puedes omitir la instalacion local de Node.js y MongoDB:

1. Abre una terminal en la raiz del proyecto.
2. Ejecuta el comando de compilacion e inicio:
   ```bash
   docker-compose up --build
   ```
3. Abre tu navegador e ingresa a `http://localhost:5173` para usar la aplicacion.
4. Para detener la ejecucion y limpiar los contenedores, usa:
   ```bash
   docker-compose down
   ```

---

## Consultar la Base de Datos mediante Swagger

El backend expone una interfaz interactiva de documentacion y pruebas bajo el estandar OpenAPI (Swagger). Esto permite probar endpoints y consultar la base de datos de manera interactiva sin usar clientes externos:

1. Con el backend en ejecucion, ingresa a: **`http://localhost:3000/api-docs`**
2. Dirigete a la seccion **Auth** y haz click en `POST /auth/login`.
3. Haz click en el boton **Try it out** e ingresa las credenciales de uno de los usuarios pre-armados (por ejemplo, usuario `lucas_dev` y contraseña `password123`).
4. Haz click en **Execute**. El servidor retornara un token JWT en el cuerpo de la respuesta.
5. Copia el token recibido (sin comillas).
6. Sube al inicio de la pagina de Swagger y haz click en el boton **Authorize** (con el candado). Pega el token y confirma.
7. Ahora podras ejecutar peticiones autenticadas directas (como obtener perfiles, crear publicaciones o listar comentarios) directamente desde el navegador.
