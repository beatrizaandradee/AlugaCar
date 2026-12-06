const { Schema } = require('mongoose');
const Usuario = require('./Usuario');
const { PERFIS, MAX_EMPREGOS } = require('../domain/constantes');
const { validarCPF, somenteDigitos, calcularRendaTotal } = require('../domain/regras');

/** Vínculo empregatício e o rendimento associado (até 3 por cliente). */
const empregoSchema = new Schema({
  entidade: { type: String, required: [true, 'Informe a entidade empregadora.'], trim: true, maxlength: 120 },
  rendimento: { type: Number, required: [true, 'Informe o rendimento.'], min: [0, 'Rendimento não pode ser negativo.'] }
});

const clienteSchema = new Schema({
  cpf: {
    type: String,
    required: [true, 'Informe o CPF.'],
    set: somenteDigitos,
    validate: { validator: validarCPF, message: 'CPF inválido.' }
  },
  rg: { type: String, required: [true, 'Informe o RG.'], trim: true, uppercase: true, maxlength: 20 },
  profissao: { type: String, required: [true, 'Informe a profissão.'], trim: true, maxlength: 80 },
  empregos: {
    type: [empregoSchema],
    default: [],
    validate: {
      validator: (lista) => lista.length <= MAX_EMPREGOS,
      message: `Um cliente pode ter no máximo ${MAX_EMPREGOS} vínculos de empregador/rendimento.`
    }
  }
});

// CPF único apenas entre documentos que possuem CPF (agentes não têm).
clienteSchema.index({ cpf: 1 }, { unique: true, partialFilterExpression: { cpf: { $type: 'string' } } });

clienteSchema.virtual('rendaTotal').get(function rendaTotal() {
  return calcularRendaTotal(this.empregos);
});

module.exports = Usuario.discriminator(PERFIS.CLIENTE, clienteSchema);
