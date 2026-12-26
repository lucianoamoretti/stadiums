# Ligar o pagamento com Stripe

O site fica no GitHub Pages, que não guarda segredos. Por isso, quem fala com o Stripe é um pequeno servidor (Cloudflare Worker), que já está pronto nesta pasta.

1. Em `assets/js/config.js`, coloque os preços (`plain` e `led`) e os países de entrega em `shippingCountries`.
2. Crie uma conta no Cloudflare e, no terminal, dentro desta pasta, rode:

   ```
   npx wrangler login
   npx wrangler deploy
   npx wrangler secret put STRIPE_SECRET_KEY
   ```

   No último comando, cole a chave secreta do Stripe. Comece com a de teste (`sk_test_...`).
3. Copie o endereço que o `deploy` mostrou para `stripe.endpoint`, no `config.js`, e envie para o GitHub.
4. Faça uma compra de teste com o cartão de teste do Stripe `4242 4242 4242 4242`.
5. Quando estiver tudo certo, rode de novo o `secret put` com a chave real (`sk_live_...`).

Sempre que mudar um preço, rode `npx wrangler deploy` outra vez. O Worker usa os preços do `config.js` do momento do deploy.

O frete não é cobrado à parte. Inclua no preço ou crie uma tarifa de entrega no Stripe e acrescente `shipping_options` em `worker.js`.

A chave secreta nunca vai para o `config.js` nem para o GitHub.

## Brasil

As vendas em reais usam `brasil.stripe.endpoint`, no `config.js`. Se o dinheiro for para a conta de quem vende no Brasil, publique um segundo Worker com a chave dessa conta (`npx wrangler deploy --name stadiums-br` e `npx wrangler secret put STRIPE_SECRET_KEY --name stadiums-br`). Se for para a mesma conta, repita o endereço do primeiro.
