const { Schema } = require('mongoose');
const Usuario = require('./Usuario');
const { PERFIS, TIPOS_AGENTE } = require('../domain/constantes');
const { validarCNPJ, somenteDigitos } = require('../domain/regras');

/**
 * Agente: representa uma Empresa ou um Banco.
 * Analisa financeiramente os pedidos; bancos também concedem contratos de crédito.
 */
const agenteSchema = new Schema({
  tipo: {
    type: String,
    required: [true, 'Informe o tipo do agente.'],
    enum: { values: Object.values(TIPOS_AGENTE), message: 'Tipo de agente deve ser Empresa ou Banco.' }
  },
  cnpj: {
    type: String,
    required: [true, 'Informe o CNPJ.'],
    set: somenteDigitos,
    validate: { validator: validarCNPJ, message: 'CNPJ inválido.' }
  },
  razaoSocial: { type: String, required: [true, 'Informe a razão social.'], trim: true, maxlength: 150 },
  responsavel: { type: String, trim: true, maxlength: 120, default: '' },
  codigoBanco: {
    type: String,
    trim: true,
    default: '',
    validate: {
      validator(v) {
        return !v || /^\d{3}$/.test(v);
      },
      message: 'Código do banco (COMPE) deve ter 3 dígitos.'
    }
  }
});

agenteSchema.index({ cnpj: 1 }, { unique: true, partialFilterExpression: { cnpj: { $type: 'string' } } });

agenteSchema.virtual('ehBanco').get(function ehBanco() {
  return this.tipo === TIPOS_AGENTE.BANCO;
});

module.exports = Usuario.discriminator(PERFIS.AGENTE, agenteSchema);
