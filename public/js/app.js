/* AlugaCar — melhorias progressivas de interface (o sistema funciona sem JavaScript). */
(function () {
  'use strict';

  const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  /* Confirmação antes de ações destrutivas: <form data-confirmar="Mensagem"> */
  document.querySelectorAll('form[data-confirmar]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      if (!window.confirm(form.dataset.confirmar)) e.preventDefault();
    });
  });

  /* Fechar alertas */
  document.querySelectorAll('.alerta-fechar').forEach((btn) => {
    btn.addEventListener('click', () => btn.closest('.alerta').remove());
  });

  /* Máscaras simples de CPF, CNPJ, CEP e telefone */
  const mascaras = {
    cpf: (d) => d.slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'),
    cnpj: (d) => d.slice(0, 14).replace(/(\d{2})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1/$2').replace(/(\d{4})(\d{1,2})$/, '$1-$2'),
    cep: (d) => d.slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2'),
    telefone: (d) => d.slice(0, 11).replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4,5})(\d{4})$/, '$1-$2')
  };
  document.querySelectorAll('[data-mascara]').forEach((input) => {
    const aplicar = mascaras[input.dataset.mascara];
    if (!aplicar) return;
    const formatar = () => { input.value = aplicar(input.value.replace(/\D/g, '')); };
    input.addEventListener('input', formatar);
    formatar();
  });

  /* Vínculos empregatícios: adicionar/remover linhas (máximo definido no servidor) */
  const listaEmpregos = document.querySelector('[data-empregos]');
  if (listaEmpregos) {
    const maximo = Number(listaEmpregos.dataset.maximo || 3);
    const botaoAdicionar = document.querySelector('[data-adicionar-emprego]');
    const modelo = document.getElementById('modelo-emprego');

    const renumerar = () => {
      const linhas = listaEmpregos.querySelectorAll('.linha-emprego');
      linhas.forEach((linha, i) => {
        linha.querySelectorAll('[data-campo]').forEach((campo) => {
          campo.name = `empregos[${i}][${campo.dataset.campo}]`;
        });
      });
      if (botaoAdicionar) {
        botaoAdicionar.disabled = linhas.length >= maximo;
        botaoAdicionar.title = linhas.length >= maximo ? `Máximo de ${maximo} vínculos por cliente` : '';
      }
      const contador = document.querySelector('[data-contador-empregos]');
      if (contador) contador.textContent = `${linhas.length}/${maximo}`;
    };

    listaEmpregos.addEventListener('click', (e) => {
      const remover = e.target.closest('[data-remover-emprego]');
      if (!remover) return;
      remover.closest('.linha-emprego').remove();
      renumerar();
    });

    if (botaoAdicionar && modelo) {
      botaoAdicionar.addEventListener('click', () => {
        if (listaEmpregos.querySelectorAll('.linha-emprego').length >= maximo) return;
        listaEmpregos.appendChild(modelo.content.cloneNode(true));
        renumerar();
        const linhas = listaEmpregos.querySelectorAll('.linha-emprego');
        linhas[linhas.length - 1].querySelector('input').focus();
      });
    }
    renumerar();
  }

  /* Agente: código COMPE só faz sentido para bancos */
  const tipoAgente = document.querySelectorAll('input[name="tipo"]');
  const campoBanco = document.querySelector('[data-somente-banco]');
  if (tipoAgente.length && campoBanco) {
    const atualizar = () => {
      const marcado = document.querySelector('input[name="tipo"]:checked');
      campoBanco.hidden = !marcado || marcado.value !== 'BANCO';
    };
    tipoAgente.forEach((r) => r.addEventListener('change', atualizar));
    atualizar();
  }

  /* Pedido: estimativa do valor em tempo real */
  const formPedido = document.querySelector('[data-estimativa]');
  if (formPedido) {
    const selecao = formPedido.querySelector('select[name="automovel"]');
    const inicio = formPedido.querySelector('input[name="dataInicio"]');
    const fim = formPedido.querySelector('input[name="dataFim"]');
    const saida = document.querySelector('[data-saida-estimativa]');
    const calcular = () => {
      const opcao = selecao.options[selecao.selectedIndex];
      const diaria = opcao ? Number(opcao.dataset.diaria || 0) : 0;
      const ini = inicio.value ? new Date(`${inicio.value}T00:00:00Z`) : null;
      const f = fim.value ? new Date(`${fim.value}T00:00:00Z`) : null;
      if (!diaria || !ini || !f || f <= ini) {
        saida.innerHTML = '<span class="suave">Escolha o automóvel e o período para ver a estimativa.</span>';
        return;
      }
      const dias = Math.round((f - ini) / 86400000);
      saida.innerHTML = `<div class="kpi-rotulo">${dias} diária(s) × ${moeda.format(diaria)}</div><div class="kpi-valor">${moeda.format(dias * diaria)}</div>`;
    };
    [selecao, inicio, fim].forEach((el) => el.addEventListener('input', calcular));
    calcular();
  }

  /* Contrato: simulação da parcela (Sistema Price) */
  const formContrato = document.querySelector('[data-simulacao]');
  if (formContrato) {
    const valor = formContrato.querySelector('[name="valorFinanciado"]');
    const prazo = formContrato.querySelector('[name="prazoMeses"]');
    const taxa = formContrato.querySelector('[name="taxaJurosMensal"]');
    const saida = document.querySelector('[data-saida-simulacao]');
    const calcular = () => {
      const pv = Number(valor.value);
      const n = Number(prazo.value);
      const i = Number(taxa.value) / 100;
      if (!(pv > 0) || !(n > 0) || Number.isNaN(i)) {
        saida.textContent = 'Preencha valor, prazo e taxa para simular.';
        return;
      }
      const parcela = i === 0 ? pv / n : (pv * i) / (1 - (1 + i) ** -n);
      saida.innerHTML = `<div class="kpi-rotulo">${n}x de</div><div class="kpi-valor">${moeda.format(parcela)}</div><div class="kpi-rotulo">Total: ${moeda.format(parcela * n)}</div>`;
    };
    [valor, prazo, taxa].forEach((el) => el.addEventListener('input', calcular));
    calcular();
  }
}());
