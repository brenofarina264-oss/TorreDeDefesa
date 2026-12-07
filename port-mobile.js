'use strict';

const PortMobile = (() => {
  const root = document.documentElement;
  const forced = new URLSearchParams(location.search).get('mobile') === '1';
  const handheld = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
    (!/Windows/i.test(navigator.userAgent) && matchMedia('(pointer: coarse) and (max-width: 1100px) and (max-height: 1100px)').matches);
  const enabled = forced || handheld;
  const portrait = matchMedia('(orientation: portrait)');
  const preferenceKey = 'td-mobile-graphics';
  const graphics = { vfx: true, animations: true };
  let blocked = false;
  let sellMode = false;
  let worldTabs;
  let sellButton;
  let relicInventory;
  let relicDetails;
  let deckCollection;
  const integerStats = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

  const icons = {
    play: '<path fill="#83f0b1" d="M7 4c-1 0-2 .8-2 2v12c0 1.6 1.7 2.5 3 1.7l11-6c1.3-.8 1.3-2.6 0-3.4l-11-6A2 2 0 0 0 7 4Z"/><path d="m9 8 6 3" fill="none" stroke="#e3fff0"/>',
    deck: '<path fill="#ad8bfd" d="m6 4 10-2 4 16-10 2z"/><rect x="3" y="6" width="13" height="15" rx="3" fill="#78caff"/><path d="m9.5 9 1.3 2.5 2.7.4-2 2 .5 2.6-2.5-1.2-2.4 1.2.5-2.7-2-2 2.7-.3Z" fill="#fff4bd" stroke-width="1"/>',
    gem: '<path fill="#b89cff" d="M6 4h12l4 6-10 11L2 10z"/><path fill="#f1ddff" d="m6 4 2 6H2zm6 17L8 10h8z" stroke-width="1"/><path d="M2 10h20m-6 0 2-6" fill="none" stroke-width="1"/>',
    gold: '<path fill="#ffcb62" d="m6 6 11-2 4 6-2 8-12 2-4-5z"/><path fill="#ffe6a0" d="m6 6 11-2 4 6-12 3z"/><path d="m9 13-2 7"/>',
    coin: '<ellipse cx="12" cy="12" rx="9" ry="10" fill="#ffc765"/><ellipse cx="12" cy="12" rx="6.5" ry="7.5" fill="#ffe7a3"/><path d="m12 8 2.5 4-2.5 4-2.5-4z" fill="#f7a344" stroke-width="1"/>',
    gift: '<rect x="4" y="9" width="16" height="12" rx="3" fill="#ff9aa7"/><path d="M12 9C7 9 4 5 7 3c2-1 4 3 5 6 1-3 3-7 5-6 3 2 0 6-5 6Z" fill="#ffe598"/><rect x="2" y="8" width="20" height="5" rx="2" fill="#ffb9bd"/><path d="M12 10v9" stroke="#ffe598" stroke-width="3"/>',
    contracts: '<rect x="4" y="4" width="16" height="18" rx="3" fill="#ffe0a6"/><rect x="8" y="2" width="8" height="5" rx="2" fill="#bf9bff"/><path d="m8 14 3 3 5-6" fill="none" stroke="#4d8e68" stroke-width="2.5"/>',
    versions: '<rect x="4" y="2" width="16" height="20" rx="4" fill="#82baff"/><path d="M8 7h8m-8 5h8m-8 5h5" fill="none" stroke="#e3f3ff" stroke-width="2"/>',
    settings: '<path fill="#a5bbda" d="m9 2 6 0 1 3 3 1 2 4-2 2 1 3-3 4-3-1-2 4-4-1-1-3-3-1-2-4 2-2-1-3 3-3 3 1z"/><circle cx="12" cy="12" r="3.5" fill="#384e7e"/>',
    modes: '<path d="M4 4h16v8c0 5-5 8-8 10-3-2-8-5-8-10z" fill="#ad95fd"/><path d="m12 6 1.3 3 3.2.4-2.4 2.2.6 3.2-2.7-1.4-2.7 1.4.6-3.2-2.4-2.2 3.2-.4z" fill="#ffe2a3" stroke-width="1"/>',
    summon: '<path d="m6 21 9-12 3 2-9 11z" fill="#ab92ee"/><path d="m16 2 1 4 4 2-4 1-2 4-1-4-4-2 4-1zm-9 2 1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#ffe08c"/>',
    crystal: '<path fill="#82ddff" d="m13 2 6 7-3 11-7 2-5-7 3-8z"/><path fill="#d7fcff" d="m13 2 1 9-7-4zm1 9 5-2-3 11z" stroke-width="1"/>',
    shop: '<path d="M6 7h12l3 4-2 10H5L3 11z" fill="#d79a71"/><path d="M3 11h18l-2-5H5z" fill="#73e8ab"/><path d="m9 6-1 5m7-5 1 5m-5 6h3" fill="none" stroke="#fff5dd"/>',
    exchange: '<path fill="#fc9f79" d="M3 6h11V3l7 6-7 5v-3H3z"/><path fill="#ffda82" d="M21 13H10v-3l-7 6 7 5v-3h11z"/>',
    index: '<path d="M12 5C8 2 5 3 2 4v15c4-1 6-1 10 2 4-3 6-3 10-2V4c-3-1-6-2-10 1z" fill="#a9efcb"/><path d="M12 5v16M6 8l3 1m6 0 3-1M6 12l3 1m6 0 3-1" fill="none"/>',
    endless: '<path d="M11 10C9 3 2 6 2 12s6 9 10 0c4-9 10-6 10 0s-7 9-9 2" fill="none" stroke="#88eaff" stroke-width="3"/>',
    endlessExtreme: '<path d="M13 2c2 6 0 8 2 9 2 1 3-2 3-4 8 8 2 15-6 15C1 22 1 12 7 8c0 3 1 3 2 3-1-4 4-6 4-9Z" fill="#ff8d91"/><path d="M11 14c0 2-3 3-2 5 1 2 6 2 6-1 0-2-2-3-4-4z" fill="#ffe293" stroke-width="1"/>',
    raid: '<path d="M5 9c0-4 3-6 7-6s7 2 7 6c3 1 3 8-1 8h-2v4H8v-4H6c-4 0-4-7-1-8Z" fill="#e9b1ff"/><path d="m7 10 3 1m4 0 3-1m-6 6h2" fill="none" stroke-width="2.5"/>',
    extraction: '<path d="M13 2 4 14h6l-1 8 11-13h-7l3-7z" fill="#ffe18a"/>',
    training: '<circle cx="12" cy="12" r="10" fill="#ff9c99"/><circle cx="12" cy="12" r="7" fill="#ffe5b1"/><circle cx="12" cy="12" r="3" fill="#f28a87"/>',
    apple: '<path d="M12 7c-5-4-11 0-9 7 1 5 5 9 9 6 4 3 8-1 9-6 2-7-4-11-9-7Z" fill="#fa8b9c"/><path d="M12 7c0-4 3-6 7-5-1 4-4 5-7 5Z" fill="#90dba0"/><path d="M7 11 6 13" stroke="#fff1eb"/>',
    bread: '<path d="M2 13c0-5 5-9 12-9 5 0 8 3 8 8s-5 8-12 8c-5 0-8-2-8-7Z" fill="#e49b65"/><path d="m8 8 2 3m3-5 2 3m3-1 2 2" fill="none" stroke="#ffe3aa" stroke-width="2"/>',
    soup: '<path d="M3 11h18c0 6-3 9-9 9s-9-3-9-9Z" fill="#93e8c6"/><ellipse cx="12" cy="11" rx="9" ry="3.5" fill="#ffd394"/><path d="M8 6q-2-2 0-4m5 4q-2-2 0-4" fill="none" stroke="#c7ede5"/>',
    roast: '<path d="M11 12 6 17a3 3 0 1 0-3 4 3 3 0 0 0 5-2l6-4z" fill="#ffe8b7"/><path d="M8 11c2-6 5-9 9-9s6 3 5 7c-1 4-5 8-9 8-3 0-6-3-5-6Z" fill="#fa9f77"/><path d="m14 7 3-2" stroke="#ffdfbf"/>',
    feast: '<rect x="2" y="5" width="20" height="15" rx="4" fill="#baa2f4"/><circle cx="8" cy="12" r="3" fill="#ffa3aa"/><path d="m15 9 3 1-1 3-3-1zm-1 6h5" fill="#b1ecc0"/>',
    supreme: '<path d="M4 12h16v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#ffbf88"/><path d="M4 12c0-4 16-4 16 0v3c-3 3-5-3-8 1-3 3-5-2-8 0z" fill="#ffc3df"/><path d="M12 9V6m-1-2 1-2 1 2" fill="none" stroke="#ffde8a"/>',
    stew: '<path d="M4 12h16v3c0 4-3 6-8 6s-8-2-8-6z" fill="#84caff"/><path d="M2 12h20M5 10c1-4 13-4 14 0m-7-6v3" fill="none" stroke="#b5e8ff" stroke-width="2"/><path d="M9 15h6" stroke="#ffe19a"/>',
    ambrosia: '<path d="M7 6h10c3 4 4 8 3 11-1 4-15 4-16 0-1-3 0-7 3-11z" fill="#ffd169"/><rect x="6" y="3" width="12" height="5" rx="2" fill="#fc9c6e"/><path d="m12 11 3 3-3 3-3-3z" fill="#fff0ae"/>',
    eclipse: '<path d="M8 5h8l-1 5c5 4 7 12-3 12S4 14 9 10Z" fill="#c88cec"/><rect x="8" y="2" width="8" height="5" rx="2" fill="#ffd1b0"/><path d="M8 16a4 4 0 0 0 7 3 4.4 4.4 0 0 1-3-7 4 4 0 0 0-4 4Z" fill="#ffb5cc" stroke-width="1"/>',
    coinRush: '<ellipse cx="8" cy="13" rx="6" ry="8" fill="#e59c45"/><ellipse cx="15" cy="11" rx="6" ry="8" fill="#ffe5a0"/><path d="m15 7 2.5 4-2.5 4-2.5-4Z" fill="#f5ad4c" stroke-width="1"/>',
    rotate: '<rect x="4" y="6" width="16" height="11" rx="2.5" fill="#80c7ff" transform="rotate(-20 12 12)"/><path d="M4 9a8 8 0 0 1 12-5l2 2m0-4v4h-4m6 9a8 8 0 0 1-12 5l-2-2m0 4v-4h4" fill="none" stroke="#fff2ca" stroke-width="1.7"/>',
    pause: '<rect x="5" y="4" width="5" height="16" rx="2" fill="#a9c6ff"/><rect x="14" y="4" width="5" height="16" rx="2" fill="#a9c6ff"/>'
  };

  function icon(name) {
    if (!enabled || !Object.hasOwn(icons, name)) return '';
    return '<svg class="mobile-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#293451" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
  }

  function setSellMode(value) {
    sellMode = enabled && value;
    if (!sellButton) return;
    sellButton.setAttribute('aria-pressed', String(sellMode));
    sellButton.querySelector('span').textContent = sellMode ? 'Toque na torre' : 'Vender';
  }

  function enterScreen(name) {
    if (!enabled) return;
    setSellMode(false);
    window.scrollTo(0, 0);
    if (name === 'home') document.getElementById('screen-home').scrollTop = 0;
  }

  function detailDialog(title, id) {
    const dialog = document.createElement('dialog');
    dialog.id = id;
    dialog.className = 'mobile-detail';
    dialog.setAttribute('aria-labelledby', id + 'Title');
    dialog.innerHTML = '<header><h2 id="' + id + 'Title">' + title + '</h2>' +
      '<form method="dialog"><button class="btn btn-ghost" autofocus>Fechar</button></form></header><div class="mobile-detail-body"></div>';
    return dialog;
  }

  function detailButton(label, dialog) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-ghost';
    button.textContent = label;
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', dialog.id);
    button.addEventListener('click', () => {
      dialog.showModal();
      dialog.querySelector('.mobile-detail-body').scrollTop = 0;
    });
    return button;
  }

  function moveRates(screen, selector, id) {
    const details = screen.querySelector(selector);
    const summary = details.querySelector('summary');
    const title = summary.textContent;
    summary.remove();
    const dialog = detailDialog(title, id);
    details.replaceWith(detailButton(title, dialog));
    dialog.querySelector('.mobile-detail-body').classList.add('rates');
    dialog.querySelector('.mobile-detail-body').append(...details.childNodes);
    screen.append(dialog);
  }

  function deckTile(tower, { inDeck, shiny, onClick }) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'mobile-tower-tile';
    tile.dataset.dragTower = tower.id;
    tile.toggleAttribute('data-equipped', inDeck);
    tile.style.setProperty('--tile-rarity', shiny ? '#fde047' : RARITIES[tower.rarity].color);
    tile.setAttribute('aria-haspopup', 'dialog');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 112;
    canvas.setAttribute('aria-hidden', 'true');
    TowerArt.drawMiniIcon(canvas.getContext('2d'), tower, canvas.width);
    const label = document.createElement('span');
    label.textContent = (shiny ? '★ ' : '') + tower.name;
    tile.append(canvas, label);
    tile.addEventListener('click', onClick);
    return tile;
  }

  function setupDeck() {
    const screen = document.getElementById('screen-deck');
    const panel = screen.querySelector('.collection-panel');
    const grid = document.getElementById('collectionGrid');
    const team = screen.querySelector('.deck-panel');
    const teamBar = document.createElement('div');
    teamBar.className = 'mobile-deck-bar';
    team.prepend(teamBar);
    teamBar.append(team.querySelector('h3'), document.getElementById('btnDeckPlay'));

    const toolbar = document.createElement('div');
    toolbar.className = 'mobile-deck-bar';
    panel.prepend(toolbar);
    toolbar.innerHTML = '<label>Ordenar <select id="mobileDeckSort"><option value="rarity">Raridade</option>' +
      '<option value="dps">Maior DPS</option></select></label>' +
      '<nav class="mobile-deck-pages" aria-label="Páginas da coleção">' +
      '<button type="button" class="btn btn-ghost" aria-label="Página anterior">‹</button>' +
      '<output aria-live="polite"></output>' +
      '<button type="button" class="btn btn-ghost" aria-label="Próxima página">›</button></nav>';
    toolbar.prepend(panel.querySelector('h3'));
    const sort = toolbar.querySelector('select');
    const pager = toolbar.querySelector('nav');
    const [previous, next] = pager.querySelectorAll('button');
    const pageNumber = pager.querySelector('output');
    let cards = [];
    let makeTile;
    let page = 0;
    let capacity = 0;

    function render() {
      const style = getComputedStyle(grid);
      if (!grid.clientHeight || !makeTile) return;
      const columns = style.gridTemplateColumns.split(' ').length;
      const gap = parseFloat(style.rowGap);
      const rows = Math.max(1, Math.floor((grid.clientHeight + gap) / (parseFloat(style.gridAutoRows) + gap)));
      const size = columns * rows;
      if (size !== capacity && capacity) page = Math.floor(page * capacity / size);
      capacity = size;
      const pageCount = Math.max(1, Math.ceil(cards.length / capacity));
      page = Math.min(page, pageCount - 1);
      pager.classList.toggle('hidden', pageCount < 2);
      previous.disabled = page === 0;
      next.disabled = page === pageCount - 1;
      pageNumber.textContent = (page + 1) + ' / ' + pageCount;
      if (cards.length) {
        grid.replaceChildren(...cards.slice(page * capacity, (page + 1) * capacity).map(makeTile));
      } else {
        const note = document.createElement('p');
        note.className = 'empty-note';
        note.textContent = 'Coleção vazia. Invoque uma torre para montar seu time.';
        grid.replaceChildren(note);
      }
    }
    previous.addEventListener('click', () => { page--; render(); });
    next.addEventListener('click', () => { page++; render(); });
    sort.addEventListener('change', () => { page = 0; App.renderDeck(); });
    new ResizeObserver(() => {
      if (!grid.clientHeight || !makeTile) return;
      render();
    }).observe(grid);
    deckCollection = {
      sort,
      update(towers, tile) {
        cards = towers;
        makeTile = tile;
        render();
      }
    };
  }

  function relicTile(relic, status, buildCard) {
    const tier = RARITIES[relic.rarity];
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'mobile-relic-tile';
    tile.style.setProperty('--tile-rarity', tier?.color || '#9ca3af');
    tile.setAttribute('aria-haspopup', 'dialog');
    tile.setAttribute('aria-controls', relicDetails.id);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 48;
    canvas.setAttribute('aria-hidden', 'true');
    RelicArt.drawRelicIcon(canvas.getContext('2d'), relic, canvas.width);
    const label = document.createElement('span');
    const name = document.createElement('strong');
    name.textContent = relic.name;
    const value = document.createElement('small');
    value.textContent = status;
    label.append(name, value);
    tile.append(canvas, label);
    tile.addEventListener('click', () => {
      const body = relicDetails.querySelector('.mobile-detail-body');
      body.replaceChildren(buildCard(() => {
        relicDetails.close();
        if (relicInventory.open) relicInventory.close();
      }));
      relicDetails.showModal();
      body.scrollTop = 0;
    });
    return tile;
  }

  function renderWorldTabs(list, worlds) {
    if (!enabled) return;
    const position = list.scrollLeft;
    worldTabs.style.setProperty('--campaign-worlds', worlds.length);
    worldTabs.replaceChildren();
    const buttons = worlds.map((world, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = world.short;
      button.setAttribute('aria-label', 'Mundo ' + (index + 1) + ' · ' + world.short);
      button.style.setProperty('--world-color', world.accent);
      button.addEventListener('click', () => {
        const card = list.children[index];
        const left = positionOf(card);
        list.scrollTo({ left, behavior: graphics.animations ? 'smooth' : 'instant' });
      });
      return button;
    });
    worldTabs.append(...buttons);

    function positionOf(card) {
      return card.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft;
    }
    function update() {
      const width = list.clientWidth;
      buttons.forEach((button, index) => {
        const card = list.children[index];
        const center = positionOf(card) + card.offsetWidth / 2;
        const visible = center >= list.scrollLeft && center <= list.scrollLeft + width;
        button.setAttribute('aria-pressed', String(visible));
      });
    }
    list.onscroll = update;
    list.scrollLeft = position;
    update();
  }

  if (enabled) {
    root.dataset.mobile = '';
    try {
      const saved = JSON.parse(localStorage.getItem(preferenceKey));
      for (const key of Object.keys(graphics)) {
        if (typeof saved?.[key] === 'boolean') graphics[key] = saved[key];
      }
    } catch { /* WebView storage can be unavailable. */ }

    function updateGraphics() {
      root.toggleAttribute('data-no-vfx', !graphics.vfx);
      root.toggleAttribute('data-no-animations', !graphics.animations);
    }
    updateGraphics();

    const settings = document.createElement('section');
    settings.className = 'settings-panel mobile-graphics';
    settings.setAttribute('aria-labelledby', 'mobileGraphicsTitle');
    settings.innerHTML = '<h3 id="mobileGraphicsTitle">Desempenho</h3>' +
      '<label><span><strong>Efeitos visuais (VFX)</strong><small>Partículas, brilhos e efeitos de ataque</small></span><input type="checkbox" role="switch" data-graphics="vfx"></label>' +
      '<label><span><strong>Animações dos personagens</strong><small>Movimentos dos bonecos e prévias das torres</small></span><input type="checkbox" role="switch" data-graphics="animations"></label>';
    document.querySelector('#screen-settings .settings-panel').after(settings);
    for (const input of settings.querySelectorAll('input')) {
      const key = input.dataset.graphics;
      input.checked = graphics[key];
      input.addEventListener('change', () => {
        graphics[key] = input.checked;
        updateGraphics();
        try { localStorage.setItem(preferenceKey, JSON.stringify(graphics)); } catch { /* Use the setting for this session. */ }
      });
    }

    worldTabs = document.createElement('nav');
    worldTabs.className = 'mobile-world-tabs';
    worldTabs.setAttribute('aria-label', 'Mundos da campanha');
    document.getElementById('worldsList').before(worldTabs);

    const shop = document.getElementById('screen-shop');
    shop.querySelector('.resources').before(shop.querySelector('.shop-tabs'));
    relicInventory = detailDialog('Inventário de relíquias', 'mobileRelicInventory');
    const relics = document.getElementById('relicInventory').closest('.collection-panel');
    relicInventory.querySelector('.mobile-detail-body').append(relics);
    document.querySelector('#shopRelicsPanel .shop-bar').append(detailButton('Inventário', relicInventory));
    relicDetails = detailDialog('Detalhes da relíquia', 'mobileRelicDetails');
    shop.append(relicInventory, relicDetails);

    const home = document.getElementById('screen-home');
    home.querySelector('.home-topbar').prepend(home.querySelector('.home-title'));
    home.querySelector('.home-intro').remove();
    home.querySelector('.home-stage').remove();
    setupDeck();

    const summon = document.getElementById('screen-summon');
    const wheel = document.getElementById('wheel');
    const wheelArt = document.createElement('div');
    wheelArt.className = 'mobile-wheel-art';
    wheel.replaceWith(wheelArt);
    wheelArt.append(wheel);
    moveRates(summon, '.rates', 'mobileSummonRates');
    const summonHistory = detailDialog('Última invocação', 'mobileSummonHistory');
    summonHistory.querySelector('.mobile-detail-body').append(document.getElementById('summonResults'));
    const summonHistoryButton = detailButton('Última invocação', summonHistory);
    summonHistoryButton.id = 'btnMobileSummonHistory';
    const summonLinks = document.createElement('div');
    summonLinks.className = 'mobile-summon-links';
    const ratesButton = summon.querySelector('[aria-controls="mobileSummonRates"]');
    ratesButton.replaceWith(summonLinks);
    summonLinks.append(ratesButton, summonHistoryButton);
    summon.append(summonHistory);
    moveRates(document.getElementById('screen-crystals'), '.crystal-rates', 'mobileCrystalRates');

    const results = document.getElementById('screen-results');
    const hero = results.querySelector('.results-hero');
    const summary = document.createElement('div');
    summary.className = 'mobile-results-summary';
    hero.replaceWith(summary);
    summary.append(hero, document.getElementById('resRewards'), document.getElementById('resDrop'));
    const report = detailDialog('Relatório da partida', 'mobileMatchReport');
    const damage = document.getElementById('resTowerDamage');
    const damageSummary = damage.closest('.results-panel');
    const leader = document.createElement('div');
    leader.id = 'mobileDamageLeader';
    damageSummary.append(leader, detailButton('Ver relatório', report));
    report.querySelector('.mobile-detail-body').append(damage, results.querySelector('.results-card-xp'));
    results.append(report);

    const conquestPanel = document.querySelector('#conquestModal .conquest-panel');
    conquestPanel.prepend(document.getElementById('cqActions'));

    sellButton = document.createElement('button');
    sellButton.id = 'mobileSell';
    sellButton.type = 'button';
    sellButton.className = 'btn btn-ghost';
    sellButton.innerHTML = icon('coin') + '<span>Vender</span>';
    sellButton.addEventListener('click', () => setSellMode(!sellMode));
    document.getElementById('autoControls').after(sellButton);
    setSellMode(false);

    const badges = {
      '#btnPlay': 'play', '#btnModes': 'modes', '#btnDeck': 'deck', '#btnOpenSummon': 'summon',
      '#btnCrystals': 'crystal', '#btnShop': 'shop', '#btnExchange': 'exchange', '#btnTowerIndex': 'index',
      '#btnVersions': 'versions', '#btnSettings': 'settings', '#btnLevelRewards': 'gift', '#btnDailyContracts': 'contracts',
      '.home-meta .pill:nth-child(1)': 'gem', '.home-meta .pill:nth-child(2)': 'gold', '.home-meta .pill:nth-child(3)': 'coin'
    };
    for (const [selector, name] of Object.entries(badges)) {
      const node = document.querySelector(selector);
      const oldIcon = node.querySelector('svg');
      if (oldIcon) oldIcon.outerHTML = icon(name);
      else node.insertAdjacentHTML('afterbegin', icon(name));
    }
    for (const chip of document.querySelectorAll('.home-meta .pill, #screen-shop .resources .pill, #btnSettings')) {
      const text = Array.from(chip.childNodes).find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      if (!text) continue;
      const name = document.createElement('span');
      name.className = 'mobile-compact-label';
      name.textContent = text.textContent.trim();
      text.replaceWith(name);
      if (chip.closest('#screen-shop')) {
        const resource = { Gemas: 'gem', Moedas: 'coin', Ouro: 'gold' }[name.textContent];
        chip.insertAdjacentHTML('afterbegin', icon(resource));
      }
    }
    shop.querySelector('.topbar .back').textContent = 'Voltar';
    document.querySelector('.hdp-label').insertAdjacentHTML('beforebegin', icon('deck'));
    const pause = document.getElementById('btnLeave');
    pause.innerHTML = icon('pause');
    pause.setAttribute('aria-label', 'Pausar partida');
    document.querySelector('#pauseModal .modal-sub').textContent =
      'Arraste uma carta para o mapa ou toque na carta e na casa. Para vender, toque em Vender e depois na torre.';

    const rotate = document.createElement('dialog');
    rotate.className = 'mobile-rotate';
    rotate.setAttribute('aria-labelledby', 'rotateTitle');
    rotate.innerHTML = icon('rotate') + '<h2 id="rotateTitle">Gire o celular</h2><p>Jogue com a tela deitada.</p>';
    document.body.append(rotate);
    rotate.addEventListener('cancel', event => event.preventDefault());
    rotate.addEventListener('close', () => {
      if (blocked && !rotate.open) rotate.showModal();
    });
    document.addEventListener('keydown', event => {
      if (!blocked || event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
    }, true);
    function updateOrientation() {
      blocked = portrait.matches;
      root.toggleAttribute('data-portrait', blocked);
      if (blocked) {
        TowerDrag.cancel();
        if (!rotate.open) rotate.showModal();
      } else if (rotate.open) rotate.close();
      if (!blocked && worldTabs.childElementCount) document.getElementById('worldsList').onscroll?.();
    }
    portrait.addEventListener('change', updateOrientation);
    window.addEventListener('resize', () => {
      const list = document.getElementById('worldsList');
      if (list.clientWidth) list.onscroll?.();
    });
    document.addEventListener('contextmenu', event => {
      if (!event.target.closest('input, textarea, [contenteditable]')) event.preventDefault();
    });
    updateOrientation();
  }

  return {
    enabled, enterScreen, icon, renderWorldTabs, setSellMode, deckTile, relicTile,
    formatStat: value => integerStats.format(value),
    get deckCollection() { return deckCollection; },
    get sellMode() { return sellMode; },
    get blocked() { return blocked || (enabled && document.hidden); },
    get vfx() { return graphics.vfx; },
    get animations() { return graphics.animations; }
  };
})();
