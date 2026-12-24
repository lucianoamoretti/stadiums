# YAMA Stadiums

Landing page das miniaturas de estádios impressas em 3D: Fortim da Baixada, Olímpico Monumental, Arena do Grêmio, Croke Park, Tallaght Stadium e Aviva Stadium.

Site estático, sem build. Português e inglês.

## Publicar no GitHub Pages

1. No repositório, abra **Settings > Pages**.
2. Em **Source**, escolha **Deploy from a branch**.
3. Escolha a branch `main`, pasta `/ (root)`, e salve.

O endereço será `https://lucianoamoretti.github.io/stadiums/`.

## Mudar preços e contato

Tudo fica em `assets/js/config.js`.

- `prices`: preço de cada estádio, em euros. `plain` é sem LED e `led` é com LED e stand.
- `leadDays`: dias para imprimir, mínimo e máximo.
- `stripe`: pagamento com cartão, desligado por enquanto. O passo a passo está em `stripe/README.md`.
- `whatsapp`: número com código do país, só dígitos. Com ele preenchido, o carrinho abre o WhatsApp com o pedido já escrito. Vazio, o pedido vai pelo Instagram.
- `instagram`: usuário, sem o @.

## Mudar textos e fotos

- Textos (PT e EN), cores e câmeras: `assets/js/data.js`.
- Fotos: `assets/photos/<estadio>-<nome>.webp` (grande, 3:2) e `<estadio>-<nome>-s.webp` (760 × 507). Para trocar um render por uma foto da peça impressa, salve com o mesmo nome.
- Modelos 3D: `assets/models/<estadio>.glb`, exportados do Fusion, com um grupo por andar (`base`, `n1` a `n4` e `roof`), mais o `stand` e os LEDs (`led0` a `led3`). A altura de cada andar ao desmontar está em `lift`, no `data.js`.

## Testar no computador

```
python3 -m http.server 8000
```

Abra `http://localhost:8000`. Abrir o `index.html` direto não funciona, porque o navegador bloqueia os módulos.

## Créditos

three.js (MIT), fontes Anybody e Instrument Sans (SIL OFL).
