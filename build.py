"""Gera o index.html (site + painel) a partir de src/.
Uso: python3 build.py
"""
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parent
B = (ROOT/'src'/'base.html').read_text()
src = ROOT/'src'
def rep(old, new, count=1):
    global B
    n = B.count(old)
    assert n >= 1, ('MISSING', old[:80])
    B = B.replace(old, new) if count == 0 else B.replace(old, new, count)

# fontes
rep(re.search(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]+>', B).group(0),
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT@0,9..144,400..700,0..100;1,9..144,400..700,0..100&family=Outfit:wght@400;500;600;700;800&family=Dancing+Script:wght@600;700&display=swap">')
rep('  TORTAS DA VERA · DEMONSTRAÇÃO (protótipo navegável, arquivo único)', '  TORTAS DA VERA · SITE + PAINEL v2 (fotos reais do Instagram, rotas de entrega)')
# tokens
for a, b in [('--rosa:#e9a9ba', '--rosa:#f3a6c4'), ('--rosa-50:#fdf2f5', '--rosa-50:#fff4f8'), ('--rosa-100:#f9e1e8', '--rosa-100:#fde3ee'),
             ('--rosa-700:#9b3d60', '--rosa-700:#b01c5f'), ('--marrom:#5b3a29', '--marrom:#3a1f26'), ('--marrom-600:#76503e', '--marrom-600:#6b4450'),
             ('--marrom-900:#3b251b', '--marrom-900:#24121a'), ('--fundo:#fff8f9', '--fundo:#fff7fa'), ('--texto:#3b281f', '--texto:#2f1d23'),
             ('--suave:#755a4e', '--suave:#7a5a63'), ('--linha:#f0dae0', '--linha:#f5dbe5'), ('--linha-forte:#dfc0c9', '--linha-forte:#e8bccd'),
             ("--f-display:'Playfair Display', Georgia, 'Times New Roman', serif;", "--f-display:'Fraunces', Georgia, 'Times New Roman', serif;\n  --f-script:'Dancing Script', 'Brush Script MT', cursive;\n  --choque:#e23b86; --choque-700:#b01c5f; --cacau:#3a1f26; --cacau-600:#6b4450; --blush:#fde8f0;"),
             ("--f-body:'Nunito', 'Segoe UI'", "--f-body:'Outfit', 'Segoe UI'")]:
    rep(a, b)
css = (src/'site.css').read_text() + (src/'admin.css').read_text() + '\n.btn-primary{background:#c81f6f}.btn-primary:hover{background:#a3175a}.btn-rosa{background:var(--blush);color:var(--cacau)}\n'
rep('</style>', css + '</style>')
# corpo do site
i = B.index('<!-- =================== SITE PÚBLICO')
j = B.index('<!-- =================== PAINEL')
B = B[:i] + (src/'site_body.html').read_text() + B[j:]
# configurador
rep('<span class="mini tint-${x.tint}">${art(x.art)}</span>', '<span class="mini tint-${x.tint}">${pimg(x)}</span>')
rep('${p?`<div class="thumb tint-${p.tint}" style="width:84px;height:64px">${art(p.art)}</div>`:\'\'}', '${summaryVisual(p)}')
B = B.replace('art(p.art)', 'pimg(p)')
rep("${cfg.delivery==='Tele-entrega'?`<div class=\"field\" style=\"margin-top:12px\"><label for=\"f-end\">",
    "${cfg.delivery==='Tele-entrega'?`<div class=\"field\" style=\"margin-top:12px\"><label for=\"f-bairro\">Bairro <span class=\"req\" aria-hidden=\"true\">*</span></label><select id=\"f-bairro\" data-cf=\"bairro\" aria-required=\"true\" ${cfg.err&&!cfg.bairro?'aria-invalid=\"true\"':''}><option value=\"\">Escolha o bairro</option>${BNAMES.map(b=>`<option ${cfg.bairro===b?'selected':''}>${b}</option>`).join('')}</select>${cfg.bairro?`<p class=\"fee-note\">${ic('truck')}Taxa estimada para ${esc(cfg.bairro)}: ${brl(feeFor(cfg.bairro))}</p>`:''}</div><div class=\"field\" style=\"margin-top:12px\"><label for=\"f-end\">")
rep("(cfg.delivery==='Retirada'||cfg.address.trim().length>5)", "(cfg.delivery==='Retirada'||(cfg.address.trim().length>5&&cfg.bairro))")
rep("cfg.delivery==='Tele-entrega'&&cfg.address.trim().length<=5&&'o endereço'", "cfg.delivery==='Tele-entrega'&&!cfg.bairro&&'o bairro',cfg.delivery==='Tele-entrega'&&cfg.address.trim().length<=5&&'o endereço'")
rep("address:'',name:''", "address:'',bairro:'',name:''")
rep("if(cfg.delivery)L.push(['Entrega',cfg.delivery+(cfg.delivery==='Tele-entrega'&&cfg.address?` · ${cfg.address}`:'')]);",
    "if(cfg.delivery)L.push(['Entrega',cfg.delivery+(cfg.delivery==='Tele-entrega'&&cfg.address?` · ${cfg.address}`:'')+(cfg.delivery==='Tele-entrega'&&cfg.bairro?` · ${cfg.bairro} (taxa estimada ${brl(feeFor(cfg.bairro))})`:'')]);")
rep("status:'novo',delivery:cfg.delivery,address:cfg.address,", "status:'novo',delivery:cfg.delivery,address:cfg.address+(cfg.bairro&&cfg.delivery==='Tele-entrega'?' · '+cfg.bairro:''),bairro:cfg.delivery==='Tele-entrega'?cfg.bairro:'',fee:cfg.delivery==='Tele-entrega'&&cfg.bairro?feeFor(cfg.bairro):0,")
rep("cfg.sent={id,msg};", "saveState();cfg.sent={id,msg};")
rep('href="https://wa.me/?text=${encodeURIComponent(o.msg)}"', 'href="${waVera(o.msg)}"')
rep("function renderAdmin(){", "function renderAdmin(){saveState();")
rep("const BRAND={rosa:'#e9a9ba',rosa50:'#fdf2f5',rosa700:'#9b3d60',marrom:'#5b3a29',marrom900:'#3b251b',menta:'#cdeee0',menta700:'#22664b',fundo:'#fff8f9',texto:'#3b281f',suave:'#755a4e',linha:'#f0dae0'};",
    "const BRAND={rosa:'#f3a6c4',rosa50:'#fff4f8',rosa700:'#b01c5f',marrom:'#3a1f26',marrom900:'#24121a',menta:'#cdeee0',menta700:'#22664b',fundo:'#fff7fa',texto:'#2f1d23',suave:'#7a5a63',linha:'#f5dbe5'};")
rep('<div class="cfg-body">${body}</div>','<div class="cfg-body">${p&&p.cake&&n>=2?`<div class="mprev">${summaryVisual(p)}</div>`:\'\'}${body}</div>')
rep("${p?`<small>a partir de</small><b class=\"tnum\">${brl(estimate())}</b>`:'<small>Comece escolhendo</small><b>um produto</b>'}","${p?estLabel():'<small>Comece escolhendo</small><b>um produto</b>'}")
rep("<dd class=\"tnum\" style=\"font-size:1.4rem\">a partir de ${brl(estimate())}</dd>","<dd class=\"tnum\" style=\"font-size:1.4rem\">${esc(estText())}</dd>${estDetail()?`<dd class=\"small muted tnum\">${esc(estDetail())}</dd>`:''}")
rep(r"*Valor de referência:* a partir de ${brl(estimate())}\n(o valor final vem no orçamento)",r"*Valor estimado:* ${estText()}${estDetail()?` (${estDetail()})`:''}\n(o valor final vem no orçamento; 50% no pedido)")
rep("Valor de referência: a partir de <b>${brl(estimate())}</b>.","Valor estimado: <b>${esc(estText())}</b>${estDetail()?` <span class=\"tnum\">(${esc(estDetail())})</span>`:''}.")
rep("<small>a partir de ${brl(s.price)}</small>","<small>${sizeText(p,s)}</small>")
rep("<small>a partir de ${brl(fromPrice(x))}</small>","<small>${esc(priceText(x))}</small>")
rep('data-extra="${esc(i)}" aria-pressed="${cfg.sel.x.includes(i)}"><b>${esc(i)}</b>','data-extra="${esc(i)}" aria-pressed="${cfg.sel.x.includes(i)}"><b>${esc(i)}</b>${EXTRA_PRICE[i]?`<small>${i===\'Topper\'?\'a partir de \':\'\'}+ ${brl(EXTRA_PRICE[i])}</small>`:\'\'}')
rep("const BRAND={rosa:'#f3a6c4',rosa50:'#fff4f8',rosa700:'#b01c5f',marrom:'#3a1f26',marrom900:'#24121a',","const BRAND={rosa:'#f6b3c3',rosa50:'#fff4f6',rosa700:'#b23a5a',marrom:'#4a2513',marrom900:'#2e160a',")
rep('<div class="total"><dt>Valor de referência</dt>','<div class="total"><dt>Valor estimado</dt>')
rep("${p.sizes.map(z=>`${esc(z.label)} ${brl(z.price)}`).join(' · ')}","${p.consult?'Valor sob consulta':p.perKg?`R$ 60 a 73 o kg · ${p.sizes.map(z=>esc(z.label.split(' · ')[0])).join(', ')}`:p.sizes.map(z=>`${esc(z.label)} ${brl(z.price)}`).join(' · ')}")
# init
rep("$('#hero-art').innerHTML=art('torta').replace('<svg ','<svg class=\"cake\" ');\n", "")
extra = (src/'site.js').read_text() + (src/'menu.js').read_text() + (src/'cake.js').read_text() + (src/'anim.js').read_text() + (src/'nav.js').read_text() + (src/'rotas.js').read_text() + (src/'admin2.js').read_text() + (src/'caixa.js').read_text() + """
function logoSvg(){return '<img src="img/logo-icone.png" alt="">'}
$('#site').addEventListener('change',e=>{if(e.target.id==='f-bairro'){cfg.bairro=e.target.value;renderCfg();$('#f-bairro')?.focus()}});
"""
rep("document.querySelectorAll('[data-logo]')", extra + "\ndocument.querySelectorAll('[data-logo]')")
# ---- versão para uso local: documento completo + aviso de modelo de teste ----
rep('<small>Demonstração · dados e valores ilustrativos</small>', '<small><b>Modelo de teste</b> · dados de exemplo, salvos só neste navegador · <a href="funcionalidades.html">Como funciona</a></small>')
HEAD = """<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<style>html,body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
</head>
<body>
"""
import re as _re
_t = _re.search(r'<title>.*?</title>\s*', B, _re.S)
if _t:
    B = B.replace(_t.group(0), '', 1)
    HEAD = HEAD.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + _t.group(0).strip())
(ROOT/'index.html').write_text(HEAD + B + "\n</body>\n</html>\n")
print('index.html gerado:', len(B), 'caracteres')
