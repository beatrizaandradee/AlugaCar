const test = require('node:test');
const assert = require('node:assert/strict');
const fmt = require('../src/helpers/formatadores');
const { escapar, seloStatus } = require('../src/helpers/visuais');

test('Formatação de documentos', () => {
  assert.equal(fmt.cpf('52998224725'), '529.982.247-25');
  assert.equal(fmt.cnpj('11222333000181'), '11.222.333/0001-81');
  assert.equal(fmt.cep('30140000'), '30140-000');
  assert.equal(fmt.placa('ABC1234'), 'ABC-1234');
  assert.equal(fmt.placa('ABC1D23'), 'ABC1D23');
});

test('Formatação de datas de calendário (UTC) e valores', () => {
  assert.equal(fmt.data(new Date(Date.UTC(2026, 11, 6))), '06/12/2026');
  assert.equal(fmt.dataInput(new Date(Date.UTC(2026, 11, 6))), '2026-12-06');
  assert.match(fmt.moeda(1234.5), /1\.234,50/);
  assert.equal(fmt.percentual(0.256), '25,6%');
  assert.equal(fmt.iniciais('Beatriz Almeida Andrade'), 'BA');
});

test('Componentes visuais escapam HTML (proteção contra XSS)', () => {
  assert.equal(escapar('<script>"x"</script>'), '&lt;script&gt;&quot;x&quot;&lt;/script&gt;');
  assert.match(seloStatus('EM_ANALISE'), /Em análise/);
  assert.match(seloStatus('APROVADO'), /selo-verde/);
});
