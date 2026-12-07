'use strict';

const SkillTree = (() => {
  const width = 1630;
  const height = 1500;
  const center = { x: 815, y: 805 };
  const resetCost = 20000;
  const branches = [
    { id: 'luck', name: 'Sorte', icon: '✦', color: '#fbd680', max: 100, vector: [-1, 0],
      effect: 'Aumenta as chances de drops especiais e o peso de resultados raros nos sorteios.',
      titles: ['Presságio', 'Fortuna', 'Estrela guia', 'Destino', 'Constelação'] },
    { id: 'damage', name: 'Dano', icon: '◆', color: '#ff927f', max: 10, vector: [0, -1],
      effect: 'Multiplica o dano das torres em combate.',
      titles: ['Impacto', 'Potência', 'Ruptura', 'Devastação', 'Cataclismo'] },
    { id: 'playerXp', name: 'XP do jogador', icon: '▲', color: '#8ecbff', max: 20, vector: [-0.56, 0.83],
      effect: 'Multiplica a experiência que você recebe ao concluir fases e jogar os modos de partida.',
      titles: ['Aprendizado', 'Instrução', 'Jornada', 'Sabedoria', 'Maestria'] },
    { id: 'towerXp', name: 'XP das torres', icon: '⬟', color: '#cdb0ff', max: 10, vector: [0.56, 0.83],
      effect: 'Multiplica o XP que as torres recebem em partidas e ao se alimentar.',
      titles: ['Treino', 'Crescimento', 'Disciplina', 'Evolução', 'Ascensão'] },
    { id: 'gains', name: 'Ganhos', icon: '●', color: '#89e8b3', max: 10, vector: [1, 0],
      effect: 'Multiplica gemas, moedas, ouro, cristais e alimentos recebidos como recompensa.',
      titles: ['Provisões', 'Reserva', 'Abundância', 'Tesouro', 'Prosperidade'] }
  ];
  const costs = [1, 2, 4, 9, 21];
  const capstoneCosts = [2, 4, 8, 16, 34];
  const weights = [[2, 1, 3, 4], [3, 2, 4, 6], [4, 3, 5, 8], [5, 4, 6, 10], [6, 5, 7, 12]];
  const nodes = [];
  for (const branch of branches) {
    const [dx, dy] = branch.vector;
    let previous = null;
    for (const [stage, title] of branch.titles.entries()) {
      const id = branch.id + '-' + (stage + 1);
      const distance = 108 + stage * 134;
      const layout = [[0, 0], [44, -33], [44, 33], [89, 0]];
      const names = [title, title + ' · I', title + ' · II', title + ' maior'];
      const requirements = [previous ? [previous] : [], [id + '-1'], [id + '-1'], [id + '-2', id + '-3']];
      const prices = [costs[stage], costs[stage], costs[stage] + 1, capstoneCosts[stage]];
      for (const [slot, [outward, offset]] of layout.entries()) {
        nodes.push({
          id: id + '-' + (slot + 1), name: names[slot], branch, cost: prices[slot],
          weight: weights[stage][slot], requires: requirements[slot], capstone: slot === 3,
          x: center.x + dx * (distance + outward) - dy * offset,
          y: center.y + dy * (distance + outward) + dx * offset
        });
      }
      previous = id + '-4';
    }
  }
  const byId = new Map(nodes.map(node => [node.id, node]));

  function reachable(node, owned) {
    return !node.requires.length || node.requires.some(id => owned.has(id));
  }

  function restore(raw, budget) {
    const owned = new Set();
    if (Array.isArray(raw)) {
      for (const id of raw) {
        const node = byId.get(id);
        if (!node || owned.has(id) || node.cost > budget || !reachable(node, owned)) continue;
        owned.add(id);
        budget -= node.cost;
      }
    }
    return [...owned];
  }

  function bonuses(ids = []) {
    const totals = Object.fromEntries(branches.map(branch => [branch.id, 0]));
    for (const id of ids) {
      const node = byId.get(id);
      if (node) totals[node.branch.id] += node.weight;
    }
    return Object.fromEntries(branches.map(branch => [branch.id, branch.max ** (Math.min(100, totals[branch.id]) / 100)]));
  }

  function chance(base, luck) {
    const p = Math.max(0, Math.min(1, base));
    return p * luck / (1 - p + p * luck);
  }

  function rarityWeights(weights, luck) {
    const last = Math.max(1, weights.findLastIndex(weight => weight > 0));
    return weights.map((weight, rank) => weight * luck ** (rank / last));
  }

  function weightedIndex(weights, random) {
    let roll = random() * weights.reduce((sum, weight) => sum + weight, 0);
    for (const [index, weight] of weights.entries()) {
      if ((roll -= weight) < 0) return index;
    }
    return weights.findLastIndex(weight => weight > 0);
  }

  return { width, height, center, resetCost, branches, nodes, byId, reachable, restore, bonuses, chance, rarityWeights, weightedIndex };
})();

