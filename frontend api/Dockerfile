FROM node:20

WORKDIR /app

# Copiar archivos de definición de paquetes
COPY package*.json ./

# Instalar dependencias
RUN npm install

# Copiar todo el código del frontend
COPY . .

# Exponer el puerto del servidor de desarrollo de Vite
EXPOSE 5173

# Iniciar Vite exponiendo el host para poder acceder desde fuera del contenedor
CMD ["npm", "run", "dev", "--", "--host"]
