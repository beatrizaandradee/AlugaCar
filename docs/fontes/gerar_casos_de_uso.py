"""
Gera o Diagrama de Casos de Uso (UML) em SVG, sem dependências externas.
    python3 docs/diagramas/fontes/gerar_casos_de_uso.py <versao> <saida.svg>
versao: v1 (Sprint 1) | v2 (Sprint 2) | final (Sprint 3)
"""
import math, sys

VERSAO = sys.argv[1] if len(sys.argv) > 1 else "final"
SAIDA = sys.argv[2] if len(sys.argv) > 2 else "casos-de-uso.svg"

W, H = 1260, 960
RX, RY = 118, 27
cor_borda = "#24324f"; cor_uc = "#eef3ff"; cor_txt = "#10192e"

NOMES = {
    "UC01": "Cadastrar-se", "UC02": "Autenticar-se", "UC03": "Manter dados\ncadastrais",
    "UC04": "Criar pedido\nde aluguel", "UC05": "Consultar pedidos\ne status", "UC06": "Editar pedido",
    "UC07": "Cancelar pedido", "UC08": "Confirmar pedido\naprovado", "UC09": "Manter automóveis",
    "UC10": "Manter clientes", "UC11": "Manter agentes", "UC12": "Consultar pedidos\npendentes",
    "UC13": "Avaliar pedido\nfinanceiramente", "UC14": "Finalizar aluguel", "UC15": "Manter contratos\nde crédito",
    "UC16": "Verificar disponi-\nbilidade do veículo",
}

if VERSAO == "v1":
    esquerda = ["UC01", "UC03", "UC04", "UC06", "UC07"]
    centro = ["UC02", "UC05", "UC09"]
    direita = ["UC10", "UC11", "UC12", "UC13", "UC15"]
    extras = {}
    assoc = {"Cliente": ["UC01", "UC02", "UC03", "UC04", "UC05", "UC06", "UC07", "UC09"],
             "Agente": ["UC02", "UC05", "UC09", "UC10", "UC11", "UC12", "UC13", "UC15"],
             "Banco": []}
    rel = []
    titulo = "Diagrama de Casos de Uso — Sprint 1 (versão inicial)"
else:
    esquerda = ["UC01", "UC03", "UC04", "UC06", "UC07", "UC08"]
    centro = ["UC02", "UC05", "UC09"]
    direita = ["UC10", "UC11", "UC12", "UC13", "UC14", "UC15"]
    extras = {"UC16": (640, 650)}
    assoc = {"Cliente": ["UC01", "UC02", "UC03", "UC04", "UC05", "UC06", "UC07", "UC08", "UC09"],
             "Agente": ["UC02", "UC05", "UC09", "UC10", "UC11", "UC12", "UC13", "UC14"],
             "Banco": ["UC15"]}
    rel = [("UC04", "UC16", "«include»"), ("UC08", "UC16", "«include»"), ("UC13", "UC16", "«include»")]
    titulo = ("Diagrama de Casos de Uso — Sprint 2 (revisado)" if VERSAO == "v2"
              else "Diagrama de Casos de Uso — versão final (Sprint 3)")

casos = {}
for i, uc in enumerate(centro):
    casos[uc] = (NOMES[uc], 640, 140 + i * 92)
for col, x in ((esquerda, 360), (direita, 920)):
    for i, uc in enumerate(col):
        casos[uc] = (NOMES[uc], x, 410 + i * 92)
for uc, (x, y) in extras.items():
    casos[uc] = (NOMES[uc], x, y)

atores = {"Cliente": (95, 250), "Agente": (1165, 250), "Empresa": (1130, 560), "Banco": (1215, 720)}

def ator(nome, x, y):
    s = f'<g stroke="{cor_borda}" stroke-width="2" fill="none">'
    s += f'<circle cx="{x}" cy="{y-38}" r="13" fill="#fff"/>'
    s += f'<line x1="{x}" y1="{y-25}" x2="{x}" y2="{y+10}"/>'
    s += f'<line x1="{x-20}" y1="{y-12}" x2="{x+20}" y2="{y-12}"/>'
    s += f'<line x1="{x}" y1="{y+10}" x2="{x-16}" y2="{y+36}"/><line x1="{x}" y1="{y+10}" x2="{x+16}" y2="{y+36}"/></g>'
    s += f'<text x="{x}" y="{y+56}" text-anchor="middle" font-weight="700" fill="{cor_txt}">{nome}</text>'
    return s