const SkillTreeView = (() => {
  const format = value => value.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  let viewport;
  let world;
  let selected;
  let zoom = 1;
  let x = 0;
  let y = 0;
  let moved = false;
  let suppressClickUntil = 0;
  const pointers = new Map();
  const buttons = new Map();
  const links = [];
  const branchLabels = new Map();
  const el = id => document.getElementById(id);

  function minZoom() {
    return Math.min(1, viewport.clientWidth / (SkillTree.width + 32), viewport.clientHeight / (SkillTree.height + 32));
  }

  function view(nextZoom, nextX, nextY) {
    zoom = Math.max(minZoom(), Math.min(2.6, nextZoom));
    const w = viewport.clientWidth;
    const h = viewport.clientHeight;
    const clamp = (offset, span, object) => Math.max(span / 2 - object * zoom, Math.min(span / 2, offset));
    x = clamp(nextX, w, SkillTree.width);
    y = clamp(nextY, h, SkillTree.height);
    world.style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(' + zoom + ')';
    el('treeFit').textContent = Math.round(zoom * 100) + '%';
  }

  function centerAt(point, scale) {
    scale = Math.max(minZoom(), Math.min(2.6, scale));
    view(scale, viewport.clientWidth / 2 - point.x * scale, viewport.clientHeight / 2 - point.y * scale);
  }

  function fit() {
    centerAt({ x: SkillTree.width / 2, y: SkillTree.height / 2 }, minZoom());
  }

  function zoomAt(scale, fromX, fromY, toX = fromX, toY = fromY) {
    const nextZoom = Math.max(minZoom(), Math.min(2.6, scale));
    const ratio = nextZoom / zoom;
    view(nextZoom, toX - (fromX - x) * ratio, toY - (fromY - y) * ratio);
  }

  function refresh() {
    const { level, available } = App.getSkillPoints();
    const owned = new Set(App.state.skills);
    const bonuses = App.getSkillBonuses();
    el('treeLevel').textContent = format(level);
    el('treePoints').textContent = format(available);
    el('treeCount').textContent = owned.size + ' / ' + SkillTree.nodes.length;
    el('treeReset').disabled = !owned.size;
    for (const branch of SkillTree.branches) branchLabels.get(branch.id).textContent = format(bonuses[branch.id]) + '×';
    for (const node of SkillTree.nodes) {
      const button = buttons.get(node.id);
      const status = owned.has(node.id) ? 'owned'
        : !SkillTree.reachable(node, owned) ? 'locked'
        : node.cost <= available ? 'available' : 'unaffordable';
      button.dataset.status = status;
      button.setAttribute('aria-pressed', String(selected?.id === node.id));
      const stateText = { owned: 'Adquirida', available: 'Disponível', locked: 'Bloqueada', unaffordable: 'Pontos insuficientes' };
      button.setAttribute('aria-label', node.name + ', ' + node.branch.name + ', ' + stateText[status] + ', ' + node.cost + ' pontos');
    }
    for (const { from, to, line } of links) {
      line.classList.toggle('active', (!from || owned.has(from)) && (owned.has(to) || buttons.get(to).dataset.status === 'available'));
    }
    const detail = el('treeDetail');
    const button = el('treeBuy');
    button.hidden = !selected;
    if (!selected) {
      detail.style.removeProperty('--branch');
      el('treeNodeBranch').textContent = '';
      el('treeNodeName').textContent = 'Escolha uma habilidade';
      el('treeNodeEffect').textContent = 'Ganhe um ponto a cada nível. Selecione um caminho para aproximar a árvore.';
      el('treeNodeCurrent').textContent = '';
      el('treeNodeRequirement').textContent = '';
      return;
    }
    const { id, name, branch, weight, requires, cost } = selected;
    const bought = owned.has(id);
    const ready = SkillTree.reachable(selected, owned);
    const current = bonuses[branch.id];
    const step = branch.max ** (weight / 100);
    detail.style.setProperty('--branch', branch.color);
    el('treeNodeBranch').textContent = branch.name + ' · até ' + format(branch.max) + '×';
    el('treeNodeName').textContent = name;
    el('treeNodeEffect').textContent = branch.effect;
    el('treeNodeCurrent').textContent = bought
      ? 'Bônus atual: ' + format(current) + '×'
      : 'Bônus com esta habilidade: ' + format(current) + '× → ' + format(current * step) + '×';
    el('treeNodeRequirement').textContent = !ready
      ? 'Requer ' + requires.map(required => SkillTree.byId.get(required).name).join(' ou ') + '.'
      : (!bought && available < cost ? 'Faltam ' + format(cost - available) + ' pontos.' : '');
    button.disabled = bought || !ready || available < cost;
    button.textContent = bought ? 'Adquirida' : 'Desbloquear · ' + cost + (cost === 1 ? ' ponto' : ' pontos');
  }

  function select(node) {
    selected = node;
    el('treeFeedback').textContent = '';
    refresh();
  }

  function open() {
    selected = null;
    App.showScreen('skills');
    el('treeFeedback').textContent = '';
    refresh();
    fit();
    el('treeBack').focus({ preventScroll: true });
  }

  function build() {
    world.style.width = SkillTree.width + 'px';
    world.style.height = SkillTree.height + 'px';
    const edges = document.createDocumentFragment();
    const markers = document.createDocumentFragment();
    for (const node of SkillTree.nodes) {
      for (const from of node.requires.length ? node.requires : [null]) {
        const start = SkillTree.byId.get(from) || SkillTree.center;
        const dx = node.x - start.x;
        const dy = node.y - start.y;
        const line = document.createElement('span');
        line.className = 'tree-link';
        line.style.setProperty('--branch', node.branch.color);
        line.style.width = Math.hypot(dx, dy) + 'px';
        line.style.transform = 'translate(' + start.x + 'px, ' + start.y + 'px) rotate(' + Math.atan2(dy, dx) + 'rad)';
        edges.append(line);
        links.push({ from, to: node.id, line });
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tree-node' + (node.capstone ? ' capstone' : '');
      button.dataset.skill = node.id;
      button.style.setProperty('--branch', node.branch.color);
      button.style.left = node.x + 'px';
      button.style.top = node.y + 'px';
      button.title = node.name;
      button.innerHTML = '<span aria-hidden="true">' + node.branch.icon + '</span><small aria-hidden="true">' + node.cost + '</small>';
      markers.append(button);
      buttons.set(node.id, button);
    }
    const origin = document.createElement('span');
    origin.className = 'tree-origin';
    origin.setAttribute('aria-hidden', 'true');
    origin.style.left = SkillTree.center.x + 'px';
    origin.style.top = SkillTree.center.y + 'px';
    origin.textContent = '✧';
    world.append(edges, origin, markers);

    const branches = el('treeBranches');
    for (const branch of SkillTree.branches) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tree-branch';
      button.style.setProperty('--branch', branch.color);
      button.innerHTML = '<span aria-hidden="true">' + branch.icon + '</span><span>' + branch.name + '</span><b></b>';
      branchLabels.set(branch.id, button.querySelector('b'));
      button.addEventListener('click', () => {
        const owned = new Set(App.state.skills);
        const nodes = SkillTree.nodes.filter(node => node.branch === branch);
        const node = nodes.find(node => !owned.has(node.id) && SkillTree.reachable(node, owned)) || nodes.at(-1);
        select(node);
        centerAt(node, Math.max(0.9, zoom));
      });
      branches.append(button);
    }
  }

  function bindViewport() {
    viewport.addEventListener('click', event => {
      if (event.detail && performance.now() < suppressClickUntil) return;
      const target = event.target.closest('[data-skill]');
      if (target) {
        const node = SkillTree.byId.get(target.dataset.skill);
        select(node);
        if (zoom < 0.72) centerAt(node, 0.9);
      }
    });
    viewport.addEventListener('focusin', event => {
      const node = SkillTree.byId.get(event.target.dataset.skill);
      if (!node || !event.target.matches(':focus-visible')) return;
      if (zoom < 0.72 || node.x * zoom + x < 22 || node.x * zoom + x > viewport.clientWidth - 22 ||
          node.y * zoom + y < 22 || node.y * zoom + y > viewport.clientHeight - 22) centerAt(node, Math.max(zoom, 0.9));
    });
    const local = event => {
      const box = viewport.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    viewport.addEventListener('wheel', event => {
      event.preventDefault();
      const point = local(event);
      zoomAt(zoom * (event.deltaY > 0 ? 0.82 : 1.22), point.x, point.y);
    }, { passive: false });
    viewport.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      if (!pointers.size) moved = false;
      const point = local(event);
      pointers.set(event.pointerId, { ...point, startX: point.x, startY: point.y });
    });
    viewport.addEventListener('pointermove', event => {
      const old = pointers.get(event.pointerId);
      if (!old) return;
      const point = local(event);
      const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
      if (!other && !moved && Math.hypot(point.x - old.startX, point.y - old.startY) < 5) return;
      moved = true;
      viewport.setPointerCapture(event.pointerId);
      viewport.classList.add('panning');
      if (other) {
        const previousDistance = Math.hypot(old.x - other.x, old.y - other.y);
        const distance = Math.hypot(point.x - other.x, point.y - other.y);
        if (previousDistance > 0) {
          zoomAt(zoom * distance / previousDistance, (old.x + other.x) / 2, (old.y + other.y) / 2,
            (point.x + other.x) / 2, (point.y + other.y) / 2);
        }
      } else {
        view(zoom, x + point.x - old.x, y + point.y - old.y);
      }
      pointers.set(event.pointerId, { ...old, ...point });
    });
    const release = event => {
      if (!pointers.delete(event.pointerId)) return;
      if (moved) suppressClickUntil = performance.now() + 100;
      if (!pointers.size) viewport.classList.remove('panning');
    };
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) viewport.addEventListener(event, release);
    viewport.addEventListener('pointerleave', event => {
      if (!viewport.hasPointerCapture(event.pointerId)) release(event);
    });
    viewport.addEventListener('keydown', event => {
      const offset = { ArrowLeft: [64, 0], ArrowRight: [-64, 0], ArrowUp: [0, 64], ArrowDown: [0, -64] }[event.key];
      if (!offset) return;
      event.preventDefault();
      view(zoom, x + offset[0], y + offset[1]);
    });
  }

  function init() {
    viewport = el('treeViewport');
    world = el('treeWorld');
    build();
    bindViewport();
    el('btnSkillTree').addEventListener('click', open);
    el('treeBack').addEventListener('click', () => {
      App.goHome();
      el('btnSkillTree').focus({ preventScroll: true });
    });
    el('treeZoomIn').addEventListener('click', () => zoomAt(zoom * 1.28, viewport.clientWidth / 2, viewport.clientHeight / 2));
    el('treeZoomOut').addEventListener('click', () => zoomAt(zoom / 1.28, viewport.clientWidth / 2, viewport.clientHeight / 2));
    el('treeFit').addEventListener('click', fit);
    el('treeBuy').addEventListener('click', () => {
      if (!selected) return;
      const result = App.buySkill(selected.id);
      refresh();
      el('treeFeedback').textContent = result.error || selected.name + ' adquirida.';
      if (!result.error) buttons.get(selected.id).focus({ preventScroll: true });
    });
    const dialog = el('treeResetDialog');
    el('treeReset').addEventListener('click', () => {
      const missing = Math.max(0, SkillTree.resetCost - App.state.crystals);
      el('treeResetNote').textContent = missing
        ? 'Faltam ' + format(missing) + ' cristais.'
        : 'Você recupera os ' + format(App.getSkillPoints().spent) + ' pontos investidos.';
      el('treeResetConfirm').disabled = missing > 0;
      dialog.showModal();
    });
    el('treeResetConfirm').addEventListener('click', () => {
      const result = App.resetSkills();
      if (result.error) {
        el('treeResetNote').textContent = result.error;
        return;
      }
      dialog.close();
      select(null);
      fit();
      el('treeFeedback').textContent = 'Árvore resetada. Pontos devolvidos.';
      el('treeBack').focus({ preventScroll: true });
    });
    window.addEventListener('resize', () => {
      if (!el('screen-skills').classList.contains('hidden')) fit();
    });
  }

  return { init };
})();
