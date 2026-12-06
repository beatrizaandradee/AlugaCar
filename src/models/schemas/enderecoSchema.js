const { Schema } = require('mongoose');

/** Endereço embutido (subdocumento) — usado por Cliente e Agente. */
const enderecoSchema = new Schema(
  {
    logradouro: { type: String, required: [true, 'Informe o logradouro.'], trim: true, maxlength: 150 },
    numero: { type: String, required: [true, 'Informe o número.'], trim: true, maxlength: 10 },
    complemento: { type: String, trim: true, maxlength: 60, default: '' },
    bairro: { type: String, required: [true, 'Informe o bairro.'], trim: true, maxlength: 80 },
    cidade: { type: String, required: [true, 'Informe a cidade.'], trim: true, maxlength: 80 },
    uf: {
      type: String,
      required: [true, 'Informe a UF.'],
      uppercase: true,
      trim: true,
      match: [/^[A-Z]{2}$/, 'UF deve ter 2 letras.']
    },
    cep: {
      type: String,
      required: [true, 'Informe o CEP.'],
      set: (v) => String(v ?? '').replace(/\D/g, ''),
      match: [/^\d{8}$/, 'CEP deve ter 8 dígitos.']
    }
  },
  { _id: false }
);

enderecoSchema.virtual('formatado').get(function formatado() {
  const compl = this.complemento ? `, ${this.complemento}` : '';
  const cep = this.cep ? ` — CEP ${this.cep.replace(/(\d{5})(\d{3})/, '$1-$2')}` : '';
  return `${this.logradouro}, ${this.numero}${compl} — ${this.bairro}, ${this.cidade}/${this.uf}${cep}`;
});

module.exports = enderecoSchema;