def borda_elipse(cx, cy, tx, ty):
    ang = math.atan2(ty - cy, tx - cx)
    return cx + RX * math.cos(ang), cy + RY * math.sin(ang)

out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Segoe UI, Arial, sans-serif" font-size="14">',
       '<defs><marker id="seta" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10" fill="none" stroke="#24324f" stroke-width="1.5"/></marker>',
       '<marker id="heranca" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="14" markerHeight="14" orient="auto"><path d="M0,0 L11,6 L0,12 Z" fill="#fff" stroke="#24324f" stroke-width="1.3"/></marker></defs>',
       f'<rect width="{W}" height="{H}" fill="#fff"/>',
       f'<text x="{W/2}" y="34" text-anchor="middle" font-size="18" font-weight="700" fill="{cor_txt}">{titulo}</text>',
       f'<rect x="200" y="70" width="880" height="{(H-110) if VERSAO!="v1" else (H-200)}" rx="14" fill="#fbfcff" stroke="{cor_borda}" stroke-width="1.6"/>',
       f'<text x="220" y="96" font-weight="700" fill="{cor_txt}">«sistema» AlugaCar</text>']

# associações
for a, ucs in assoc.items():
    ax, ay = atores[a]
    for uc in ucs:
        _, cx, cy = casos[uc]
        if uc in esquerda:
            bx, by = cx - RX, cy          # extremidade esquerda: evita cruzar outras elipses
        elif uc in direita:
            bx, by = cx + RX, cy
        else:
            bx, by = borda_elipse(cx, cy, ax, ay - 10)
        out.append(f'<line x1="{ax + (22 if ax < cx else -22)}" y1="{ay-12}" x2="{bx:.1f}" y2="{by:.1f}" stroke="#7d8aa5" stroke-width="1.3"/>')

# include/extend
for de, para, rot in rel:
    _, x1, y1 = casos[de]; _, x2, y2 = casos[para]
    a1 = borda_elipse(x1, y1, x2, y2); a2 = borda_elipse(x2, y2, x1, y1)
    out.append(f'<line x1="{a1[0]:.1f}" y1="{a1[1]:.1f}" x2="{a2[0]:.1f}" y2="{a2[1]:.1f}" stroke="#24324f" stroke-width="1.3" stroke-dasharray="6 4" marker-end="url(#seta)"/>')
    mx, my = (a1[0] + a2[0]) / 2, (a1[1] + a2[1]) / 2
    out.append(f'<text x="{mx:.0f}" y="{my-6:.0f}" text-anchor="middle" font-size="12" fill="#24324f" style="paint-order:stroke" stroke="#fbfcff" stroke-width="4">{rot}</text>')

# generalização de atores (Empresa e Banco são Agentes)
if VERSAO != "v1":
    for filho in ("Empresa", "Banco"):
        fx, fy = atores[filho]; px, py = atores["Agente"]
        out.append(f'<line x1="{fx}" y1="{fy-52}" x2="{px + (-6 if filho=="Empresa" else 6)}" y2="{py+76}" stroke="#24324f" stroke-width="1.5" marker-end="url(#heranca)"/>')
    bx, by = atores["Banco"]; _, cx, cy = casos["UC15"]
    e = borda_elipse(cx, cy, bx, by)

for uc, (nome, cx, cy) in casos.items():
    out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{RX}" ry="{RY}" fill="{cor_uc}" stroke="{cor_borda}" stroke-width="1.6"/>')
    linhas = nome.split("\n")
    y0 = cy - (len(linhas) - 1) * 8 + 5
    for i, l in enumerate(linhas):
        out.append(f'<text x="{cx}" y="{y0 + i*16}" text-anchor="middle" fill="{cor_txt}">{l}</text>')
    out.append(f'<text x="{cx}" y="{cy-RY-5}" text-anchor="middle" font-size="11" fill="#5b6476">{uc}</text>')

for nome, (x, y) in atores.items():
    if VERSAO == "v1" and nome in ("Empresa", "Banco"):
        continue
    out.append(ator(nome, x, y))

if VERSAO != "v1":
    out.append(f'<text x="210" y="{H-14}" font-size="12" fill="#5b6476">Empresa e Banco especializam Agente (herdam todos os seus casos de uso). Apenas Banco concede contratos de crédito.</text>')
out.append("</svg>")
open(SAIDA, "w", encoding="utf-8").write("\n".join(out))
print("ok", SAIDA)
