/* Pilotos da cidade. skill 0-1 (reação, embreagem e trocas),
   push 0-1 (quanto pisam no acelerador; calibra a chance de vitória), aggr 0-1
   (disposição para arriscar), rep: reputação mínima que exigem do jogador. */
(function (SR) {
  'use strict';
  SR.data = SR.data || {};
  SR.data.opponents = [
    { id: 'tuca', name: 'Tuca Sardinha', kind: 'Novato falante', car: 'pioneer', color: 'green', skill: .12, push: 1, aggr: .3, rep: 0, bet: [10, 60], money: 160, record: [2, 9],
      face: { skin: 1, hair: 'orange', style: 'cap', top: 'yellow', extra: 'freckles' },
      hi: 'Oi! Acabei de tirar a carteira! Bom... quase. Quer correr?', brag: 'Era do meu avô. Ele garante que faz cem por hora. Descendo a serra.', win: 'Eu ganhei? EU GANHEI! Mãe, eu ganhei!', lose: 'Puxa... acho que esqueci de soltar o freio de mão.' },
    { id: 'cida', name: 'Dona Cida', kind: 'Feirante tranquila', car: 'hauler', color: 'teal', skill: .34, push: .94, aggr: .4, rep: 0, bet: [20, 100], money: 260, record: [11, 12],
      face: { skin: 3, hair: 'lgray', style: 'bun', top: 'purple', extra: 'glasses' },
      hi: 'Boa noite, meu bem. Já entreguei os tomates, tenho tempo para um rachinha.', brag: 'Carrega meia tonelada de abóbora e ainda canta pneu.', win: 'Leva um pé de alface de consolo, meu bem.', lose: 'Correu direitinho! Come mais verdura e fica melhor ainda.' },
    { id: 'beto', name: 'Beto Brilhantina', kind: 'Vaidoso', car: 'skyway', color: 'red', skill: .30, push: .94, aggr: .75, rep: 0, bet: [30, 150], money: 380, record: [8, 14],
      face: { skin: 2, hair: 'black', style: 'pomp', top: 'char', extra: 'none' },
      hi: 'Cuidado com o reflexo do meu cromado, parceiro. Pode cegar.', brag: 'Três camadas de cera. O motor? Sei lá, deve estar aí embaixo.', win: 'Nem despenteou! Olha só isso.', lose: 'Foi o vento. Bagunçou meu cabelo e eu perdi a marcha.' },
    { id: 'rita', name: 'Rita Faísca', kind: 'Eletricista calculista', car: 'weekender', color: 'blue', skill: .44, push: .99, aggr: .45, rep: 8, bet: [50, 200], money: 550, record: [21, 17],
      face: { skin: 1, hair: 'brown', style: 'long', top: 'blue', extra: 'none' },
      hi: 'Regulei o ponto hoje de manhã. Preciso de alguém para testar.', brag: 'Perua de família por fora. Por dentro, V8 com platinado novo.', win: 'Conforme calculado. Mais ou menos dois décimos.', lose: 'Interessante. Vou rever minhas contas.' },
    { id: 'juca', name: 'Juca Graxa', kind: 'Mecânico impulsivo', car: 'hiboy', color: 'orange', skill: .44, push: 1, aggr: .8, rep: 15, bet: [80, 300], money: 700, record: [26, 20],
      face: { skin: 3, hair: 'black', style: 'curly', top: 'gray', extra: 'mustache' },
      hi: 'Montei este aqui com peça de ferro-velho. E anda mais que o teu.', brag: 'Tirei tudo que não era motor. O resto é coragem.', win: 'Menos lata, mais corrida! Aprende!', lose: 'Eu sabia que aquele barulho não era normal...' },
    { id: 'otavio', name: 'Dr. Otávio', kind: 'Rico e sem pressa', car: 'baroness', color: 'pink', skill: .36, push: .91, aggr: .6, rep: 20, bet: [150, 600], money: 2400, record: [9, 31],
      face: { skin: 1, hair: 'lgray', style: 'bald', top: 'white', extra: 'glasses' },
      hi: 'Dinheiro não é problema, rapaziada. Tempo de reação, talvez.', brag: 'Seis metros de carro. Meu consultório é menor.', win: 'Formidável! Alguém fotografou?', lose: 'Ora. Ponha na conta. E marque um retorno.' },
    { id: 'marcia', name: 'Márcia Trovão', kind: 'Competidora fria', car: 'kestrel', color: 'white', skill: .52, push: 1, aggr: .55, rep: 28, bet: [150, 500], money: 1300, record: [44, 18],
      face: { skin: 2, hair: 'red', style: 'short', top: 'red', extra: 'none' },
      hi: 'Fala pouco e larga bem? Então a gente se entende.', brag: 'Pequeno, leve, quatro marchas. Não preciso de mais.', win: 'Você troca marcha tarde. Boa noite.', lose: 'Limpo. Quero a revanche.' },
    { id: 'cico', name: 'Ciço Pé-de-Chumbo', kind: 'Caminhoneiro bruto', car: 'monsoon', color: 'yellow', skill: .50, push: .93, aggr: .85, rep: 38, bet: [200, 700], money: 1900, record: [52, 33],
      face: { skin: 3, hair: 'brown', style: 'cap', top: 'dgreen', extra: 'beard' },
      hi: 'Meu acelerador só tem duas posições: parado e fundo.', brag: 'Trezentos cavalos e nenhuma paciência.', win: 'HAHA! Sentiu o vento do caminhão?', lose: 'Patinei. Admito. Mas patinei BONITO.' },
    { id: 'lobo', name: 'Lobo', kind: 'Solitário misterioso', car: 'palomino', color: 'green', skill: .55, push: .95, aggr: .6, rep: 50, bet: [300, 1000], money: 2800, record: [73, 19],
      face: { skin: 1, hair: 'black', style: 'long', top: 'char', extra: 'shades' },
      hi: '...', brag: 'Gira até seis e quinhentos. O resto você vai ouvir.', win: '...tente de novo.', lose: 'Hm. Faz tempo que isso não acontecia.' },
    { id: 'prado', name: 'Sargento Prado', kind: 'Disciplina militar', car: 'brigand', color: 'gray', skill: .56, push: .93, aggr: .5, rep: 60, bet: [400, 1400], money: 3600, record: [81, 22],
      face: { skin: 2, hair: 'brown', style: 'flat', top: 'dgreen', extra: 'mustache' },
      hi: 'Postura, recruta! Motor em marcha lenta não ganha guerra.', brag: 'Sete litros. Inspecionado diariamente às cinco da manhã.', win: 'Dispensado, recruta. Vinte flexões.', lose: 'Continência, piloto. Vitória merecida.' },
    { id: 'selma', name: 'Selma Veneno', kind: 'Predadora de documentos', car: 'vandal', color: 'purple', skill: .58, push: .93, aggr: .9, rep: 72, bet: [500, 2200], money: 5500, record: [97, 14],
      face: { skin: 1, hair: 'black', style: 'long', top: 'purple', extra: 'lips' },
      hi: 'Que carrinho bonito. Ficaria ótimo na minha coleção.', brag: 'Já tomei onze carros. Este é o que eu uso para tomar o próximo.', win: 'Obrigada pela contribuição, querido coração.', lose: 'Aproveite. Eu sempre volto para buscar.' },
    { id: 'duque', name: 'O Duque', kind: 'Rei da rua', car: 'fang', color: 'black', skill: .58, push: .93, aggr: .7, rep: 85, bet: [1000, 5000], money: 12000, record: [148, 3],
      face: { skin: 2, hair: 'lgray', style: 'pomp', top: 'dred', extra: 'shades' },
      hi: 'Então é você que anda fazendo barulho na minha cidade.', brag: 'Dez anos sem ver uma traseira na minha frente.', win: 'A coroa continua onde sempre esteve.', lose: 'A rua é sua agora. Cuide bem dela.' }
  ];
})(window.SR = window.SR || {});
