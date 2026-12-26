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
    maracana: { plain: 0, led: 0, key: 0 },
    mineirao: { plain: 0, led: 0, key: 0 },
    morumbi: { plain: 0, led: 0, key: 0 },
    corinthians: { plain: 0, led: 0, key: 0 },
    palmeiras: { plain: 0, led: 0, key: 0 },
    vilabelmiro: { plain: 0, led: 0, key: 0 },
    saojanuario: { plain: 0, led: 0, key: 0 },
    niltonsantos: { plain: 0, led: 0, key: 0 },
    bombonera: { plain: 0, led: 0, key: 0 },
    azteca: { plain: 0, led: 0, key: 0 },
    wembley: { plain: 0, led: 0, key: 0 },
    anfield: { plain: 0, led: 0, key: 0 },
    oldtrafford: { plain: 0, led: 0, key: 0 },
    etihad: { plain: 0, led: 0, key: 0 },
    emirates: { plain: 0, led: 0, key: 0 },
    stamfordbridge: { plain: 0, led: 0, key: 0 },
    tottenham: { plain: 0, led: 0, key: 0 },
    sanmames: { plain: 0, led: 0, key: 0 },
    bernabeu: { plain: 0, led: 0, key: 0 },
    campnouclassico: { plain: 0, led: 0, key: 0 },
    campnou2028: { plain: 0, led: 0, key: 0 },
    metropolitano: { plain: 0, led: 0, key: 0 },
    sansiro: { plain: 0, led: 0, key: 0 },
    juventus: { plain: 0, led: 0, key: 0 },
    maradona: { plain: 0, led: 0, key: 0 },
    signaliduna: { plain: 0, led: 0, key: 0 },
    allianzarena: { plain: 0, led: 0, key: 0 },
    bayarena: { plain: 0, led: 0, key: 0 },
    leipzig: { plain: 0, led: 0, key: 0 },
    parcdesprinces: { plain: 0, led: 0, key: 0 },
    groupama: { plain: 0, led: 0, key: 0 },
    velodrome: { plain: 0, led: 0, key: 0 },
    louisii: { plain: 0, led: 0, key: 0 },
    croke: { plain: 0, led: 0, key: 0 },
    aviva: { plain: 0, led: 0, key: 0 },
    dalymount: { plain: 0, led: 0, key: 0 },
    tallaght: { plain: 0, led: 0, key: 0 },
    tolka: { plain: 0, led: 0, key: 0 },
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
