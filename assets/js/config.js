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
  // Preço padrão: vale para todo estádio que estiver com 0 na lista abaixo.
  base: { plain: 0, led: 0, key: 0 },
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

  // Vendas no Brasil: quem acessa de lá vê os preços em reais e fala com quem imprime lá.
  // Os valores são próprios, sem conversão do euro.
  brasil: {
    currency: 'BRL',
    // WhatsApp de quem vende no Brasil, só números. Ex.: '5551999999999'.
    // Com os dois contatos vazios, o pedido vai para os contatos lá de cima.
    whatsapp: '',
    instagram: '',
    // Preço padrão em reais, para todos os estádios. Ex.: { plain: 450, led: 600, key: 50 }
    base: { plain: 0, led: 0, key: 0 },
    // Só os que tiverem preço diferente do padrão. Ex.: arena: { plain: 500, led: 650, key: 50 },
    prices: {},
    leadDays: [3, 7],
    stripe: { endpoint: '', shippingCountries: ['BR'] },
  },
};

// Junta os dados de cada lugar de venda. Não precisa mexer aqui.
const { brasil, ...europe } = CONFIG;
const ownContact = brasil.whatsapp || brasil.instagram;
export const MARKETS = {
  eu: europe,
  br: { ...brasil, whatsapp: ownContact ? brasil.whatsapp : europe.whatsapp, instagram: brasil.instagram || europe.instagram },
};
export const priceIn = (market, id, option) => MARKETS[market].prices[id]?.[option] || MARKETS[market].base[option] || 0;
