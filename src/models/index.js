/** Ponto único de importação dos models (garante o registro dos discriminators). */
const Usuario = require('./Usuario');
const Cliente = require('./Cliente');
const Agente = require('./Agente');
const Automovel = require('./Automovel');
const Pedido = require('./Pedido');
const ContratoCredito = require('./ContratoCredito');

module.exports = { Usuario, Cliente, Agente, Automovel, Pedido, ContratoCredito };
