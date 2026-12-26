# YAMA Stadiums

Landing page das miniaturas de estádios impressas em 3D, em três versões: sem LED, com LED e chaveiro.

Site estático, sem build. Português e inglês.

## Publicar no GitHub Pages

1. No repositório, abra **Settings > Pages**.
2. Em **Source**, escolha **Deploy from a branch**.
3. Escolha a branch `main`, pasta `/ (root)`, e salve.

O endereço será `https://lucianoamoretti.github.io/stadiums/`.

## Mudar preços e contato

Tudo fica em `assets/js/config.js`.

- `prices`: preço de cada estádio, em euros. `plain` é sem LED, `led` é com LED e stand, e `key` é o chaveiro. Enquanto o valor for 0, o "a partir de" não aparece na página inicial.
- `leadDays`: dias para imprimir, mínimo e máximo.
- `base`: preço padrão, para os estádios que estiverem com 0 em `prices`.
- `brasil`: preços em reais, contato e pagamento de quem vende no Brasil. Quem acessa do Brasil vê esses valores; no carrinho dá para trocar o lugar de entrega.
- `stripe`: pagamento com cartão, desligado por enquanto. O passo a passo está em `stripe/README.md`.
- `whatsapp`: número com código do país, só dígitos. Com ele preenchido, o carrinho abre o WhatsApp com o pedido já escrito. Vazio, o pedido vai pelo Instagram.
- `instagram`: usuário, sem o @.

## Mudar textos e fotos

- Textos (PT e EN), cores e câmeras: `assets/js/data.js`.
- Fotos: `assets/photos/<estadio>-<nome>.webp` (grande, 3:2) e `<estadio>-<nome>-s.webp` (760 × 507). Para trocar um render por uma foto da peça impressa, salve com o mesmo nome.
- Modelos 3D: `assets/models/<estadio>.glb`, exportados do Fusion, com um grupo por andar (`base`, `n1` a `n4` e `roof`), mais o `stand` e os LEDs (`led0` a `led3`). A altura de cada andar ao desmontar está em `lift`, no `data.js`.

## Adicionar um estádio

A lista da página inicial, a barra de baixo, o carrinho e os capítulos saem todos de `data.js`. Para incluir mais um:

1. `assets/models/<id>.glb`.
2. Fotos em `assets/photos/`: uma por item da lista `photos`, nos dois tamanhos, mais `<id>-thumb.webp` (240 × 160).
3. Um bloco novo em `STADIUMS`, no `data.js`, copiando o de um estádio parecido.
4. Uma linha em `prices`, no `config.js`.

A foto de abertura com todos juntos (`home-wide-*` e `home-tall-*`) e a dos chaveiros (`home-keys`) são renders e precisam ser refeitas para mostrar o estádio novo.

## Testar no computador

```
python3 -m http.server 8000
```

Abra `http://localhost:8000`. Abrir o `index.html` direto não funciona, porque o navegador bloqueia os módulos.

## Créditos

three.js (MIT), fontes Anybody e Instrument Sans (SIL OFL).

## Busca, países e ligas

Tudo em `assets/js/find.js`. A lista começa pelo país de quem visita, descoberto pelo fuso horário do aparelho (sem pedir permissão). Para ver como fica em outro país, abra o site com `?pais=br` (ou `ar`, `mx`, `gb`, `ie`, `es`, `it`, `de`, `fr`). A liga de um estádio é a do país; as exceções ficam em `SPECIAL`.
