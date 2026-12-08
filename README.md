# Tortas da Vera · modelo de teste

> **Modelo de teste.** Site e painel funcionam de verdade no navegador, mas sem servidor e sem login. Pedidos, clientes e lançamentos são exemplos e ficam salvos só no navegador de quem abre. Nada é enviado para ninguém: o WhatsApp apenas abre com a mensagem pronta.

Modelo funcional do site e do painel da Tortas da Vera, doceria da Vera no bairro Cidade Nova, em Caxias do Sul (RS).

- **Site da cliente:** vitrine, cardápio com o Cardápio 2027 da Vera, "Monte sua torta" com prévia da torta e valor estimado, galeria e pedido pelo WhatsApp.
- **Painel da Vera:** início com o que fazer agora, pedidos em lista ou quadro, orçamentos em PDF e imagem, caixa, agenda, clientes, catálogo e rotas de entrega com mapa real de Caxias do Sul.

O guia completo de cada funcionalidade está em [`funcionalidades.html`](funcionalidades.html).

## Rodar no computador

Basta um servidor simples na pasta do projeto:

```bash
git clone https://github.com/Pedro-Bossle/tortas-da-vera.git
cd tortas-da-vera
python3 -m http.server 8080
```

Abra <http://localhost:8080> para o site e <http://localhost:8080/funcionalidades.html> para o guia.

- Sem Python: `npx serve .`
- No celular: com o computador e o celular na mesma rede Wi-Fi, abra `http://IP-DO-COMPUTADOR:8080`.
- A faixa escura no topo alterna entre **Site do cliente** e **Painel da Vera**. No modelo, o botão Entrar abre o painel sem senha.
- Para voltar aos dados de exemplo, use o botão **Apagar dados de teste** no fim do guia, ou limpe os dados do site no navegador.

Precisa de internet só para as fontes do Google.

## Organização

| Caminho | Conteúdo |
| --- | --- |
| `index.html` | Site e painel prontos para abrir, gerado pelo `build.py` |
| `funcionalidades.html` | Guia de cada funcionalidade, com capturas de tela |
| `img/` | Fotos tratadas, logo e mapa de Caxias do Sul |
| `src/base.html` | Base do site e do painel (estrutura, estilos e lógica principal) |
| `src/site_body.html`, `src/site.css`, `src/site.js` | Site da cliente: abertura, vitrine, cardápio, galeria, rodapé |
| `src/menu.js` | Cardápio 2027: recheios por categoria, preço por kg, adicionais e valor estimado |
| `src/cake.js` | Prévia da torta montada (corte com as camadas) |
| `src/nav.js`, `src/anim.js` | Menu do topo e animações |
| `src/admin.css`, `src/admin2.js` | Painel: layout para celular, iPad e PC, início, pedidos em quadro |
| `src/caixa.js` | Caixa: entradas, saídas, a receber e relatório |
| `src/rotas.js` | Rotas de entrega: ordem das paradas, horários e mapa |
| `src/geo.json` | Coordenadas dos bairros e dos endereços de exemplo (Nominatim / OpenStreetMap) |
| `build.py` | Junta os arquivos de `src/` e gera o `index.html` |
| `docs/capturas/` | Capturas de tela usadas no guia |

### Alterar e gerar de novo

Edite os arquivos de `src/` e rode:

```bash
python3 build.py
```

O `index.html` é regerado com a faixa de modelo de teste e o link para o guia. Os textos institucionais (abertura, a Vera, rodapé) ficam no código e não são editáveis pelo painel.

## Regras de cálculo usadas no modelo

| O quê | Regra |
| --- | --- |
| Valor estimado da torta | kg × preço do kg do recheio mais especial + adicionais |
| Preço do kg | Tradicionais R$ 66 · Especiais R$ 72 · Premium R$ 80 · Torta fria R$ 72 |
| Docinhos | Pelo cento: R$ 150 tradicionais · R$ 160 churros ou ninho com Nutella · R$ 200 nozes com chocolate branco (sabores misturados: média) |
| Adicionais | Papel de arroz R$ 16 · Topper a partir de R$ 22 |
| Sinal | 50% do valor, na hora do pedido |
| Taxa de tele-entrega | R$ 6 + R$ 1,80 por km até o bairro (mínimo R$ 8) |
| Rotas | Distância em linha reta × 1,35, média de 26 km/h e 7 min por parada; atraso quando passa 10 min do combinado |

## O que falta para a versão de produção

- Banco de dados e login da Vera, para os pedidos chegarem de qualquer aparelho.
- Confirmar com a Vera as massas e os valores dos itens sob consulta (ovos, cone, alfajor e presentes).
- Domínio próprio e hospedagem.

## Créditos

- Fotos dos produtos e da Vera: [@tortasdaveraa](https://www.instagram.com/tortasdaveraa/), uso exclusivo deste projeto.
- Mapa: © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright).
- Site feito por [devBossle](https://devbossle.com.br).
