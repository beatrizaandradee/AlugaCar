require('dotenv').config();

const { conectarBanco } = require('./config/database');
const criarApp = require('./app');

const PORTA = Number(process.env.PORT) || 3000;

async function iniciar() {
  try {
    await conectarBanco();
    const app = criarApp();
    app.listen(PORTA, () => {
      console.log(`[http] AlugaCar disponível em http://localhost:${PORTA}`);
    });
  } catch (err) {
    console.error('[erro] Não foi possível iniciar a aplicação:', err.message);
    process.exit(1);
  }
}

iniciar();
