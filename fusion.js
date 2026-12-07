'use strict';

const TowerFusion = (() => {
  const firstRarity = RARITIES.epico.order;
  const traits = {
    e01: 'dos Trovões', e02: 'das Brasas', e03: 'da Neve', e04: 'de Íons', e05: 'da Vigília',
    l01: 'do Sopro Rubro', l02: 'da Coroa Elétrica', l03: 'das Horas', l04: 'da Ruína', l05: 'da Penumbra',
    m01: 'do Renascer', m02: 'das Marés', m03: 'do Redemoinho', m04: 'do Cataclismo', m05: 'da Alvorada',
    ms01: 'dos Colossos', ms02: 'dos Arcanos', ms03: 'das Geleiras', ms04: 'da Coroa Solar', ms05: 'do Cutelo',
    lg01: 'das Cinzas', lg02: 'da Geada Eterna', lg03: 'do Olimpo', lg04: 'da Voragem', lg05: 'dos Astros',
    s01: 'do Abismo', s02: 'da Estrela Cadente', s03: 'dos Éons', s04: 'da Foice', s05: 'da Origem',
    d01: 'da Providência', d02: 'do Alvorecer', d03: 'do Veredito', d04: 'do Prisma', d05: 'do Fim'
  };
  const hybridId = (base, material) => `${base.id}+${material.id}`;
  const recipes = new Map();
  for (const rarity of RARITY_ORDER) {
    if (RARITIES[rarity].order < firstRarity) continue;
    const cards = TOWERS_BY_RARITY[rarity];
    for (const base of cards) {
      for (const material of cards) {
        if (base === material) continue;
        const id = hybridId(base, material);
        recipes.set(id, {
          id, rarity, name: `${base.name} ${traits[material.id]}`,
          color: base.color, cost: base.cost, parents: [base, material]
        });
      }
    }
  }

  const attributes = { damage: 'Dano', range: 'Alcance', rate: 'Cadência', income: 'Ouro por segundo' };
  const upgradeFactors = { damage: 1.12, range: 1.08, rate: 1.09, income: 1.15 };
  const maxEvolution = 20;
  const numbers = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
  const format = value => numbers.format(value);

  function issue(base, material) {
    if (TOWER_BY_ID[base.id] !== base || TOWER_BY_ID[material.id] !== material) return 'Use apenas torres-base para fundir.';
    if (base === material) return '';
    if (base.rarity !== material.rarity) return 'As duas torres precisam ter a mesma raridade.';
    if (RARITIES[base.rarity].order < firstRarity) return 'Fusões híbridas disponíveis a partir da raridade Épica.';
    if (!recipes.has(hybridId(base, material))) return 'Esta combinação não tem receita de fusão.';
    return '';
  }

  function quote(material, completed) {
    const card = App.getTowerCost(material);
    const fee = 30 + Math.round(card * 0.18) + completed * 24 + completed * (completed - 1) * 5;
    return { card, fee, total: card + fee };
  }

  function upgraded(value, attribute) {
    return value * upgradeFactors[attribute];
  }

  function evolutionAttributes(def) {
    if (def.income) return ['income'];
    if (def.buff || def.slowAura) return ['range'];
    return ['damage', 'range', 'rate'];
  }

  function propose(base, material, stats, price) {
    const recipe = recipes.get(hybridId(base.def, material));
    const result = recipe ? {
      def: recipe, level: (base.level + stats.level) / 2, evolution: 0,
      damage: Math.max(base.damage, stats.damage) * 1.15,
      range: Math.max(base.range, stats.range) * 1.06,
      rate: Math.max(base.rate, stats.rate) * 1.06
    } : {
      def: base.def, level: base.level + 1, evolution: base.evolution + 1,
      damage: base.damage, range: base.range, rate: base.rate, income: base.income
    };
    return { base, material, materialStats: stats, price, result };
  }

  function attackDescription(def) {
    if (def.income) return 'Gera ouro a cada segundo durante as ondas';
    if (def.buff) return 'Fortalece torres próximas';
    if (def.slowAura) return 'Desacelera inimigos próximos';
    const effects = [];
    if (def.mapDamage) effects.push('Mapa inteiro');
    else if (def.splash) effects.push('Dano em área');
    else effects.push(def.chain ? 'Ataque em cadeia' : 'Alvo único');
    if (def.chain && !def.mapDamage) effects.push(`até ${def.chain} saltos`);
    if (def.burn) effects.push(`queimadura por ${format(def.burnDur)} s`);
    if (def.slow) effects.push(`lentidão${def.slowType === 'magic' ? ' mágica' : ''} por ${format(def.slowDur)} s`);
    return effects.join(' · ');
  }

  const dialog = document.getElementById('fusionModal');
  const panel = dialog.querySelector('.conquest-panel');
  const canvas = document.getElementById('fusionCanvas');
  const ctx = canvas.getContext('2d');
  const badge = document.getElementById('fusionBadge');
  const title = document.getElementById('fusionTitle');
  const parents = document.getElementById('fusionParents');
  const attackLabel = document.getElementById('fusionAttack');
  const cost = document.getElementById('fusionCost');
  const stats = document.getElementById('fusionStats');
  const choices = document.getElementById('fusionChoices');
  const confirm = document.getElementById('fusionConfirm');
  const dismiss = document.getElementById('fusionDismiss');
  const revealSeconds = 0.95;
  const demoSeconds = 1.55;
  let current = null;

  function renderStats() {
    const { result, choice } = current;
    const values = evolutionAttributes(result.def).map((key) => {
      const value = choice === key && !current.committed ? upgraded(result[key], key) : result[key];
      return `${attributes[key]} ${format(value)}`;
    });
    stats.replaceChildren(...[`Nível ${format(result.level)}`, ...values].map(value => {
      const chip = document.createElement('span');
      chip.className = 'pill';
      chip.textContent = value;
      return chip;
    }));
  }

  function tick(now) {
    if (!current) return;
    const operation = current;
    const { base, material, materialStats, result } = operation;
    if (!PortMobile.animations) {
      TowerArt.drawFusionReveal(ctx, base, material, result, canvas.width, canvas.height, 1.6);
      operation.demoDone = true;
      confirm.disabled = !result.def.parents && !operation.choice;
      return;
    }
    const elapsed = (now - operation.started) / 1000;
    if (elapsed < revealSeconds) {
      TowerArt.drawFusionReveal(ctx, base, material, result, canvas.width, canvas.height, elapsed);
    } else {
      const demoTime = elapsed - revealSeconds;
      const next = result.def.parents ? Math.floor(demoTime / demoSeconds) % 2 : 0;
      const attack = next === 0 ? base.def : material;
      if (operation.previewAttack !== attack) {
        operation.previewAttack = attack;
        attackLabel.textContent = `${attack.name} · ${attackDescription(attack)}`;
      }
      const rate = operation.choice === 'rate' && !operation.committed ? upgraded(result.rate, 'rate') : result.rate;
      const attackTime = (result.def.parents ? demoTime % demoSeconds : demoTime) * (rate / (next === 0 ? operation.baseRate : materialStats.rate));
      TowerArt.drawFusionDemo(ctx, result, attack, next, canvas.width, canvas.height, attackTime);
      if (!operation.demoDone && demoTime >= demoSeconds * (result.def.parents ? 2 : 1)) {
        operation.demoDone = true;
        confirm.disabled = !result.def.parents && !operation.choice;
      }
    }
    operation.raf = requestAnimationFrame(tick);
  }

  function open(proposal, commit, onClose) {
    const { base, material, materialStats, price, result } = proposal;
    const hybrid = !!result.def.parents;
    current = { ...proposal, commit, onClose, baseRate: base.rate, choice: null, committed: false, demoDone: false };
    const rarity = RARITIES[result.def.rarity];
    panel.style.setProperty('--cq-color', rarity.color);
    panel.style.setProperty('--cq-glow', rarity.glow);
    badge.textContent = hybrid ? 'Fusão híbrida' : 'Evolução na partida';
    title.textContent = result.def.name;
    parents.textContent = `${base.def.name} (nível ${format(base.level)}) + ${material.name} (nível ${format(materialStats.level)})`;
    attackLabel.textContent = hybrid ? 'A híbrida alterna os ataques das duas torres.' : 'Prévia da evolução';
    cost.textContent = `${format(price.total)} ouro · Carta ${format(price.card)} + taxa ${format(price.fee)}`;
    confirm.textContent = hybrid ? 'Confirmar fusão' : 'Confirmar evolução';
    confirm.hidden = false;
    confirm.disabled = true;
    dismiss.textContent = 'Cancelar';
    choices.hidden = hybrid;
    const options = document.getElementById('fusionOptions');
    options.replaceChildren();
    if (!hybrid) {
      for (const key of evolutionAttributes(result.def)) {
        const row = document.createElement('label');
        const radio = document.createElement('input');
        const copy = document.createElement('span');
        radio.type = 'radio';
        radio.name = 'fusionAttribute';
        radio.value = key;
        copy.textContent = `${attributes[key]} ${format(result[key])} → ${format(upgraded(result[key], key))}`;
        row.append(radio, copy);
        options.append(row);
      }
    }
    renderStats();
    dialog.showModal();
    dismiss.focus();
    current.started = performance.now();
    tick(current.started);
  }

  function close() {
    if (!current) return;
    const operation = current;
    current = null;
    cancelAnimationFrame(operation.raf);
    dialog.close();
    operation.onClose();
  }

  choices.addEventListener('change', event => {
    if (!current || current.committed || !evolutionAttributes(current.result.def).includes(event.target.value)) return;
    current.choice = event.target.value;
    confirm.disabled = !current.demoDone;
    renderStats();
  });
  confirm.addEventListener('click', () => {
    if (!current || current.committed || !current.demoDone) return;
    const { result, choice, commit, price } = current;
    if (!result.def.parents && !choice) return;
    if (!commit(result, choice)) return;
    current.committed = true;
    if (choice) result[choice] = upgraded(result[choice], choice);
    badge.textContent = result.def.parents ? 'Torre híbrida criada' : 'Torre evoluída';
    cost.textContent = `${format(price.total)} ouro pagos`;
    choices.hidden = true;
    confirm.hidden = true;
    dismiss.textContent = 'Voltar à partida';
    dismiss.focus();
    renderStats();
  });
  dismiss.addEventListener('click', close);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    close();
  });

  return { recipes, issue, quote, upgraded, propose, open, close, maxEvolution, isOpen: () => current !== null, format };
})();
