'use strict';

const TowerDrag = (() => {
  const threshold = 6;
  const edge = 44;
  let drag = null;
  let suppressClick = false;

  function makeGhost(tower) {
    const ghost = document.createElement('div');
    ghost.className = 'tower-drag-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.borderColor = RARITIES[tower.rarity].color;
    const icon = document.createElement('canvas');
    icon.width = icon.height = 38;
    const name = document.createElement('span');
    name.textContent = tower.name;
    TowerArt.drawMiniIcon(icon.getContext('2d'), tower, 38);
    ghost.append(icon, name);
    document.body.appendChild(ghost);
    return ghost;
  }

  function locate(x, y) {
    return drag.handlers.locate(drag.tower, document.elementFromPoint(x, y), x, y);
  }

  function follow() {
    const { x, y, ghost } = drag;
    const left = Math.max(4, Math.min(x + 14, window.innerWidth - ghost.offsetWidth - 4));
    const top = Math.max(4, Math.min(y + 14, window.innerHeight - ghost.offsetHeight - 4));
    ghost.style.transform = `translate(${left}px, ${top}px)`;
    locate(x, y);
  }

  function scrollAtEdge() {
    if (!drag?.ghost) return;
    const { y } = drag;
    const top = Math.max(0, edge - y);
    const bottom = Math.max(0, y - (window.innerHeight - edge));
    if (top || bottom) {
      const before = window.scrollY;
      window.scrollBy(0, (bottom - top) * 0.32);
      if (window.scrollY !== before) locate(drag.x, y);
    }
    drag.scrollFrame = requestAnimationFrame(scrollAtEdge);
  }

  function finish(event) {
    if (!drag) return;
    const { tower, source, pointerId, handlers, ghost, scrollFrame } = drag;
    const target = event && ghost ? locate(event.clientX, event.clientY) : null;
    drag = null;
    if (!ghost) return;

    suppressClick = true;
    if (source.hasPointerCapture(pointerId)) source.releasePointerCapture(pointerId);
    cancelAnimationFrame(scrollFrame);
    ghost.remove();
    source.classList.remove('tower-drag-source');
    document.body.classList.remove('tower-dragging');
    handlers.clear();
    if (target != null) handlers.drop(tower, target);
  }

  function bind(container, handlers) {
    container.addEventListener('pointerdown', event => {
      const source = event.target.closest('[data-drag-tower]');
      if (drag || !source || !event.isPrimary || event.button !== 0 || !handlers.canDrag()) return;
      const tower = TOWER_BY_ID[source.dataset.dragTower];
      if (!tower) return;
      const { pointerId, clientX: x, clientY: y } = event;
      drag = { source, tower, pointerId, handlers, startX: x, startY: y, x, y };
    });
    container.addEventListener('dragstart', event => event.preventDefault());
  }

  window.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.pointerId) return;
    if (!drag.source.isConnected || !drag.handlers.canDrag()) {
      finish();
      return;
    }
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (!drag.ghost) {
      if (Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < threshold) return;
      drag.source.setPointerCapture(drag.pointerId);
      drag.source.classList.add('tower-drag-source');
      document.body.classList.add('tower-dragging');
      drag.ghost = makeGhost(drag.tower);
      drag.scrollFrame = requestAnimationFrame(scrollAtEdge);
    }
    follow();
  });

  window.addEventListener('pointerup', event => {
    if (event.pointerId === drag?.pointerId) finish(drag.handlers.canDrag() ? event : null);
  });
  window.addEventListener('pointercancel', event => {
    if (event.pointerId === drag?.pointerId) finish();
  });
  window.addEventListener('lostpointercapture', event => {
    // Touch can give implicit capture to a child before the card takes it.
    if (event.pointerId === drag?.pointerId && event.target === drag.source) finish();
  });
  window.addEventListener('blur', () => finish());
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !drag?.ghost) return;
    event.preventDefault();
    event.stopPropagation();
    finish();
  }, true);
  window.addEventListener('pointerdown', () => { suppressClick = false; }, true);
  window.addEventListener('click', event => {
    if (!suppressClick || !event.detail) return;
    suppressClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  return { bind, cancel: () => finish() };
})();
