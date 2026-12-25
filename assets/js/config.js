// Edite aqui os contatos, os preços e o prazo. Nada mais precisa mudar.
// Edit contacts, prices and lead time here. Nothing else needs to change.
export const CONFIG = {
  // Só números, com o código do país. Ex.: '353851234567'.
  // Enquanto estiver vazio, o pedido do carrinho vai pelo Instagram.
  whatsapp: '',
  instagram: 'yamacreativity',

  // plain = sem LED. led = com LED, stand com USB e botão liga/desliga. key = chaveiro.
  // Valores em euros. Ex.: arena: { plain: 90, led: 120, key: 10 }
  currency: 'EUR',
  prices: {
    baixada: { plain: 0, led: 0, key: 0 },
    olimpico: { plain: 0, led: 0, key: 0 },
    arena: { plain: 0, led: 0, key: 0 },
    beirario: { plain: 0, led: 0, key: 0 },
    morumbi: { plain: 0, led: 0, key: 0 },
    maracana: { plain: 0, led: 0, key: 0 },
    croke: { plain: 0, led: 0, key: 0 },
    dalymount: { plain: 0, led: 0, key: 0 },
    tallaght: { plain: 0, led: 0, key: 0 },
    aviva: { plain: 0, led: 0, key: 0 },
  },

  // Dias para imprimir, do mínimo ao máximo.
  leadDays: [3, 7],

  // Pagamento com Stripe. Vazio = desligado. O passo a passo está em stripe/README.md.
  // O botão de pagar só aparece com o endereço preenchido e todos os preços acima de zero.
  stripe: {
    endpoint: '',
    // Países que o checkout aceita para entrega (código de duas letras).
    shippingCountries: ['IE'],
  },
};
