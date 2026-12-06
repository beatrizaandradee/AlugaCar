#!/usr/bin/env bash
# Regenera todas as imagens dos diagramas a partir das fontes (fontes/).
# Requisitos: @mermaid-js/mermaid-cli (mmdc), Graphviz (dot), Python 3 e Node com sharp.
set -euo pipefail
cd "$(dirname "$0")"
F=fontes
mkdir -p sprint1 sprint2 final
PCFG=${PUPPETEER_CFG:-}
mm() { mmdc -i "$F/$1.mmd" -o "$2/$3.png" -b white -s 2 ${PCFG:+-p "$PCFG"} >/dev/null; mmdc -i "$F/$1.mmd" -o "$2/$3.svg" -b white ${PCFG:+-p "$PCFG"} >/dev/null; }
dt() { dot -Tpng -Gdpi=150 "$F/$1.dot" -o "$2/$3.png"; dot -Tsvg "$F/$1.dot" -o "$2/$3.svg"; }
uc() { python3 "$F/gerar_casos_de_uso.py" "$1" "$2/$3.svg" >/dev/null; node -e "require('sharp')('$2/$3.svg',{density:144}).png().toFile('$2/$3.png')"; }

# Sprint 1 — modelagem inicial
uc v1 sprint1 casos-de-uso
mm classes-sprint1 sprint1 classes
dt pacotes-sprint1 sprint1 pacotes
# Sprint 2 — revisão + componentes
uc v2 sprint2 casos-de-uso
mm classes-sprint2 sprint2 classes
dt pacotes-sprint2 sprint2 pacotes
dt componentes-sprint2 sprint2 componentes
# Sprint 3 — versão final (coerente com o código)
uc final final casos-de-uso
mm classes-final final classes
dt pacotes-final final pacotes
dt componentes-final final componentes
mm estados-pedido final estados-pedido
mm sequencia-avaliacao final sequencia-avaliacao
mm sequencia-criar-pedido final sequencia-criar-pedido
mm modelo-dados final modelo-dados
echo "Diagramas gerados."
