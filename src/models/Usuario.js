const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const enderecoSchema = require('./schemas/enderecoSchema');

const { Schema } = mongoose;

/**
 * Usuario (classe base, abstrata no diagrama de classes).
 * Cliente e Agente são "discriminators" do Mongoose: herdam estes campos e
 * ficam na MESMA coleção ("usuarios"), diferenciados pelo campo "perfil".
 * É o perfil que define as operações permitidas a cada usuário.
 */
const usuarioSchema = new Schema(
  {
    nome: { type: String, required: [true, 'Informe o nome.'], trim: true, minlength: 3, maxlength: 120 },
    email: {
      type: String,
      required: [true, 'Informe o e-mail.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'E-mail inválido.']
    },
    senhaHash: { type: String, required: true, select: false },
    telefone: { type: String, trim: true, maxlength: 20, default: '' },
    endereco: { type: enderecoSchema, required: [true, 'Informe o endereço.'] }
  },
  {
    collection: 'usuarios',
    discriminatorKey: 'perfil',
    timestamps: { createdAt: 'dataCadastro', updatedAt: 'dataAtualizacao' },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

usuarioSchema.statics.gerarHashSenha = function gerarHashSenha(senha) {
  return bcrypt.hash(String(senha), 10);
};

usuarioSchema.methods.verificarSenha = function verificarSenha(senha) {
  return bcrypt.compare(String(senha), this.senhaHash);
};

module.exports = mongoose.model('Usuario', usuarioSchema);
