'use strict';

// Compatibility for owned cards created before the workshop was retired.
const ForgedTowers = (() => {
  const powers = [
    { name: 'Fraca', min: 0.78, max: 0.78, rate: 1 },
    { name: 'Normal', min: 1, max: 1, rate: 1 },
    { name: 'Forte', min: 1.20, max: 1.20, rate: 1 },
    { name: 'Excepcional', min: 1.40, max: 1.40, rate: 1 },
    { name: 'Instável', min: 0.62, max: 1.58, rate: 1 }
  ];

  const titles = ['Monólito', 'Ferrópode', 'Órbita', 'Carapaça', 'Bastião', 'Sentinela', 'Organismo', 'Pórtico'];
  const origins = ['do Abismo', 'do Luar', 'da Geoda', 'das Catacumbas'];
  const cores = [
    { title: 'Solar', color: '#ff8b55', effect: 'Queima por 3 de dano/s durante 1,5 s.', burn: 3, burnDur: 1.5 },
    { title: 'Gravitacional', color: '#c4a1ff', effect: 'Aumenta o dano direto em 16%.', power: 1.16 },
    { title: 'Glacial', color: '#8fe9ff', effect: 'Diminui a velocidade em 22% por 1,1 s.', slow: 0.78, slowDur: 1.1 },
    { title: 'Micelial', color: '#b8ed75', effect: 'Envenena por 2 de dano/s durante 2 s.', poison: 2, poisonDur: 2 },
    { title: 'Fulminante', color: '#ffda6a', effect: 'O choque reduz a velocidade em 16% por 0,65 s.', slow: 0.84, slowDur: 0.65 },
    { title: 'Corrosivo', color: '#77f3c0', effect: 'Ignora 55% da armadura do alvo.', armorPierce: 0.55 },
    { title: 'Eclipsado', color: '#f3a0cf', effect: 'Causa 20% mais dano a inimigos com até 30% da vida.', execute: 1.20 },
    { title: 'Regicida', color: '#ffe3aa', effect: 'Causa 15% mais dano contra chefes.', boss: 1.15 }
  ];
  const weapons = [
    { label: 'Estilhaço', damage: 22, rate: 1.7, windup: 0.19, range: 124, muzzle: 20, speed: 450, cost: 105 },
    { label: 'Prisma', damage: 19, rate: 2.1, windup: 0.16, range: 137, muzzle: 20, speed: 580, cost: 115 },
    { label: 'Garras', damage: 18, rate: 2.0, windup: 0.14, range: 109, muzzle: 19, speed: 465, cost: 100 },
    { label: 'Fole', damage: 29, rate: 1.25, windup: 0.28, range: 112, muzzle: 20, speed: 360, cost: 105 },
    { label: 'Canhão', damage: 45, rate: 0.89, windup: 0.44, range: 142, muzzle: 23, speed: 370, cost: 130 },
    { label: 'Lança', damage: 34, rate: 1.16, windup: 0.35, range: 151, muzzle: 25, speed: 590, cost: 130 },
    { label: 'Esporos', damage: 15, rate: 2.52, windup: 0.12, range: 100, muzzle: 18, speed: 345, cost: 100 },
    { label: 'Bobinas', damage: 11, rate: 3.35, windup: 0.10, range: 119, muzzle: 22, speed: 615, cost: 110 }
  ];
  const patterns = [
    { tag: 'Único', factor: 1, rate: 1 },
    { tag: 'Feixe', factor: 0.93, rate: 1 },
    { tag: 'Cone', factor: 0.63, rate: 1, max: 3, halfAngle: Math.PI / 5 },
    { tag: 'Ricochete', factor: 0.77, rate: 1, falls: [1, 0.68, 0.42], radius: 66 },
    { tag: 'Perfuração', factor: 0.92, rate: 1, falls: [1, 0.70] },
    { tag: 'Trinca', factor: 0.34, rate: 0.86, shots: 3, interval: 0.11 },
    { tag: 'Morteiro', factor: 0.85, rate: 0.78, radius: 38, minDelay: 0.42, maxDelay: 0.87 },
    { tag: 'Campo', factor: 0.26, rate: 0.60, radius: 33, pulse: 0.4, duration: 1.6 }
  ];
  const colors = ['#ff9475', '#c2a4ff', '#8ce9ff', '#aaf477'];
  const bodies = ['Monólito', 'Bastião', 'Órbita', 'Carapaça'];
  const regions = ['do Abismo', 'do Luar', 'da Geoda', 'das Catacumbas'];
  const elements = ['Solar', 'Gravitacional', 'Glacial', 'Micelial'];
  const effects = [{ burn: 3, burnDur: 1.5 }, {}, { slow: 0.78, slowDur: 1.1 }, { poison: 2, poisonDur: 2 }];
  const damage = [23, 21, 13, 18];
  const tempo = [[1, 128, 1.55, 0.22], [0.82, 124, 1.9, 0.16], [0.89, 106, 2.0, 0.18], [1.27, 153, 1.15, 0.30]];
  const v1PatternNames = ['Disparo único', 'Feixe', 'Rajada em cone', 'Ricochete'];
  const v1EffectNames = ['Queimadura', 'Dano direto reforçado', 'Lentidão', 'Veneno'];
  const v1Temperaments = ['Estável', 'Pulsante', 'Voraz', 'Paciente'];
  const hitDuration = 0.43;
  const coneAngle = Math.PI / 5;
  const bounceRange = 66;

  function defineV1(id) {
    const traits = Array.from(id.slice(9), Number);
    const [body, origin, core, weapon, pattern, movement, entrance, signature, temperament] = traits;
    const [power, range, rate, windup] = tempo[temperament];
    return {
      id, name: `${bodies[body]} ${elements[core]} ${regions[origin]}`,
      rarity: 'raro', color: colors[core], cost: [100, 110, 120, 125][pattern],
      range, rate, damage: Math.round(damage[pattern] * power * (core === 1 ? 1.16 : 1)), projSpeed: weapon === 1 ? 610 : 490,
      splash: 0, ...effects[core],
      desc: `${v1PatternNames[pattern]} · ${v1EffectNames[core]} · ${v1Temperaments[temperament]}.`,
      workshop: { body, origin, core, weapon, pattern, movement, entrance, signature, temperament, windup, traits }
    };
  }

  function defineV2(traits) {
    const [body, origin, core, weapon, pattern, movement, entrance, signature, temperament, potency] = traits;
    const material = cores[core];
    const arm = weapons[weapon];
    const behavior = patterns[pattern];
    const power = powers[potency];
    return {
      id: 'forja-v2-' + traits.join(''), name: `${titles[body]} ${material.title} ${origins[origin]}`,
      rarity: 'raro', color: material.color, cost: arm.cost + [0, 5, 10, 10, 10, 10, 15, 15][pattern],
      range: arm.range, rate: Math.round(arm.rate * behavior.rate * power.rate * 100) / 100,
      damage: arm.damage * behavior.factor * (material.power || 1), projSpeed: arm.speed, splash: 0,
      burn: material.burn, burnDur: material.burnDur, slow: material.slow, slowDur: material.slowDur,
      poison: material.poison, poisonDur: material.poisonDur,
      desc: `${arm.label} · ${behavior.tag} · ${power.name}. ${material.effect}`,
      workshop: { version: 2, body, origin, core, weapon, pattern, movement, entrance, signature, temperament, potency,
        arm, behavior, material, power, windup: arm.windup, traits }
    };
  }

  const retiredPrice = 500;
  const v1Id = id => typeof id === 'string' && /^forja-v1-[0-3]{9}$/.test(id);
  const v2Counts = [titles.length, origins.length, cores.length, weapons.length, patterns.length, 4, 4, 4, 4, powers.length];

  function validV2Traits(traits) {
    return Array.isArray(traits) && traits.length <= v2Counts.length
      && Array.from(traits).every((value, index) => Number.isInteger(value) && value >= 0 && value < v2Counts[index]);
  }

  function parseV2(id) {
    if (typeof id !== 'string' || !/^forja-v2-\d{10}$/.test(id)) return null;
    const traits = Array.from(id.slice(9), Number);
    return validV2Traits(traits) ? traits : null;
  }

  function restore(owned, oldWorkshop) {
    // Ownership is persisted with the card ID, which encodes all its original traits.
    for (const id of Array.isArray(owned) ? owned : []) {
      if (v1Id(id)) {
        TOWER_BY_ID[id] = defineV1(id);
      } else {
        const traits = parseV2(id);
        if (traits) TOWER_BY_ID[id] = defineV2(traits);
      }
    }

    const pending = oldWorkshop?.pending;
    const oldReservation = pending === true && Array.isArray(oldWorkshop.ids) && v1Id(oldWorkshop.ids.at(-1));
    const wasPaid = oldReservation || v1Id(pending?.legacyId) || validV2Traits(pending?.traits);
    // App.load saves the adjusted balance without the retired pending field.
    return wasPaid ? retiredPrice : 0;
  }

  const isLive = enemy => enemy && !enemy.dead && !enemy.leaked;
  const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

  function hits(def, source, target, enemies) {
    const { pattern } = def.workshop;
    const result = [];
    if (pattern === 2) {
      const angle = Math.atan2(target.y - source.y, target.x - source.x);
      const candidates = enemies.filter(enemy => {
        if (!isLive(enemy) || distance(source, enemy) > source.range + (enemy.radius || 0)) return false;
        const delta = Math.atan2(enemy.y - source.y, enemy.x - source.x) - angle;
        return Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta))) <= coneAngle;
      }).sort((a, b) => distance(source, a) - distance(source, b));
      if (candidates.includes(target)) result.push({ target, multiplier: 1 });
      for (const enemy of candidates.filter(enemy => enemy !== target).slice(0, 3 - result.length)) {
        result.push({ target: enemy, multiplier: 1 });
      }
    } else if (isLive(target)) {
      result.push({ target, multiplier: 1 });
      if (pattern === 3) {
        for (const multiplier of [0.68, 0.42]) {
          const from = result.at(-1).target;
          const next = enemies.filter(enemy => isLive(enemy) && !result.some(hit => hit.target === enemy))
            .sort((a, b) => distance(from, a) - distance(from, b))[0];
          if (!next || distance(from, next) > bounceRange) break;
          result.push({ target: next, multiplier });
        }
      }
    }
    return result;
  }

  function point({ x, y }) { return { x, y }; }

  function burst(def, source, target, result, projectile = false) {
    const from = point(source);
    const to = point(target);
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    const impacts = result.map(hit => point(hit.target));
    const rays = def.workshop.pattern === 1 || def.workshop.pattern === 3 ? [[from, to]] : [];
    if (def.workshop.pattern === 3) {
      for (let i = 1; i < impacts.length; i++) rays.push([impacts[i - 1], impacts[i]]);
    }
    return { kind: 'workshop', def, from, angle, range: source.range, projectile, rays, impacts, life: hitDuration, max: hitDuration };
  }

  return { restore, weapons, hits, burst, coneAngle };
})();
