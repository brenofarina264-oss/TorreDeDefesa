'use strict';

/* ---------------------------- Histórico de versões --------------------- */

const REWARD_CODES = {
  'update 0.1.3': { gems: 180, coins: 80, crystals: 8 },
  ajustes: { coins: 70, gold: 350 },
  feed: { coins: 50, food: { apple: 6, bread: 3 } },
  novacomida: { food: { stew: 3, ambrosia: 1 } },
  novalentidao: { towers: ['l03'] },
  'port mobile': { label: 'Port Mobile', gems: 160, coins: 160, crystals: 16 }
};

const GAME_VERSIONS = [
  {
    id: 'beta-0-1-8',
    version: 'Beta 0.1.8',
    tag: 'ATUAL',
    date: '06/12/2026',
    title: 'Árvore de habilidades e Infinito Pesadelo',
    summary: 'Ganhe pontos até o nível 1.000, desenvolva seus bônus e escolha a dificuldade do Infinito.',
    changes: [
      { title: 'Árvore de habilidades', text: 'Invista um ponto por nível em 100 habilidades de Sorte, Dano, XP do jogador, XP das torres e Ganhos. A Sorte chega a 100× e os Ganhos a 10×. O reset devolve os pontos por 20.000 cristais.' },
      { title: 'Infinito Pesadelo', text: 'Normal, Extremo e Pesadelo ficam dentro do mesmo modo. No Pesadelo, os inimigos têm 400× a vida do Normal e cada onda paga 400× as gemas.' },
      { title: 'Passivas duplas por giro', text: 'A chance base de ficar com duas passivas é 10% por giro e cresce com Sorte. Nos demais giros a torre fica com uma, preservando as travadas. Você pode continuar girando para tentar uma segunda.' },
      { title: 'Travar automaticamente', text: 'Abra o Índice de chances das passivas em Cristais e marque quantos alvos quiser. Quando sair alguma passiva marcada, o automático trava o resultado e para. O botão do automático vira Cancelar durante os giros.' },
      { title: 'Pesadelo e Olimpo na Extração', text: 'A vida inicial pode chegar a 100× e crescer até 200% por onda. O desafio aumenta as recompensas da vitória, que chegam a 7.800 cristais antes dos bônus de Ganhos no Olimpo com os ajustes no máximo.' },
      { title: 'Aurora Celestial', text: 'Posicionar a Aurora Celestial na arena custa 100 de ouro.' },
      { title: 'Troca de Recursos', text: 'Troque 10 de ouro por 1 moeda ou 1 moeda por 10 de ouro. Na mesma tela, troque 10.000 moedas por 1 cristal ou 100 moedas por 1 gema.' }
    ]
  },
  {
    id: 'beta-0-1-7',
    version: 'Beta 0.1.7',
    date: '05/12/2026',
    title: 'Potenciais, Eclipse e Rush das Moedas',
    summary: 'Ajuste o potencial das torres com cristais, leve suas cartas ao nível 230 e enfrente o Mundo 9 ou o Rush das Moedas.',
    changes: [
      { title: 'Três fatores por torre', text: 'Toda carta tem potencial de XP, Dano e Chance Shiny. As notas são C, B, A, S, SS e SSS. Para XP e dano, os efeitos vão de −20% a +70%. O XP vale em partidas e ao alimentar.' },
      { title: 'Cristais e travas', text: 'Em Cristais → Potencial, trave cada fator separadamente. Um giro sorteia os fatores livres pelo mesmo custo da passiva daquela raridade. Uma duplicata mantém o potencial já salvo.' },
      { title: 'Shiny e Raids', text: 'A nota SSS dá 70% de chance Shiny quando aquela torre sai. Na Roleta e nas Raids com drop de torre, a carta pode sair Shiny e com passiva.' },
      { title: 'Mundo 9 · Eclipse', text: 'Seis fases para equipes avançadas. A recomendação é uma torre Divina de nível 100 ou mais com passiva Anômala. Vitórias rendem Essência do Eclipse, que vale 135.000 XP por porção.' },
      { title: 'Rush das Moedas', text: 'Um chefe por onda. Cada vitória paga mais moedas e ouro. O XP das cartas cresce com os chefes abatidos e é entregue ao encerrar a partida.' }
    ]
  },
  {
    id: 'beta-0-1-6',
    version: 'Beta 0.1.6',
    date: '05/12/2026',
    title: 'Port Mobile',
    summary: 'Jogue deitado no celular, com a arena em destaque e as cartas e os controles ao lado.',
    changes: [
      { title: 'Campanha por toque', text: 'Deslize entre os mundos ou toque no nome para ir direto às fases.' },
      { title: 'Desempenho no celular', text: 'Desative efeitos visuais e animações dos personagens separadamente em Configurações.' },
      { title: 'Menus em tela cheia no celular', text: 'O menu inicial mostra o título no cabeçalho. A Invocação e os resultados ficam em uma tela, com chances e relatórios abertos à parte.' },
      { title: 'Deck e relíquias no celular', text: 'O time fica no topo do deck, com retratos maiores nos espaços equipados e na coleção. Ordene por raridade ou DPS, arraste para equipar e toque para ver atributos. As relíquias ganham ícones compactos e detalhes ao toque.' },
      { title: 'Comprar todas', text: 'Compre o maior número de unidades que o saldo e o estoque permitem, começando pelo menor preço.' },
      { title: 'Código Port Mobile', text: 'Resgate Port Mobile em Configurações para receber 160 gemas, 160 moedas e 16 cristais.' }
    ],
    codes: ['port mobile']
  },
  {
    id: 'beta-0-1-5',
    version: 'Beta 0.1.5',
    date: '04/12/2026',
    title: 'Passivas criativas, raids novas e Infinito Extremo',
    summary: 'Passiva Criativa de 0,001%, passivas duplas, giro rápido com travas, duas raids com relíquias sem desvantagens, Infinito Extremo de 20×, alimentos e Extração.',
    changes: [
      { title: 'Lentidão mágica', text: 'Cronomante, Vórtice, Vazio, Genesis, Criador, Infinito, Ômega, Aurora Celestial, Veneno e Pantano agora aplicam lentidão mágica. Ela é independente da lentidão de gelo, então as duas podem se acumular no mesmo inimigo. No campo, a lentidão mágica aparece como um anel roxo tracejado.' },
      { title: 'Dois alimentos novos', text: 'Agora são oito alimentos. Ensopado Estelar (26.000 XP) e Ambrósia (56.000 XP) completam a coleção e são os drops dos Mundos 7 e 8.' },
      { title: 'Alimentos dropados por mundo', text: 'Cada fase vencida na Campanha em dificuldades com recompensa dropa de 2 a 4 unidades do alimento do mundo: Mundo 1 = Maçã, Mundo 2 = Pão, Mundo 3 = Sopa, Mundo 4 = Assado, Mundo 5 = Banquete, Mundo 6 = Bolo Supremo, Mundo 7 = Ensopado Estelar e Mundo 8 = Ambrósia. O drop aparece no relatório da vitória.' },
      { title: 'Loja de alimentos rebalanceada', text: 'Os alimentos custam 6 vezes mais moedas e o estoque dos seis anteriores foi dobrado. O botão Comprar todas compra 1 unidade de cada alimento disponível e mostra o custo total.' },
      { title: 'Dar todas as comidas', text: 'No diálogo Alimentar, o botão Dar todas as comidas usa a bolsa inteira na torre até o nível máximo, aproveitando os alimentos de menor XP primeiro e mostrando os níveis ganhos.' },
      { title: 'Extração após o Mundo 6', text: 'O modo Extração da Grécia agora é liberado ao concluir o Mundo 6, sem precisar terminar os oito mundos da campanha.' },
      { title: 'Passiva Criativa e passivas duplas', text: 'A nova raridade Criativa tem 0,001% de chance por giro e reúne Criatividade (+250% dano, +150% cadência e +50% alcance) e Genialidade (+180% dano, +250% cadência e XP em dobro). Cada giro também tem 10% de chance de gerar uma passiva dupla, somando os dois efeitos na mesma torre.' },
      { title: 'Giro rápido com travas', text: 'A aba Cristais ganhou o Giro rápido, que rola 10 passivas por segundo. Agora cada passiva pode ser travada individualmente; trave uma para preservá-la enquanto a outra é rerrolada, ou trave as duas para interromper as trocas.' },
      { title: 'Raids Estelar e Caos', text: 'Duas raids novas: Estelar é cerca de 2× e Caos cerca de 5× a Raid Universo. Nenhuma dropa torre. Em vez disso, cada vitória tem 40% de chance de entregar uma relíquia só com bônus: Núcleo do Boneco (+100% dano) ou Selo do Boneco (+75% cadência).' },
      { title: 'Infinito Extremo', text: 'O novo modo Infinito Extremo tem inimigos com 20× mais vida no Infinito e rende 20× XP de cartas e gemas. Moedas e ouro do fim da jornada também acompanham o multiplicador.' },
      { title: 'Códigos novacomida e novalentidao', text: 'Resgate novacomida para receber 3 Ensopados Estelares e 1 Ambrósia, e novalentidao para receber o Cronomante, a torre lendária de lentidão mágica.' }
    ],
    codes: ['novacomida', 'novalentidao']
  },
  {
    id: 'beta-0-1-4',
    version: 'Beta 0.1.4',
    date: '04/12/2026',
    title: 'Além do Cosmos',
    summary: 'A campanha agora tem 8 mundos e 48 fases. Conquiste baús de mundo, evolua suas cartas e prepare seu deck para a nova Extração da Grécia.',
    changes: [
      { title: 'Abismo, Forja e Aurora', text: 'Dezoito fases inéditas com rotas, cenários e inimigos próprios. Enfrente o Leviatã do Abismo, o Titã da Forja e a Sentinela da Aurora.' },
      { title: 'Dano e progressão das torres', text: 'Os Lendários receberam cerca de 70% a mais de dano. Os Míticos foram ajustados para a faixa de 600 a 1.000 de dano por segundo no nível 1. Lendas causam cerca do dobro do dano por segundo dos Mestres no mesmo nível, e Secretos e Divinos sobem mais um degrau cada. A progressão de XP depois do nível 100 ficou mais rápida.' },
      { title: 'Índice de torres', text: 'Acesse o Índice na tela inicial para ver o visual, o dano por acerto e o dano por segundo de todas as torres, inclusive as exclusivas de Raid e as fusões em partida. Filtre por raridade e compare as cartas no nível 1.' },
      { title: 'Campanha mais difícil do Deserto em diante', text: 'Do Mundo 4 ao 8, inimigos e chefes têm mais vida. O Deserto e o Cosmos ganharam tropas de elite e um chefe intermediário nas últimas fases. Para o Cosmos, leve uma torre Mítica ou o Rei Soberano da Raid Terra.' },
      { title: 'Baús de conquista', text: 'Vença o chefe de cada mundo e abra um baú na Campanha para ganhar gemas, moedas e cristais. Cada mundo tem seu próprio prêmio.' },
      { title: 'A reta final da campanha', text: 'Abismo e Forja ficaram mais difíceis e valem prêmios melhores. Aurora foi calibrada para decks com Secretos ou Divinos. Derrote a Sentinela para liberar o baú de 2.000 gemas, 850 moedas e 140 cristais. Cada vitória em Aurora também dá cristais garantidos.' },
      { title: 'Extração da Grécia', text: 'As 50 ondas têm inimigos mais fortes e velozes. Seis ondas têm guardiões e a última traz dois. A vitória rende de 160 a 920 cristais, cerca de 20 vezes a recompensa anterior, além de mais gemas, moedas, ouro e XP.' },
      { title: 'Relatório de dano por torre', text: 'Veja o dano total e o dano de cada torre construída. Cópias, torres vendidas e híbridas permanecem no relatório. O total também acompanha a continuação no Infinito.' }
    ]
  },
  {
    id: 'beta-0-1-3',
    version: 'Beta 0.1.3',
    date: '04/12/2026',
    title: 'Raids, alimentos e códigos de recompensa',
    summary: 'A arena mostra o modo e seus saldos. As Raids ganharam chefes mais fortes, a Loja vende alimentos e as cartas evoluem até o nível 200.',
    changes: [
      { title: 'Raids de 10 ondas mais difíceis', text: 'Chefes mais resistentes e reforços mais frequentes. Terra tem 116.000 de vida no chefe final (o dobro) e rende 10 cristais. Universo tem 940.000 de vida no chefe final (o quádruplo), um minichefe a mais e rende 24 cristais.' },
      { title: 'Limite de upgrades na partida', text: 'Colocar a mesma torre sobre ela mesma evolui a torre, mas agora há um limite de 20 upgrades por torre durante a partida. Ao atingir o limite, a evolução fica bloqueada até o fim da partida.' },
      { title: 'Extração da Grécia', text: 'A vida inicial, o crescimento por onda e a dificuldade aumentam os cristais da vitória. Veja a quantidade na prévia ao configurar a partida.' },
      { title: 'Alimentos para as torres', text: 'Os cinco alimentos anteriores têm estoque dobrado. O Bolo Supremo dá 12.000 XP e tem cinco unidades por reposição. Compre com moedas e alimente suas cartas em Meu Deck. A Loja repõe os alimentos a cada 10 minutos.' },
      { title: 'Dano e evolução das cartas', text: 'As raridades avançadas ganharam um salto maior de poder. Rei Soberano e Aurora Celestial ganharam dano, e o Rei custa 1.100 de ouro na arena. O nível máximo das cartas subiu para 200. Estudiosa dá +50% de XP, e Prodígio dobra o XP de partidas e alimentos.' },
      { title: 'Três passivas Anômalas', text: 'Singularidade multiplica o dano por 10. Pulso Estelar dá dano ×4 e cadência ×2,5. Horizonte Absoluto dá dano ×7 e alcance +85%. As três compartilham 0,1% de chance por giro elegível e limitam a torre a uma casa.' },
      { title: 'Passivas de economia', text: 'Econômica reduz o custo em 40% e o dano em 30%. Frugal reduz o custo em 60% e o dano em 50%. O custo também é aplicado às fusões e à revenda.' },
      { title: 'Gemas no Infinito e em contratos', text: 'O Infinito rende de 2 a 32 gemas por onda concluída. Os três contratos diários da tela inicial rendem até 300 gemas por objetivos de Campanha, Infinito e Raid.' }
    ],
    codes: ['update 0.1.3', 'ajustes', 'feed']
  },
  {
    id: 'beta-0-1-2',
    version: 'Beta 0.1.2',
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
