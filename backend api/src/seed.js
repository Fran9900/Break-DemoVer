require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/database");
const { User, Post, PostImage, Comment, Tag } = require("./models");

const seedDatabase = async () => {
  try {
    console.log("Conectando a la base de datos para inicializacion...");
    await connectDB();

    console.log("Limpiando colecciones existentes...");
    await User.deleteMany({});
    await Post.deleteMany({});
    await PostImage.deleteMany({});
    await Comment.deleteMany({});
    await Tag.deleteMany({});

    console.log("Colecciones limpias. Creando usuarios de prueba...");

    // Se crean uno por uno para disparar los hooks de pre-save (hashing de contrasenas con Argon2id y generacion de blind indexes)
    const user1 = await User.create({
      nickName: "lucas_dev",
      email: "lucas@mail.com",
      password: "password123",
      bio: "Desarrollador de software y entusiasta del codigo abierto.",
      displayName: "Lucas Dev",
      avatar: null
    });

    const user2 = await User.create({
      nickName: "sofia_art",
      email: "sofia@mail.com",
      password: "password123",
      bio: "Artista digital interesada en la estetica glassmorphic y diseño UI.",
      displayName: "Sofia Art",
      avatar: null
    });

    const user3 = await User.create({
      nickName: "marina_photo",
      email: "marina@mail.com",
      password: "password123",
      bio: "Fotografa amateur buscando capturar momentos cotidianos.",
      displayName: "Marina Photo",
      avatar: null
    });

    const user4 = await User.create({
      nickName: "break_admin",
      email: "admin@mail.com",
      password: "admin123",
      bio: "Cuenta administradora oficial para pruebas de la plataforma.",
      displayName: "Administrador Break!",
      avatar: null
    });

    console.log("Usuarios creados. Estableciendo relaciones de seguimiento...");
    // Lucas sigue a Sofia y Marina
    user1.following.push(user2._id, user3._id);
    user2.followers.push(user1._id);
    user3.followers.push(user1._id);

    // Sofia sigue a Lucas
    user2.following.push(user1._id);
    user1.followers.push(user2._id);

    // Marina sigue a Lucas y Sofia
    user3.following.push(user1._id, user2._id);
    user1.followers.push(user3._id);
    user2.followers.push(user3._id);

    await user1.save();
    await user2.save();
    await user3.save();

    console.log("Creando etiquetas (Tags)...");
    const tagFotografia = await Tag.create({ name: "fotografia" });
    const tagDesarrollo = await Tag.create({ name: "desarrollo" });
    const tagDiseño = await Tag.create({ name: "diseño" });
    const tagBreakcore = await Tag.create({ name: "breakcore" });

    console.log("Creando publicaciones...");

    // Post 1: Lucas (Desarrollo y Setup)
    const post1 = await Post.create({
      description: "Comparto mi nuevo setup enfocado en minimalismo y productividad. Que les parece?",
      userId: user1._id,
      tags: [tagDesarrollo._id, tagBreakcore._id],
      likes: [user2._id, user3._id],
      views: 12,
      viewers: [user2._id, user3._id]
    });

    await PostImage.create([
      { url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=600", postId: post1._id },
      { url: "https://images.unsplash.com/photo-1618477388954-7852f32655ec?q=80&w=600", postId: post1._id },
      { url: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=600", postId: post1._id }
    ]);

    // Post 2: Sofia (Diseño Glassmorphic)
    const post2 = await Post.create({
      description: "Experimentando con la tendencia Glassmorphism en interfaces web modernas. El blur de fondo es increible.",
      userId: user2._id,
      tags: [tagDiseño._id],
      likes: [user1._id, user3._id],
      views: 8,
      viewers: [user1._id, user3._id]
    });

    await PostImage.create([
      { url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600", postId: post2._id },
      { url: "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?q=80&w=600", postId: post2._id }
    ]);

    // Post 3: Marina (Fotografia Paisaje)
    const post3 = await Post.create({
      description: "Captura realizada durante la puesta de sol de ayer en la costa.",
      userId: user3._id,
      tags: [tagFotografia._id],
      likes: [user2._id],
      views: 5,
      viewers: [user2._id]
    });

    await PostImage.create([
      { url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=600", postId: post3._id }
    ]);

    console.log("Creando comentarios con estructura anidada de 3 niveles...");

    // Comentario Nivel 1 (Marina en el Post de Sofia)
    const comment1 = await Comment.create({
      content: "Excelente trabajo, me encanta la seleccion de colores!",
      userId: user3._id,
      postId: post2._id,
      parentId: null
    });

    // Comentario Nivel 2 (Sofia responde a Marina)
    const comment2 = await Comment.create({
      content: "Muchas gracias Marina! Me costo bastante definir los degradados de fondo.",
      userId: user2._id,
      postId: post2._id,
      parentId: comment1._id
    });

    // Comentario Nivel 3 (Marina responde al comentario de Sofia)
    const comment3 = await Comment.create({
      content: "Se nota mucho el esfuerzo, quedo sumamente prolijo.",
      userId: user3._id,
      postId: post2._id,
      parentId: comment2._id
    });

    // Comentario simple en Post 1 (Sofia en el post de Lucas)
    await Comment.create({
      content: "Ese setup se ve increible Lucas. Super limpio.",
      userId: user2._id,
      postId: post1._id,
      parentId: null
    });

    console.log("Base de datos inicializada exitosamente con datos simulados.");
    mongoose.connection.close();
  } catch (error) {
    console.error("Error al inicializar la base de datos:", error);
    mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();
