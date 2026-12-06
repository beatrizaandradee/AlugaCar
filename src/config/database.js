const mongoose = require('mongoose');

/**
 * Abre a conexão com o MongoDB usando o Mongoose.
 * A URI vem da variável de ambiente MONGODB_URI (ver .env.example).
 */
async function conectarBanco(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error('Variável MONGODB_URI não definida. Copie .env.example para .env.');
  }
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log(`[db] Conectado ao MongoDB: ${mongoose.connection.name}`);
  return mongoose.connection;
}

async function desconectarBanco() {
  await mongoose.disconnect();
}

module.exports = { conectarBanco, desconectarBanco };
