'use strict';

/* ---------------------------- Histórico de versões --------------------- */

const GAME_VERSIONS = [
  {
    id: 'beta-0-1-2',
    version: 'Beta 0.1.2',
    tag: 'ATUAL',
    date: '04/12/2026',
    title: 'Chances das passivas e limites na arena',
    summary: 'Consulte as chances antes de girar em Cristais e combine cartas diferentes para defender a arena.',
    changes: [
      {
        title: 'Índice de chances das passivas',
        text: 'Abra o índice na aba Cristais para consultar as chances por raridade e por passiva. As chances individuais são recalculadas conforme a passiva atual da torre selecionada.'
      },
      {
        title: 'Limite de torres na arena',
        text: 'Cada carta ocupa até 5 casas se for Comum ou Rara, 4 se for Épica, Lendária ou Mítica, e 3 a partir de Mestre. A barra do deck mostra o contador. Sobrepor uma cópia igual evolui a torre na mesma casa, e vender libera espaço. Uma híbrida conta para as duas cartas de origem.'
      }
    ]
  },
  {
    id: 'beta-0-1-1',
    version: 'Beta 0.1.1',
    date: '04/12/2026',
    title: 'Acesso dev, aba Cristais e HUD unificado',
    summary: 'O modo Dev e o Treinamento ficaram discretos atrás de um código, as passivas ganharam uma aba própria para roletar com calma e o HUD de Raid, Infinito e Extração foi alinhado ao layout da campanha.',
    changes: [
      {
        title: 'Acesso Dev por código',
        text: 'O painel Dev e o modo Treinamento agora ficam ocultos para jogadores normais. Em Configurações, digite o código dev no campo indicado para liberar os dois neste save.'
      },
      {
        title: 'Aba Cristais',
        text: 'Os cristais ganharam uma aba própria ao lado de Loja e Invocar. Escolha a torre, veja a passiva atual, trave ou destrave e gire com uma animação dedicada.'
      },
      {
        title: 'Wave de volta à campanha',
        text: 'O contador de ondas voltou a aparecer na campanha como uma pill compacta no HUD, sem mudar o tamanho nem as proporções do campo.'
      },
      {
        title: 'Layout unificado',
        text: 'Raid, Infinito e Extração da Grécia agora usam o mesmo layout, largura e HUD da campanha, incluindo barra de vida da base e contador de ondas.'
      },
      {
        title: 'Rolagem de passivas',
        text: 'Consulte a passiva nos detalhes da torre. Para trocar ou travar uma passiva, use a aba Cristais. O custo de cada giro depende da raridade da torre.'
      }
    ],
    notes: [
      'O código dev fica salvo apenas neste navegador e pode ser apagado ao reiniciar o progresso.',
      'Passivas travadas continuam protegidas contra novas rolagens.',
      'Treinamento segue sem XP de cartas e sem cristais.'
    ]
  },
  {
    id: 'beta-0-1',
    version: 'Beta 0.1',
    tag: 'BASE',
    date: '03/12/2026',
    title: 'A grande reformulação de progressão',
    summary: 'Primeira versão beta pública. A evolução das torres foi reconstruída, o XP passou a ser entregue no fim da partida, as fases ganharam ameaça variável e as torres shiny e passivas entraram em campo.',
    changes: [
      {
        title: 'Curva de dano por nível',
        text: 'O dano agora dobra a cada 50 níveis. Cada nível rende um aumento menor que o anterior, então subir do 1 ao 5 é rápido (~1.948 XP) e chegar ao 100 leva cerca de 2,08 milhões de XP.'
      },
      {
        title: 'XP só no fim da partida',
        text: 'Nada mais de XP por dano. Ao terminar a partida, cada torre construída recebe o valor cheio de XP. Campanha usa 1.200 + 480 por mundo + 200 por fase, com bônus de 30% em fases de chefe e metade em derrota. Infinito usa 250 + 115 por onda limpa.'
      },
      {
        title: 'Migração de save',
        text: 'Saves antigos mantêm o nível das torres. A curva de XP anterior é usada para converter o progresso sem perder evolução, e as relíquias antigas recebem o novo formato.'
      },
      {
        title: 'Torres shiny',
        text: 'Toda invocação e drop de raid tem 0,5% de chance de sair shiny. A torre recebe dano e XP em dobro, anel dourado no campo, brilho nos cards e destaque nos resultados.'
      },
      {
        title: 'Ameaça por fase',
        text: 'Cada fase do mundo tem um multiplicador próprio de ameaça, alterando vida dos inimigos, gemas e recompensas. Fases pares e ímpares não parecem mais idênticas.'
      },
      {
        title: 'Economia e dificuldade',
        text: 'O ouro por onda agora cresce com o progresso. Chefes de campanha têm menos vidas, inimigos blindados e tanques deixaram de ser tão punitivos, e as recompensas de fase foram recalibradas.'
      },
      {
        title: 'Clique para fixar a vida',
        text: 'Clique em um inimigo no campo para fixar a vida dele na tela. O painel continua visível até você clicar em outro inimigo, no vazio ou vender uma torre.'
      },
      {
        title: 'Passivas',
        text: 'Toda torre obtida tem 10% de chance de vir com uma passiva. Passivas vão de comuns como Força 1 a lendárias como Anjo, e podem ser travadas para não serem substituídas por novas rolagens.'
      },
      {
        title: 'Cristais',
        text: 'Cristais caem ao fim de partidas de campanha, infinito, extração e raid. Eles servem para roletar uma nova passiva em uma torre específica; quanto mais rara a torre, mais cristais o rolete custa.'
      },
      {
        title: 'Histórico de versões',
        text: 'Esta tela. Cada atualização do jogo passa a registrar aqui as mudanças principais, começando pela Beta 0.1.'
      }
    ],
    notes: [
      'Treinamento não concede XP de cartas nem cristais.',
      'Sair no meio de uma partida não entrega XP.',
      'A passiva fica presa à torre; torres duplicadas continuam valendo moedas.'
    ]
  }
];
