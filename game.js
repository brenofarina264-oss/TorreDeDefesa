'use strict';

const TILE = 40;
const COLS = 24;
const ROWS = 15;
const W = COLS * TILE;
const H = ROWS * TILE;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let GRID_PATH = [
  [-1, 1], [3, 1], [3, 4], [9, 4], [9, 1], [14, 1], [14, 8],
  [5, 8], [5, 11], [18, 11], [18, 5], [21, 5], [21, 13], [24, 13]
];

let PATH = GRID_PATH.map(([c, r]) => ({ x: c * TILE + TILE / 2, y: r * TILE + TILE / 2 }));

const key = (c, r) => c + ',' + r;

function buildBlocked(gridPath) {
  const set = new Set();
  for (let i = 0; i < gridPath.length - 1; i++) {
    const [c1, r1] = gridPath[i];
    const [c2, r2] = gridPath[i + 1];
    const dc = Math.sign(c2 - c1);
    const dr = Math.sign(r2 - r1);
    let c = c1;
    let r = r1;
    set.add(key(c, r));
    while (c !== c2 || r !== r2) {
      c += dc;
      r += dr;
      if (c >= 0 && c < COLS && r >= 0 && r < ROWS) set.add(key(c, r));
    }
  }
  return set;
}

let BLOCKED = buildBlocked(GRID_PATH);
let pinnedEnemyId = null;

function setMapPath(gridPath) {
  if (!Array.isArray(gridPath) || gridPath.length < 2) return;
  GRID_PATH = gridPath;
  PATH = GRID_PATH.map(([c, r]) => ({ x: c * TILE + TILE / 2, y: r * TILE + TILE / 2 }));
  BLOCKED = buildBlocked(GRID_PATH);
}

const ENEMY_DEFS = {
  grunt:    { hp: 40,   speed: 55, reward: 5,   radius: 11, color: '#ef4444', lives: 1 },
  runner:   { hp: 29,   speed: 92, reward: 6,   radius: 9,  color: '#facc15', lives: 1 },
  tank:     { hp: 146,  speed: 39, reward: 15,  radius: 15, color: '#a855f7', lives: 1 },
  armored:  { hp: 114,  speed: 47, reward: 14,  radius: 14, color: '#94a3b8', lives: 1, armor: 0.30 },
  regen:    { hp: 102,  speed: 52, reward: 13,  radius: 13, color: '#34d399', lives: 1, regen: 0.024 },
  healer:   { hp: 82,   speed: 54, reward: 15,  radius: 12, color: '#22d3ee', lives: 1, heal: 7, healRange: 96, healCd: 2.3 },
  splitter: { hp: 123,  speed: 53, reward: 12,  radius: 14, color: '#f472b6', lives: 1, split: { type: 'grunt', count: 2 } },
  boss:     { hp: 940,  speed: 32, reward: 160, radius: 38, color: '#ef4444', lives: 9, boss: true, armor: 0.23 },
  guardian: { hp: 1450, speed: 33, reward: 210, radius: 38, color: '#ffcb76', lives: 9, boss: true, armor: 0.25 },
  olympian: { hp: 2650, speed: 30, reward: 360, radius: 47, color: '#ffe79b', lives: 24, boss: true, armor: 0.31 },
  raidboss: { reward: 0, radius: 48, color: '#c026d3', lives: 50, boss: true, raid: true },
  planet:   { hp: 330,  speed: 33, reward: 26,  radius: 22, color: '#8b5cf6', lives: 3, armor: 0.22 },
  dummy:    { hp: 999999, speed: 0, reward: 0,   radius: 16, color: '#7dd3fc', lives: 0, dummy: true }
};

const MODE_TITLES = { campaign: 'Campanha', endless: 'Infinito', raid: 'Raid', extraction: 'Extração da Grécia', coinRush: 'Rush das Moedas', training: 'Treinamento' };

const game = {
  mode: 'campaign',
  difficulty: 'normal',
  config: null,
  world: 0,
  phase: 0,
  extraction: { startHp: 1, growthPct: 0 },
  diffHpMult: 1,
  diffSpeedMult: 1,
  rewardMult: 1,
  evoMult: 1,
  lives: 20,
  maxLives: 20,
  gold: 205,
  score: 0,
  wave: 0,
  waveProgress: new Map(),
  wavesCleared: 0,
  maxWave: WAVES_PER_PHASE,
  state: 'menu',
  selected: null,
  mouse: { x: -100, y: -100, c: -1, r: -1 },
  spawnQueue: [],
  spawnTimer: 0,
  spawnInterval: 0.7,
  raidTimer: 0,
  raidWorld: 'terra',
  endlessDifficulty: ENDLESS_DIFFICULTIES[0],
  damageByCard: {},
  damageReports: [],
  levelStart: {},
  builtTowers: new Set(),
  matchXp: 0,
  evoResult: null,
  rewards: { gems: 0, coins: 0, gold: 0, crystals: 0, food: {} },
  evoApplied: false,
  continuing: false,
  phaseCleared: false,
  paused: false,
  fusions: 0,
  speed: 1,
  autoStart: false,
  autoSkip: false,
  autoStartTimer: 1.2
};

const Game = { active: false };
window.Game = Game;

const towers = [];
const enemies = [];
const projectiles = [];
const particles = [];
const effects = [];
let animTime = 0;
let towerAt = new Map();
let towerDropPreview = null;

let deckDefs = [];
const towerButtons = [];
let overlayPrimary = null;
let overlayMenu = null;

const startBtn = document.getElementById('startBtn');
const skipBtn = document.getElementById('skipBtn');
const overlay = document.getElementById('overlay');
const gameScreen = document.getElementById('screen-game');
const baseHealthTrack = document.getElementById('baseHealthTrack');
const speedBtns = Array.from(document.querySelectorAll('.speed-btn'));
const autoStartBtn = document.getElementById('autoStartBtn');
const autoSkipBtn = document.getElementById('autoSkipBtn');
let last = performance.now();
let lastRender = 0;

function setGameSpeed(mult) {
  game.speed = mult;
  for (const btn of speedBtns) {
    const active = Number(btn.dataset.speed) === mult;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  }
}

function syncAutoButtons() {
  autoStartBtn.classList.toggle('active', game.autoStart);
  autoStartBtn.setAttribute('aria-pressed', String(game.autoStart));
  autoSkipBtn.disabled = game.mode === 'coinRush';
  const autoSkip = game.autoSkip && !autoSkipBtn.disabled;
  autoSkipBtn.classList.toggle('active', autoSkip);
  autoSkipBtn.setAttribute('aria-pressed', String(autoSkip));
}

function toggleAutoStart() {
  game.autoStart = !game.autoStart;
  if (game.autoStart && game.state === 'idle') game.autoStartTimer = Math.min(game.autoStartTimer, 0.6);
  syncAutoButtons();
}

function toggleAutoSkip() {
  game.autoSkip = !game.autoSkip;
  syncAutoButtons();
}

/* ------------------------------ Entidades ------------------------------ */

let enemyId = 0;

class Enemy {
  constructor(type, hpScale, spawnWave = game.wave) {
    const t = ENEMY_DEFS[type] || ENEMY_DEFS.grunt;
    this.id = ++enemyId;
    this.type = type;
    this.boss = !!t.boss;
    this.raid = !!t.raid;
    const raidBoss = this.raid ? RAID_WORLDS[game.raidWorld] : null;
    const campaignBoss = type === 'boss' && game.mode === 'campaign' && !game.continuing;
    const rushBoss = type === 'boss' && game.mode === 'coinRush';
    const finalBoss = campaignBoss && game.phase === PHASES_PER_WORLD - 1 && spawnWave === WAVES_PER_PHASE;
    const scale = finalBoss ? WORLDS[game.world].bossScale || 1 : 1;
    this.maxHp = rushBoss ? coinRushBossHp(spawnWave) : raidBoss?.bossHp ?? Math.round(t.hp * hpScale * scale);
    this.hp = this.maxHp;
    const worldPace = game.mode === 'campaign' ? 1 + game.world * 0.035 + game.phase * 0.007 : 1;
    this.baseSpeed = (raidBoss?.bossSpeed ?? t.speed) * game.diffSpeedMult * worldPace;
    this.reward = t.reward;
    this.radius = t.radius;
    const vis = (!t.boss && !t.dummy && window.WorldArt) ? WorldArt.getEnemyVisual(type, game) : null;
    this.appearanceWorld = rushBoss ? (spawnWave - 1) % WORLDS.length : game.world;
    this.color = type === 'boss' ? (WORLDS[this.appearanceWorld]?.bossColor || '#ef4444')
      : (type === 'raidboss' && RAID_WORLDS[game.raidWorld] ? RAID_WORLDS[game.raidWorld].color : (vis ? vis.color : t.color));
    const midBossLives = campaignBoss && !finalBoss ? WORLDS[game.world].midBossLives : undefined;
    this.mustDefeat = finalBoss && Boolean(WORLDS[game.world].mustDefeatBoss);
    this.lives = this.mustDefeat ? game.maxLives : (midBossLives ?? (campaignBoss ? 12 : t.lives));
    this.armor = raidBoss?.bossArmor ?? t.armor ?? 0;
    this.regenRate = t.regen || 0;
    this.healAmount = t.heal ? t.heal * hpScale : 0;
    this.healRange = t.healRange || 0;
    this.healCd = t.healCd || 0;
    this.healTimer = 0;
    this.split = t.split || null;
    this.spawnWave = spawnWave;
    this.x = PATH[0].x;
    this.y = PATH[0].y;
    this.wp = 0;
    this.distTraveled = 0;
    this.slowFactor = 1;
    this.slowTimer = 0;
    this.magicSlowFactor = 1;
    this.magicSlowTimer = 0;
    this.burn = 0;
    this.burnTimer = 0;
    this.poison = 0;
    this.poisonTimer = 0;
    this.hitFlash = 0;
    this.dummy = !!t.dummy;
    this.dead = false;
    this.leaked = false;
    window.GameAudio?.monster('spawn', this.type);
  }

  applySlow(factor, dur, magic = false) {
    const minimum = this.boss ? 0.74 : 0.42;
    const applied = Math.max(minimum, factor);
    const factorKey = magic ? 'magicSlowFactor' : 'slowFactor';
    const timerKey = magic ? 'magicSlowTimer' : 'slowTimer';
    if (this[timerKey] > 0 && applied > this[factorKey]) return;
    this[timerKey] = applied === this[factorKey] ? Math.max(this[timerKey], dur) : dur;
    this[factorKey] = applied;
  }

  applyDamageOverTime(kind, dps, duration, source) {
    const timer = kind + 'Timer';
    if (this[timer] > 0 && dps < this[kind]) return;
    this[timer] = this[timer] > 0 && dps === this[kind] ? Math.max(this[timer], duration) : duration;
    this[kind] = dps;
    this[kind + 'Source'] = source;
  }

  tickDamageOverTime(kind, dt) {
    const timer = kind + 'Timer';
    const activeTime = Math.min(dt, this[timer]);
    if (this.dead || activeTime <= 0) return;
    const damage = Math.min(this.hp, this[kind] * activeTime);
    this[timer] -= activeTime;
    this.hp -= damage;
    this.dead = this.hp <= 0;
    const source = this[kind + 'Source'];
    if (source) recordDamage(source.card, source.tower, damage);
  }

  damage(amount, armorPierce = 0) {
    const real = amount * (1 - this.armor * (1 - armorPierce));
    this.hp -= real;
    this.hitFlash = 0.08;
    if (this.hp <= 0 && !this.dead) this.dead = true;
  }

  update(dt) {
    if (this.slowTimer > 0) {
      this.slowTimer -= dt;
      if (this.slowTimer <= 0) this.slowFactor = 1;
    }
    if (this.magicSlowTimer > 0) {
      this.magicSlowTimer -= dt;
      if (this.magicSlowTimer <= 0) this.magicSlowFactor = 1;
    }
    this.tickDamageOverTime('burn', dt);
    this.tickDamageOverTime('poison', dt);
    if (this.hitFlash > 0) this.hitFlash -= dt;
    if (this.dummy) return;
    if (this.dead) return;

    if (this.regenRate > 0 && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + this.maxHp * this.regenRate * dt);
    }
    if (this.healAmount > 0) {
      this.healTimer -= dt;
      if (this.healTimer <= 0) {
        this.healTimer = this.healCd;
        let healed = false;
        for (const o of enemies) {
          if (o === this || o.dead || o.leaked || o.hp >= o.maxHp) continue;
          if (Math.hypot(o.x - this.x, o.y - this.y) <= this.healRange) {
            o.hp = Math.min(o.maxHp, o.hp + this.healAmount);
            healed = true;
          }
        }
        if (healed) spawnParticles(this.x, this.y, '#22d3ee', 6, 60);
      }
    }

    let dist = this.baseSpeed * this.slowFactor * this.magicSlowFactor * dt;
    while (dist > 0) {
      const target = PATH[this.wp + 1];
      if (!target) {
        this.leaked = true;
        return;
      }
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      const d = Math.hypot(dx, dy);
      if (d <= dist) {
        this.x = target.x;
        this.y = target.y;
        this.wp++;
        this.distTraveled += d;
        dist -= d;
        if (this.wp >= PATH.length - 1) this.leaked = true;
      } else {
        this.x += (dx / d) * dist;
        this.y += (dy / d) * dist;
        this.distTraveled += dist;
        dist = 0;
      }
    }
  }
}

class Tower {
  constructor(def, c, r, stats = App.getTowerStats(def)) {
    this.def = def;
    this.id = def.id;
    this.purchaseCost = App.getTowerCost(def);
    this.level = stats.level;
    this.evolution = stats.evolution || 0;
    this.nextAttack = 0;
    this.attackStyle = 0;
    this.c = c;
    this.r = r;
    this.damageReport = { def, c, r, number: game.damageReports.length + 1, damage: 0 };
    game.damageReports.push(this.damageReport);
    this.x = c * TILE + TILE / 2;
    this.y = r * TILE + TILE / 2;
    this.range = stats.range;
    this.damage = stats.damage;
    this.rate = stats.rate;
    this.income = def.income || 0;
    this.incomeTime = 0;
    this.cooldown = def.workshop?.windup || 0;
    this.angle = -Math.PI / 2;
    this.target = null;
    this.attackAnim = 0;
    this.auraTimer = Math.random() * 1.4;
  }

  findTarget() {
    if (this.def.workshop?.version === 2) return WorkshopCombat.targetFor(this.def, this, enemies);
    let best = null;
    let bestProgress = -1;
    for (const e of enemies) {
      if (e.dead || e.leaked) continue;
      const d = Math.hypot(e.x - this.x, e.y - this.y);
      if (d <= this.range + e.radius && e.distTraveled > bestProgress) {
        bestProgress = e.distTraveled;
        best = e;
      }
    }
    return best;
  }

  update(dt) {
    if (this.attackAnim > 0) {
      this.attackAnim = Math.max(0, this.attackAnim - dt * Math.max(2.6, (this.rate || 1) * 1.4));
    }
    if (this.def.buff) {
      this.auraTimer -= dt;
      if (this.auraTimer <= 0) {
        this.auraTimer = 1.8;
        if (PortMobile.vfx) effects.push({
          kind: 'ring', x: this.x, y: this.y,
          r0: 14, r1: this.range,
          color: '#f472b6', lw: 1.8, fill: false,
          life: 0.7, max: 0.7
        });
      }
    }
    if (!(this.rate > 0) || !(this.damage > 0)) return;
    this.cooldown -= dt;
    this.target = this.findTarget();
    if (!this.target) {
      if (this.def.workshop) this.cooldown = Math.max(this.cooldown, this.def.workshop.windup);
      return;
    }

    const desired = Math.atan2(this.target.y - this.y, this.target.x - this.x);
    this.angle = rotateToward(this.angle, desired, 14 * dt);

    if (this.cooldown <= 0) {
      let damageBonus = 0;
      let rateBonus = 0;
      for (const b of towers) {
        if (b === this || !b.def.buff) continue;
        if (Math.hypot(b.x - this.x, b.y - this.y) <= b.range) {
          const bp = App.getTowerPassive(b.def.id);
          const bd = b.def.buff.damage * (bp ? 1 + (bp.mods.damage || 0) : 1);
          const br = b.def.buff.rate * (bp ? 1 + (bp.mods.rate || 0) : 1);
          damageBonus = Math.max(damageBonus, bd);
          rateBonus = Math.max(rateBonus, br);
        }
      }
      this.fire(this.target, this.damage * (1 + damageBonus));
      const cycle = 1 / (this.rate * (1 + rateBonus));
      this.cooldown = this.def.workshop?.version === 2 ? cycle + this.cooldown : cycle;
    }
  }

  fire(target, damage) {
    const mx = this.x + Math.cos(this.angle) * 18;
    const my = this.y + Math.sin(this.angle) * 18;
    this.attackAnim = 1;
    if (this.def.workshop?.version === 2) {
      this.angle = Math.atan2(target.y - this.y, target.x - this.x);
      projectiles.push(new WorkshopCombat.Volley(this.def, this, target, damage, {
        enemies, hit: applyHit, time: animTime, visuals: PortMobile.vfx,
        random: () => Math.random() ** (1 / Math.sqrt(App.getSkillBonuses().luck))
      }));
      window.GameAudio?.attack(this.def.id);
      return;
    }
    if (this.def.workshop) {
      if (this.def.workshop.pattern === 0) {
        projectiles.push(new Projectile(this.def, mx, my, target, damage, this));
        if (PortMobile.vfx) effects.push(ForgedTowers.burst(this.def, this, target, []));
      } else {
        fireWorkshop(this.def, this, target, damage);
      }
      window.GameAudio?.attack(this.def.id);
      return;
    }
    let attack = this.def;
    if (this.def.parents) {
      this.attackStyle = this.nextAttack;
      attack = this.def.parents[this.attackStyle];
      this.nextAttack = 1 - this.nextAttack;
    }
    // Each hybrid shot keeps its parent's projectile, effects and XP attribution.
    projectiles.push(new Projectile(attack, mx, my, target, damage, this));
    if (PortMobile.vfx && window.TowerArt) TowerArt.spawnMuzzleFX(attack, mx, my, this.angle, target, effects);
    spawnParticles(mx, my, attack.color, 3, 65);
    window.GameAudio?.attack(attack.id);
  }
}

function recordDamage(id, tower, damage) {
  if (!(damage > 0)) return;
  if (id) game.damageByCard[id] = (game.damageByCard[id] || 0) + damage;
  if (tower) tower.damageReport.damage += damage;
}

function applyHit(e, def, damage, tower) {
  if (!e || e.dead || e.leaked) return;
  const modern = def.workshop?.version === 2;
  const baseDamage = damage ?? def.damage;
  const dmg = modern ? WorkshopCombat.conditionalDamage(def, e, baseDamage) : baseDamage;
  if (e.dummy) {
    e.hitFlash = 0.08;
    recordDamage(def.id, tower, dmg);
    return;
  }
  const before = e.hp;
  e.damage(dmg, modern ? def.workshop.material.armorPierce : 0);
  recordDamage(def.id, tower, before - Math.max(0, e.hp));
  if (e.dead) return;
  if (def.slow) e.applySlow(def.slow, def.slowDur || 1, def.slowType === 'magic');
  const statusScale = modern ? App.getSkillBonuses().damage : dmg / (def.damage * Math.max(1, def.rate));
  if (def.burn) e.applyDamageOverTime('burn', def.burn * statusScale, def.burnDur || 2, { card: def.id, tower });
  if (def.poison) e.applyDamageOverTime('poison', def.poison * statusScale, def.poisonDur || 2, { card: def.id, tower });
}

function fireWorkshop(def, source, target, damage, projectile = false) {
  const hits = ForgedTowers.hits(def, source, target, enemies);
  for (const hit of hits) applyHit(hit.target, def, damage * hit.multiplier, source);
  if (PortMobile.vfx) effects.push(ForgedTowers.burst(def, source, target, hits, projectile));
}

class Projectile {
  constructor(def, x, y, target, damage, tower) {
    this.def = def;
    this.tower = tower || null;
    this.x = x;
    this.y = y;
    this.target = target;
    this.speed = def.projSpeed;
    this.splash = def.splash || 0;
    this.damage = damage != null ? damage : def.damage;
    this.tx = target.x;
    this.ty = target.y;
    this.totalDist = Math.max(1, Math.hypot(this.tx - x, this.ty - y));
    this.angle = Math.atan2(this.ty - y, this.tx - x);
    this.age = 0;
    this.trail = [{ x, y }];
    this.size = this.splash > 0 ? 6 : 4;
    this.dead = false;
  }

  update(dt) {
    this.age += dt;
    if (this.target && !this.target.dead && !this.target.leaked) {
      this.tx = this.target.x;
      this.ty = this.target.y;
    }
    const dx = this.tx - this.x;
    const dy = this.ty - this.y;
    const d = Math.hypot(dx, dy);
    if (d > 0.001) this.angle = Math.atan2(dy, dx);
    if (PortMobile.vfx) {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 7) this.trail.shift();
    }
    const step = this.speed * dt;
    if (d <= step) {
      this.x = this.tx;
      this.y = this.ty;
      this.hit();
      return;
    }
    this.x += (dx / d) * step;
    this.y += (dy / d) * step;
  }

  hit() {
    this.dead = true;
    const def = this.def;
    if (def.workshop) {
      fireWorkshop(def, this.tower, this.target, this.damage, true);
      return;
    }
    const hitSet = new Set();
    const chainLinks = [];

    if (def.mapDamage) {
      for (const e of enemies) {
        if (e.dead || e.leaked) continue;
        const nearby = Math.hypot(e.x - this.x, e.y - this.y) <= this.splash;
        const factor = e === this.target ? 1 : nearby ? 0.60 : 0.20;
        applyHit(e, def, this.damage * factor, this.tower);
      }
      if (PortMobile.vfx && window.TowerArt) TowerArt.spawnImpactFX(def, this.x, this.y, enemies, effects, chainLinks);
      spawnParticles(this.x, this.y, def.color, 24, 220);
      return;
    }

    if (this.splash > 0) {
      for (const e of enemies) {
        if (e.dead || e.leaked) continue;
        const distance = Math.max(0, Math.hypot(e.x - this.x, e.y - this.y) - e.radius);
        if (distance <= this.splash) {
          const factor = e === this.target ? 1 : 0.72 - 0.37 * distance / this.splash;
          applyHit(e, def, this.damage * factor, this.tower);
          hitSet.add(e);
        }
      }
      spawnParticles(this.x, this.y, def.color, 16, 170);
    } else {
      const e = this.target;
      if (e && !e.dead && !e.leaked) {
        applyHit(e, def, this.damage, this.tower);
        hitSet.add(e);
      }
      spawnParticles(this.x, this.y, def.color, 5, 90);
    }

    if (def.chain && def.chain > 0) {
      let from = this.target && !this.target.dead ? this.target : { x: this.x, y: this.y };
      const chainRange = def.chainRange || 80;
      let count = 0;
      while (count < def.chain) {
        let best = null;
        let bestD = Infinity;
        for (const e of enemies) {
          if (e.dead || e.leaked || hitSet.has(e)) continue;
          const d = Math.hypot(e.x - from.x, e.y - from.y);
          if (d <= chainRange && d < bestD) {
            bestD = d;
            best = e;
          }
        }
        if (!best) break;
        chainLinks.push({ x1: from.x, y1: from.y, x2: best.x, y2: best.y });
        applyHit(best, def, this.damage * Math.max(0.24, 0.78 ** (count + 1)), this.tower);
        hitSet.add(best);
        spawnParticles(best.x, best.y, def.color, 4, 80);
        from = best;
        count++;
      }
    }

    if (PortMobile.vfx && window.TowerArt) TowerArt.spawnImpactFX(def, this.x, this.y, enemies, effects, chainLinks);
  }
}

/* ------------------------------ Utilidades ----------------------------- */

function rotateToward(a, b, max) {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) <= max) return b;
  return a + Math.sign(diff) * max;
}

function spawnParticles(x, y, color, count, speed) {
  if (!PortMobile.vfx) return;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = speed * (0.2 + Math.random() * 0.8);
    particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 0.4 + Math.random() * 0.3,
      max: 0.7,
      color,
      size: 1 + Math.random() * 2
    });
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.92;
    p.vy *= 0.92;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = effects.length - 1; i >= 0; i--) {
    const fx = effects[i];
    fx.life -= dt;
    if (fx.life <= 0) effects.splice(i, 1);
  }
}

function hpScaleFor(waveNum) {
  const steps = waveNum - 1;
  if (game.mode === 'raid') return RAID_WORLDS[game.raidWorld].mobScale * (1 + steps * 0.18 + steps ** 2 * 0.011);
  if (game.mode === 'extraction') {
    return extractionHpScale(waveNum, game.extraction, game.diffHpMult);
  }
  if (game.mode === 'endless') return (1.02 + steps * 0.18 + steps ** 2 * 0.016) * game.endlessDifficulty.hp;
  if (game.mode === 'training') return 0.9 + steps * 0.12 + steps ** 2 * 0.006;
  const world = WORLDS[game.world] || WORLDS[0];
  const threat = PHASE_THREAT[game.phase] || 1;
  return (0.78 + steps * 0.155 + steps ** 2 * 0.015) * world.hpMult *
    (1 + 0.055 * game.phase) * threat * game.diffHpMult;
}

function payWaveIncome(wave) {
  let waveGold = 20 + Math.min(140, wave * 4) + game.world * 6;
  if (game.mode === 'raid') waveGold += RAID_WORLDS[game.raidWorld].waveGold;
  if (game.mode === 'coinRush') waveGold += 100;
  if (game.mode === 'campaign' && !game.continuing) waveGold += WORLDS[game.world].waveGold ?? 0;
  game.gold += App.scaleGain(waveGold);
}

function payFarmIncome(dt) {
  let farms = 0;
  for (const t of towers) {
    if (!t.income) continue;
    const share = 0.58 ** farms++;
    t.incomeTime += dt;
    const seconds = Math.floor(t.incomeTime + 1e-9);
    if (!seconds) continue;
    t.incomeTime -= seconds;
    const income = seconds * App.scaleGain(App.getFarmIncome(t.def, t.income) * share);
    if (!income) continue;
    game.gold += income;
    if (PortMobile.vfx) effects.push({ kind: 'floatText', x: t.x, y: t.y - 12, text: '+' + income + 'g', color: '#fde047', life: 1.15, max: 1.15 });
  }
}

function endlessGemsForWave(wave) {
  if (wave <= 0) return 0;
  const tier = Math.floor((wave - 1) / 10);
  return tier < 4 ? 2 ** (tier + 1) : Math.min(32, 16 + (tier - 3) * 4);
}

function coinRushBossHp(wave) {
  const steps = wave - 1;
  return 520 + 175 * steps + 55 * steps ** 2 + 4 * steps ** 3;
}

function coinRushPayout(wave) {
  return { coins: 75 + wave * 15, gold: 140 + wave * 28 };
}

function resolveWaveEnemy(enemy) {
  const wave = enemy.spawnWave;
  const progress = game.waveProgress.get(wave);
  if (!progress) return;
  progress.remaining--;
  if (enemy.leaked) progress.clean = false;
  if (progress.remaining > 0) return;

  game.waveProgress.delete(wave);
  if (game.mode === 'coinRush' && !progress.clean) return;
  game.wavesCleared++;
  game.score += 50;
  payWaveIncome(wave);
  if (game.mode === 'coinRush') {
    const { coins, gold } = coinRushPayout(wave);
    awardRewards(0, coins, gold);
    showToast('Chefe ' + wave + ' · +' + App.scaleGain(coins) + ' moedas · +' + App.scaleGain(gold) + ' ouro');
    return;
  }
  if (game.mode === 'endless' || game.continuing) {
    if (game.rewardMult === 0) return;
    const journeyWave = game.continuing ? wave - WAVES_PER_PHASE : wave;
    const gems = endlessGemsForWave(journeyWave) * (game.mode === 'endless' ? game.endlessDifficulty.gems : 1);
    if (gems) {
      awardRewards(gems, 0, 0);
      App.recordDailyContract('endless');
      showToast('+' + App.scaleGain(gems) + ' gemas · onda ' + wave + ' concluída');
    }
    return;
  }
  if (!progress.clean) return;
  if (game.mode === 'campaign' && wave % 3 === 0) {
    const threat = PHASE_THREAT[game.phase] || 1;
    const gems = Math.round((1 + Math.floor(game.world / 2)) * game.rewardMult * threat);
    if (gems) {
      awardRewards(gems, 0, 0);
      showToast('+' + App.scaleGain(gems) + ' gemas · onda ' + wave + ' sem vazamentos');
    }
  }
}

function applyAuras(dt) {
  for (const t of towers) {
    const sa = t.def.slowAura;
    if (!sa) continue;
    const bp = App.getTowerPassive(t.def.id);
    const slowPower = bp ? 1 + ((bp.mods.damage || 0) + (bp.mods.rate || 0)) * 0.25 : 1;
    const factor = Math.max(0.08, 1 - (1 - sa.factor) * slowPower);
    for (const e of enemies) {
      if (e.dead || e.leaked) continue;
      if (Math.hypot(e.x - t.x, e.y - t.y) <= t.range + e.radius) {
        e.applySlow(factor, 0.15, sa.slowType === 'magic');
      }
    }
  }
}

const DUMMY_SPOTS = [[2, 4], [7, 2], [11, 6], [16, 3], [19, 9], [8, 12]];

function spawnTrainingDummies() {
  for (const spot of DUMMY_SPOTS) {
    const e = new Enemy('dummy', 1);
    e.dummy = true;
    e.x = spot[0] * TILE + TILE / 2;
    e.y = spot[1] * TILE + TILE / 2;
    e.maxHp = Infinity;
    e.hp = Infinity;
    enemies.push(e);
  }
}

/* ------------------------------ Fluxo do jogo -------------------------- */

function buildMobWave(n) {
  const list = [];
  const pressure = n + Math.floor(game.phase / 2) + Math.floor(game.world / 2);
  const count = Math.min(54, 5 + Math.floor(n * 1.5) + game.world * 2 + Math.floor(game.phase / 2));
  for (let i = 0; i < count; i++) {
    let type = 'grunt';
    if (pressure >= 8 && i % 11 === 10) type = 'splitter';
    else if (pressure >= 7 && i % 10 === 9) type = 'healer';
    else if (pressure >= 6 && i % 8 === 7) type = 'regen';
    else if (pressure >= 4 && i % 5 === 4) type = 'armored';
    else if (pressure >= 5 && i % 7 === 6) type = 'tank';
    else if (pressure >= 2 && i % 4 === 3) type = 'runner';
    list.push(type);
  }
  return list;
}

function makeCampaignWave(n) {
  const bossPhase = game.phase === PHASES_PER_WORLD - 1;
  const mobs = buildMobWave(n);
  const vanguard = WORLDS[game.world].vanguard;
  if (vanguard) {
    for (let i = 3; i < mobs.length; i += 5) mobs[i] = vanguard[(i + n + game.phase) % vanguard.length];
    if (game.phase >= 3 && n === 10) mobs.push('boss');
  }
  if (bossPhase && n === WAVES_PER_PHASE) return [...mobs.slice(0, 10 + game.world * 3), 'boss'];
  return mobs;
}

function makeEndlessWave(n) {
  const list = buildMobWave(n);
  if (n % 10 === 0) list.push('boss');
  return list;
}

function makeExtractionWave(wave) {
  const mobs = buildMobWave(wave);
  if (wave >= 5) {
    const elite = ['armored', 'healer', 'tank', 'splitter'];
    for (let i = 0; i < mobs.length; i += 4) mobs[i] = elite[(wave + Math.floor(i / 4)) % elite.length];
  }
  if (EXTRACTION_GUARDIAN_WAVES.includes(wave)) mobs.push('guardian');
  if (wave === EXTRACTION_WAVES) mobs.push('olympian');
  return mobs;
}

function makeRaidWave(wave) {
  const advanced = game.raidWorld !== 'terra';
  const waveTypes = advanced ? ['grunt', 'runner', 'armored', 'planet', 'healer'] : ['grunt', 'runner', 'tank', 'armored', 'regen'];
  const types = Math.min(waveTypes.length, 2 + Math.floor(wave / 2));
  const count = 7 + wave + (advanced ? 5 : 0);
  const enemies = Array.from({ length: count }, (_, i) => waveTypes[(i + wave - 1) % types]);
  if (wave === 5 || (advanced && wave === 8)) enemies.push('boss');
  if (wave === RAID_WAVES) enemies.push('raidboss');
  return enemies;
}

function beginWave() {
  game.wave++;
  let list;
  if (game.mode === 'raid') list = makeRaidWave(game.wave);
  else if (game.mode === 'coinRush') list = ['boss'];
  else if (game.mode === 'endless') list = makeEndlessWave(game.wave);
  else if (game.mode === 'campaign' && game.continuing) list = makeEndlessWave(game.wave);
  else if (game.mode === 'extraction') list = makeExtractionWave(game.wave);
  else list = makeCampaignWave(game.wave);
  if (game.mode === 'training' && game.wave % 15 === 0) list.push('boss');
  game.waveProgress.set(game.wave, { remaining: list.length, clean: true });

  let i = 0;
  for (const type of list) {
    if (ENEMY_DEFS[type].boss) {
      game.spawnQueue.push({ type, wave: game.wave, boss: true, delay: 0.8 });
    } else {
      game.spawnQueue.push({ type, wave: game.wave, delay: i * 0.06 });
      i++;
    }
  }
  game.spawnInterval = Math.max(0.30, 0.77 - (game.wave - 1) * 0.019 - game.world * 0.025);
  game.spawnTimer = 0.2;
  game.raidTimer = 3.0;
}

function startWave() {
  if (game.state !== 'idle' || game.wave >= game.maxWave) return;
  beginWave();
  game.state = 'wave';
  updateHud();
}

function canCallNextEarly() {
  return Game.active && !game.paused && game.state === 'wave' && game.spawnQueue.length === 0 &&
    game.mode !== 'raid' && game.mode !== 'coinRush' && game.wave < game.maxWave;
}

function callNextEarly() {
  if (!canCallNextEarly()) return;
  beginWave();
  updateHud();
}

function update(dt) {
  if (game.state === 'wave') {
    payFarmIncome(dt);
    for (const it of game.spawnQueue) {
      if (it.delay > 0) it.delay -= dt;
    }
    game.spawnTimer -= dt;
    if (game.spawnQueue.length && game.spawnTimer <= 0 && game.spawnQueue[0].delay <= 0) {
      const item = game.spawnQueue.shift();
      enemies.push(new Enemy(item.type, hpScaleFor(item.wave), item.wave));
      game.spawnTimer = game.spawnInterval;
    }

    if (game.mode === 'raid' && game.wave === RAID_WAVES) {
      game.raidTimer -= dt;
      const bossAlive = enemies.some((e) => e.type === 'raidboss' && !e.dead && !e.leaked);
      if (bossAlive && game.raidTimer <= 0) {
        const advanced = game.raidWorld !== 'terra';
        game.raidTimer = RAID_WORLDS[game.raidWorld].summonInterval;
        const kinds = advanced ? ['planet', 'planet', 'armored'] : ['grunt', 'runner', 'armored'];
        const t = kinds[Math.floor(Math.random() * kinds.length)];
        game.waveProgress.get(game.wave).remaining++;
        enemies.push(new Enemy(t, hpScaleFor(game.wave), game.wave));
      }
    }
  }

  for (const t of towers) t.update(dt);
  applyAuras(dt);
  for (const e of enemies) e.update(dt);
  for (const p of projectiles) p.update(dt);
  updateParticles(dt);

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (e.dead) {
      window.GameAudio?.monster('defeated', e.type);
      game.gold += App.scaleGain(e.reward);
      game.score += e.reward * 2;
      spawnParticles(e.x, e.y, e.color, e.boss ? 34 : 12, e.boss ? 220 : 150);
      if (e.split) {
        const progress = game.waveProgress.get(e.spawnWave);
        if (progress) progress.remaining += e.split.count;
        for (let k = 0; k < e.split.count; k++) {
          const child = new Enemy(e.split.type, hpScaleFor(e.spawnWave) * 0.65, e.spawnWave);
          child.x = e.x;
          child.y = e.y;
          child.wp = e.wp;
          child.distTraveled = e.distTraveled;
          enemies.push(child);
        }
      }
      resolveWaveEnemy(e);
      enemies.splice(i, 1);
    } else if (e.leaked) {
      if (game.mode !== 'training') {
        game.lives -= e.lives;
        game.score = Math.max(0, game.score - 5 * e.lives);
      }
      spawnParticles(e.x, e.y, '#ff5555', 10, 120);
      enemies.splice(i, 1);
      if (game.lives <= 0) {
        game.lives = 0;
        endGame(false, e.mustDefeat || game.mode === 'coinRush' ? WORLDS[e.appearanceWorld].boss + ' chegou ao fim da rota.' : '');
        return;
      }
      resolveWaveEnemy(e);
    }
  }

  for (let i = projectiles.length - 1; i >= 0; i--) {
    if (projectiles[i].dead) projectiles.splice(i, 1);
  }

  const liveEnemies = enemies.filter((e) => !e.dummy);
  if (game.state === 'wave' && game.spawnQueue.length === 0 && liveEnemies.length === 0) {
    if (game.wave >= game.maxWave) {
      endGame(true);
      return;
    }
    game.state = 'idle';
    game.autoStartTimer = 1.2;
  }

  if (game.autoSkip) callNextEarly();

  const noMoreWaves = game.wave >= game.maxWave;
  if (game.autoStart && game.state === 'idle' && !noMoreWaves) {
    game.autoStartTimer -= dt;
    if (game.autoStartTimer <= 0) startWave();
  }

  updateHud();
}

function matchXpAmount(win) {
  const evo = game.evoMult || 1;
  let base = 0;
  if (game.mode === 'campaign') {
    if (game.continuing) {
      base = 250 + (game.wavesCleared || 0) * 115;
    } else {
      base = (1200 + game.world * 480 + game.phase * 200) * (WORLDS[game.world].xpMult || 1);
      if (game.phase === PHASES_PER_WORLD - 1) base *= 1.3;
      if (!win) base *= 0.5;
    }
  } else if (game.mode === 'endless') {
    base = (250 + (game.wavesCleared || 0) * 115) * game.endlessDifficulty.rewards;
  } else if (game.mode === 'coinRush') {
    const bosses = game.wavesCleared;
    base = 2200 * bosses + 170 * bosses ** 2;
  } else if (game.mode === 'extraction') {
    return extractionMatchXp(game.wavesCleared, win, evo, game.extraction);
  } else if (game.mode === 'raid') {
    const rw = RAID_WORLDS[game.raidWorld] || RAID_WORLDS.terra;
    base = (win ? 3500 : 1400) * (rw.xpMult || 1);
  }
  return Math.round(base * evo);
}

function finalizeEvolution(win) {
  if (game.evoApplied) {
    return game.evoResult || { totalXp: 0, leveled: [], perTower: {} };
  }
  game.evoApplied = true;
  let ids = Array.from(game.builtTowers);
  if (!ids.length) ids = Object.keys(game.damageByCard);
  game.matchXp = matchXpAmount(win);
  game.evoResult = App.applyMatchXp(ids, game.matchXp);
  return game.evoResult;
}

function phaseRewards(firstClear) {
  const threat = PHASE_THREAT[game.phase] || 1;
  const world = WORLDS[game.world];
  const multiplier = game.rewardMult * (firstClear ? 1.6 : 0.72) * threat * (world.phaseRewardMult ?? 1);
  return {
    gems: Math.round((30 + game.world * 14 + game.phase * 4) * multiplier),
    coins: Math.round((24 + game.world * 8 + game.phase * 3) * multiplier),
    gold: Math.round((40 + game.world * 14 + game.phase * 4) * multiplier)
  };
}

function awardRewards(gems, coins, gold, crystals) {
  gems = App.scaleGain(gems || 0);
  coins = App.scaleGain(coins || 0);
  gold = App.scaleGain(gold || 0);
  crystals = App.scaleGain(crystals || 0);
  if (!gems && !coins && !gold && !crystals) return;
  App.state.gems += gems;
  App.state.coins += coins;
  App.state.gold = (App.state.gold || 0) + gold;
  App.state.crystals = (App.state.crystals || 0) + crystals;
  game.rewards.gems += gems;
  game.rewards.coins += coins;
  game.rewards.gold += gold;
  game.rewards.crystals += crystals;
  App.save();
}

function towerRows() {
  const rows = [];
  const perTower = (game.evoResult && game.evoResult.perTower) || {};
  for (const def of deckDefs) {
    const dmg = game.damageByCard[def.id] || 0;
    const info = perTower[def.id];
    if (dmg <= 0 && !info) continue;
    const end = App.getTowerLevel(def.id);
    const rar = RARITIES[def.rarity] || { color: '#fff', name: '' };
    rows.push({
      name: def.name,
      color: rar.color,
      rarity: rar.name,
      damage: Math.round(dmg),
      xp: info ? info.xp : 0,
      level: end,
      gained: info ? Math.max(0, info.after - info.before) : 0,
      shiny: App.isShiny(def.id),
      passive: App.getTowerPassive(def.id)
    });
  }
  rows.sort((a, b) => (b.shiny - a.shiny) || (b.damage - a.damage));
  return rows;
}

function showMatchReport({ win, title, sub, drop, buttons, playerProgress }) {
  App.renderHome();
  Game.active = false;
  App.showResults({
    win, title, sub, drop, buttons,
    rewards: game.rewards,
    hideGems: game.mode === 'coinRush',
    xp: game.evoResult?.totalXp || 0,
    playerXp: playerProgress?.gain,
    playerLevel: playerProgress?.level,
    playerLevelUp: playerProgress?.leveled,
    rows: towerRows(),
    damageReports: game.damageReports
  });
}

function showToast(text) {
  const el = document.getElementById('gameToast');
  if (!el) return;
  el.textContent = text;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2000);
}

function evoSummary(evo) {
  if (!evo || evo.totalXp <= 0) return '';
  let s = ' Evolucao: +' + Math.round(evo.totalXp) + ' XP.';
  if (evo.leveled.length) {
    s += ' Subiu: ' + evo.leveled.map((l) => {
      const t = TOWER_BY_ID[l.id];
      return (t ? t.name : l.id) + ' Lv' + l.to;
    }).join(', ') + '.';
  }
  return s;
}

function difficultyName(id) {
  const d = DIFFICULTIES_BY_ID[id];
  return d ? d.name : 'Normal';
}

function rankOf(id) {
  return DIFF_RANK[id] || 1;
}

function crystalDropFor(win) {
  const rank = rankOf(game.difficulty);
  const diffBonus = rank >= 4 ? 2 : (rank >= 3 ? 1 : 0);

  if (game.mode === 'endless' || (game.mode === 'campaign' && game.continuing)) {
    const waves = game.wavesCleared || 0;
    if (!App.rollLucky(Math.min(0.85, 0.12 + waves * 0.02))) return 0;
    return 1 + Math.floor(waves / 10);
  }

  if (game.mode === 'campaign') {
    const boss = game.phase === PHASES_PER_WORLD - 1;
    if (!win) return App.rollLucky(0.10) ? 1 : 0;
    const world = WORLDS[game.world];
    const guaranteed = boss ? world.bossCrystals : world.phaseCrystals;
    if (guaranteed) return guaranteed + (rank - 1) * 2;
    const chance = Math.min(0.82, 0.20 + game.world * 0.045 + game.phase * 0.03 + (boss ? 0.18 : 0) + diffBonus * 0.04);
    if (!App.rollLucky(chance)) return 0;
    return 1 + (boss ? 1 : 0) + (game.world >= 2 ? 1 : 0) + (game.world >= 4 ? 1 : 0) + diffBonus;
  }

  return 0;
}

function endGame(win, defeatReason = '') {
  if (game.state === 'over') return;
  game.state = 'over';

  finalizeEvolution(win);

  let title = '';
  let sub = '';
  let drop = '';
  const buttons = [];
  const replay = () => App.startConfiguredMatch(game.config);

  let playerProgress = null;
  let raidConquest = null;
  if (game.mode === 'campaign') {
    if (win && !game.continuing) {
      const clear = App.completePhase(game.world, game.phase, rankOf(game.difficulty), game.difficulty);
      playerProgress = clear.playerProgress;
      const firstBonus = clear.firstClear && game.rewardMult > 0;
      const reward = phaseRewards(clear.firstClear);
      awardRewards(reward.gems, reward.coins, reward.gold);
      if (game.rewardMult > 0) App.recordDailyContract('campaign');
      game.phaseCleared = true;
      title = firstBonus ? 'Fase concluída · bônus de primeira vitória' : 'Fase concluída!';
      sub = 'Mundo ' + (game.world + 1) + ' · Fase ' + (game.phase + 1) + ' · ' +
        difficultyName(game.difficulty) + ' · Pontos ' + game.score + '.';
      if (firstBonus) {
        drop = 'Bônus da primeira vitória em ' + difficultyName(game.difficulty) + ' incluído nas recompensas.';
      }
      if (game.phase === PHASES_PER_WORLD - 1 && !App.state.progress.worldChests.includes(game.world)) {
        const chest = 'Baú de ' + WORLDS[game.world].short + ' disponível na Campanha.';
        drop = drop ? drop + ' ' + chest : chest;
        buttons.push({ label: 'Ver baú na Campanha', cls: 'btn-gold', onClick: () => App.showCampaign() });
      }
      if (game.rewardMult > 0) {
        const foodDrop = App.grantCampaignFoodDrop(game.world);
        if (foodDrop) {
          const foodId = foodDrop.food.id;
          game.rewards.food[foodId] = (game.rewards.food[foodId] || 0) + foodDrop.amount;
          const foodMsg = 'Alimento: +' + foodDrop.amount + ' ' + foodDrop.food.icon + ' ' + foodDrop.food.name + '.';
          drop = drop ? drop + ' ' + foodMsg : foodMsg;
        }
      }
      buttons.push({ label: 'Continuar Infinito', cls: 'btn-gold', onClick: () => Game.continueEndless() });
      if (clear.next) {
        buttons.push({ label: 'Proxima Fase', cls: 'btn-green', onClick: () => App.startPhase(clear.next.w, clear.next.f, 'normal') });
      } else if (App.isCampaignComplete()) {
        buttons.push({ label: 'Modos de jogo', cls: 'btn-green', onClick: () => App.showModes() });
      }
      buttons.push({ label: 'Repetir', cls: 'btn-blue', onClick: replay });
      buttons.push({ label: 'Tela inicial', cls: 'btn-ghost', onClick: () => App.goHome() });
    } else if (game.phaseCleared) {
      title = 'Fim da jornada infinita';
      sub = 'Voce chegou a onda ' + game.wave + ' apos concluir a fase. Pontos ' + game.score + '.';
      buttons.push({ label: 'Repetir', cls: 'btn-green', onClick: replay });
      buttons.push({ label: 'Tela inicial', cls: 'btn-ghost', onClick: () => App.goHome() });
    } else {
      title = 'Você perdeu';
      sub = (defeatReason || 'Suas vidas acabaram na onda ' + game.wave + '.') + ' Pontos ' + game.score + '.';
      buttons.push({ label: 'Repetir', cls: 'btn-green', onClick: replay });
      buttons.push({ label: 'Tela inicial', cls: 'btn-ghost', onClick: () => App.goHome() });
    }
  } else if (game.mode === 'endless') {
    const waves = game.wavesCleared;
    const modeMult = game.endlessDifficulty.rewards;
    awardRewards(0, waves * 2 * modeMult, waves * 4 * modeMult);
    title = 'Fim do Infinito ' + game.endlessDifficulty.name;
    sub = 'Ondas concluídas: ' + waves + ' · Pontos ' + game.score + '.';
    buttons.push({ label: 'Jogar de novo', cls: 'btn-green', onClick: replay });
    buttons.push({ label: 'Mudar dificuldade', cls: 'btn-ghost', onClick: () => {
      App.showModes();
      App.openEndlessSelect();
    } });
    buttons.push({ label: 'Tela inicial', cls: 'btn-ghost', onClick: () => App.goHome() });
  } else if (game.mode === 'coinRush') {
    title = 'Rush das Moedas encerrado';
    sub = (game.wavesCleared === 1 ? '1 chefe derrotado.' : game.wavesCleared + ' chefes derrotados.') +
      (defeatReason ? ' ' + defeatReason : '');
    buttons.push({ label: 'Repetir Rush', cls: 'btn-green', onClick: replay });
    buttons.push({ label: 'Voltar aos Modos', cls: 'btn-ghost', onClick: () => App.showModes() });
  } else if (game.mode === 'raid') {
    const rw = RAID_WORLDS[game.raidWorld] || RAID_WORLDS.terra;
    if (win) {
      const rewardScale = App.state.raidCleared[rw.id] ? rw.repeatReward : 1;
      App.state.raidCleared[rw.id] = true;
      awardRewards(rw.gems * rewardScale, rw.coins * rewardScale, rw.gold * rewardScale, rw.crystals);
      App.recordDailyContract('raid');
      const dropTower = rw.drop ? TOWER_BY_ID[rw.drop] : null;
      if (rw.relicDrop) {
        if (App.rollLucky(rw.dropChance ?? 0.4)) {
          const relic = App.grantRaidRelic(rw.relicDrop);
          drop = relic
            ? 'Relíquia exclusiva: ' + relic.name + ' (' + App.relicModsText(relic) + ')!'
            : 'Sem relíquia desta vez.';
        } else {
          drop = 'Sem relíquia desta vez.';
        }
      } else if (dropTower && App.rollLucky(rw.dropChance)) {
        const grant = App.grantTowerDrop(dropTower);
        if (grant.dup) {
          drop = 'Drop: ' + dropTower.name + ' (duplicada, +' + grant.coins + ' moedas)';
        } else if (grant.becameShiny) {
          drop = 'Drop SHINY: ' + dropTower.name + '! (dano e XP em dobro)';
        } else {
          drop = 'Drop exclusivo: ' + dropTower.name + '!';
        }
        if (grant.passive) {
          drop += ' ◆ ' + grant.passive.name + (grant.passiveBlocked ? ' (travada, mantida)' : '');
        }
        raidConquest = {
          tower: dropTower,
          isNew: grant.isNew,
          shiny: grant.becameShiny || grant.shiny,
          coins: grant.coins,
          count: 1
        };
      } else {
        drop = 'Sem drop exclusivo desta vez.';
      }
      title = 'Raid vencida!';
      sub = 'Você venceu as ' + RAID_WAVES + ' ondas da Raid ' + rw.name + '.';
    } else {
      title = 'Raid falhou';
      sub = 'A Raid ' + rw.name + ' terminou na onda ' + game.wave + ' de ' + RAID_WAVES + '.';
    }
    buttons.push({ label: 'Repetir Raid', cls: 'btn-green', onClick: replay });
    buttons.push({ label: 'Tela inicial', cls: 'btn-ghost', onClick: () => App.goHome() });
  } else if (game.mode === 'extraction') {
    const ex = game.extraction || { startHp: 1, growthPct: 0 };
    const exText = 'Vida inicial ' + ex.startHp + 'x · Escala +' + ex.growthPct + '%/onda · ' +
      extractionDifficulty(game.difficulty).name;
    if (win) {
      const rw = App.getExtractionRewards(ex.startHp, ex.growthPct, game.difficulty);
      awardRewards(rw.gems, rw.coins, rw.gold, rw.crystals);
      title = 'Extração concluída!';
      sub = '50 ondas sobrevividas · ' + exText + ' · Pontos ' + game.score + '.';
    } else {
      title = 'Extração falhou';
      sub = 'Você caiu na onda ' + game.wave + ' de 50 · ' + exText + '.';
      drop = 'As recompensas da extração só são entregues ao concluir todas as 50 ondas.';
    }
    buttons.push({ label: 'Repetir Extração', cls: 'btn-green', onClick: replay });
    buttons.push({ label: 'Tela inicial', cls: 'btn-ghost', onClick: () => App.goHome() });
  } else {
    title = 'Treinamento encerrado';
    sub = 'Sessao de testes finalizada.';
    buttons.push({ label: 'Tela inicial', cls: 'btn-green', onClick: () => App.goHome() });
  }

  const crystals = crystalDropFor(win);
  if (crystals > 0) {
    awardRewards(0, 0, 0, crystals);
    const crystalMsg = 'Cristais de passiva: +' + App.scaleGain(crystals) + '.';
    drop = drop ? drop + ' ' + crystalMsg : crystalMsg;
  }
  if (game.continuing && game.wavesCleared > WAVES_PER_PHASE) {
    playerProgress = App.addPlayerXp((game.wavesCleared - WAVES_PER_PHASE) * 18);
    App.save();
  } else if (game.wavesCleared && !['campaign', 'training'].includes(game.mode)) {
    const waves = game.wavesCleared;
    let xp = waves * 18;
    if (game.mode === 'endless') xp *= 1 + Math.log2(game.endlessDifficulty.hp);
    else if (game.mode === 'coinRush') xp = 35 * waves + 5 * waves ** 2;
    else if (win && game.mode === 'raid') xp = 500 + waves * 65;
    else if (win && game.mode === 'extraction') xp = (1000 + waves * 190) * extractionDifficulty(game.difficulty).evo;
    playerProgress = App.addPlayerXp(xp);
    App.save();
  }
  showMatchReport({ win, title, sub, drop, buttons, playerProgress });
  if (raidConquest && App.openConquest) {
    App.openConquest([raidConquest], {
      badge: raidConquest.isNew
        ? 'DROP EXCLUSIVO DE RAID CONQUISTADO!'
        : raidConquest.coins > 0 ? 'DROP DE RAID · +' + raidConquest.coins + ' MOEDAS' : 'DROP EXCLUSIVO DE RAID'
    });
  }
  updateHud();
}

/* ------------------------------ Construção ----------------------------- */

function towerTileLimit(def) {
  const passiveLimit = App.getTowerPassive(def.id)?.tileLimit;
  if (passiveLimit) return passiveLimit;
  const rarity = RARITIES[def.rarity].order;
  if (rarity <= RARITIES.raro.order) return 5;
  if (rarity <= RARITIES.mitico.order) return 4;
  return 3;
}

function occupiedTowerTiles(id) {
  let occupied = 0;
  for (const tower of towers) {
    if (tower.id === id || tower.def.parents?.some((parent) => parent.id === id)) occupied++;
  }
  return occupied;
}

function towerTileLimitIssue(def) {
  const limit = towerTileLimit(def);
  return occupiedTowerTiles(def.id) >= limit ? def.name + ' já ocupa o limite de ' + limit + ' casas.' : '';
}

function fusionIssue(base, material) {
  if (base.def === material && base.evolution >= TowerFusion.maxEvolution) {
    return base.def.name + ' já alcançou o limite de ' + TowerFusion.maxEvolution + ' upgrades na partida.';
  }
  return TowerFusion.issue(base.def, material) || (base.def === material ? '' : towerTileLimitIssue(material));
}

function startFusion(base, material) {
  const issue = fusionIssue(base, material);
  if (issue) {
    showToast(issue);
    return;
  }
  const price = TowerFusion.quote(material, game.fusions);
  if (game.gold < price.total) {
    showToast(`A fusão custa ${TowerFusion.format(price.total)} ouro da partida.`);
    return;
  }

  const proposal = TowerFusion.propose(base, material, App.getTowerStats(material), price);
  const tile = key(base.c, base.r);
  const wasPaused = game.paused;
  game.paused = true;
  TowerFusion.open(proposal, (result, attribute) => {
    if (!Game.active || towerAt.get(tile) !== base || game.gold < price.total || fusionIssue(base, material)) return false;
    if (result.def.parents) {
      const hybrid = new Tower(result.def, base.c, base.r, result);
      hybrid.purchaseCost = base.purchaseCost;
      hybrid.cooldown = base.cooldown;
      hybrid.angle = base.angle;
      hybrid.target = base.target;
      hybrid.attackAnim = base.attackAnim;
      towers[towers.indexOf(base)] = hybrid;
      towerAt.set(tile, hybrid);
      game.builtTowers.add(material.id);
    } else {
      base.level = result.level;
      base.evolution = result.evolution;
      base[attribute] = TowerFusion.upgraded(result[attribute], attribute);
    }
    game.gold -= price.total;
    game.fusions += 1;
    updateHud();
    return true;
  }, () => {
    game.paused = wasPaused;
    last = performance.now();
  });
}

function tryBuild(c, r, towerId = game.selected) {
  if (TowerFusion.isOpen()) return;
  if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return;
  const tile = key(c, r);
  if (BLOCKED.has(tile)) return;
  const def = TOWER_BY_ID[towerId];
  if (!def) return;
  const base = towerAt.get(tile);
  if (base) {
    startFusion(base, def);
    return;
  }
  const issue = towerTileLimitIssue(def);
  if (issue) {
    showToast(issue);
    return;
  }
  const cost = App.getTowerCost(def);
  if (game.gold < cost) return;
  if (game.mode !== 'training') game.gold -= cost;
  const t = new Tower(def, c, r);
  towers.push(t);
  towerAt.set(tile, t);
  game.builtTowers.add(def.id);
  spawnParticles(t.x, t.y, def.color, 8, 90);
  updateHud();
}

function sellTower(c, r) {
  const t = towerAt.get(key(c, r));
  if (!t) return false;
  game.gold += Math.floor(t.purchaseCost * 0.6);
  towers.splice(towers.indexOf(t), 1);
  towerAt.delete(key(c, r));
  spawnParticles(t.x, t.y, '#fbbf24', 10, 120);
  updateHud();
  return true;
}

function selectTower(id) {
  if (!Game.active) return;
  PortMobile.setSellMode(false);
  game.selected = game.selected === id ? null : id;
  updateHud();
}

/* ------------------------------ Interface ------------------------------ */

function updateBaseHealth() {
  const current = String(game.lives);
  const maximum = String(game.maxLives);
  if (baseHealthTrack.getAttribute('aria-valuenow') === current &&
      baseHealthTrack.getAttribute('aria-valuemax') === maximum) return;

  baseHealthTrack.setAttribute('aria-valuenow', current);
  baseHealthTrack.setAttribute('aria-valuemax', maximum);
  const fraction = Math.max(0, Math.min(1, game.lives / game.maxLives));
  baseHealthTrack.style.setProperty('--health-fill', (fraction * 100) + '%');
}

function updateHud() {
  if (game.mode !== 'training' || PortMobile.enabled) updateBaseHealth();
  document.getElementById('lives').textContent = game.lives;
  document.getElementById('gold').textContent = game.gold;
  document.getElementById('matchCoins').textContent = App.state.coins.toLocaleString('pt-BR');
  document.getElementById('matchGems').textContent = game.rewards.gems;
  document.getElementById('wave').textContent = game.wave;
  document.getElementById('maxWave').textContent = game.maxWave === Infinity ? '∞' : game.maxWave;
  document.getElementById('score').textContent = game.score;

  const bossPhase = game.mode === 'campaign' && game.phase === PHASES_PER_WORLD - 1;
  let label;
  if (game.mode === 'campaign') {
    label = (game.continuing ? 'Infinito' : 'Campanha') + ' · Mundo ' + (game.world + 1) + ' · Fase ' + (game.phase + 1) +
      (bossPhase ? ' (BOSS)' : '') + ' · ' + difficultyName(game.difficulty);
  } else if (game.mode === 'raid') {
    const rw = RAID_WORLDS[game.raidWorld] || RAID_WORLDS.terra;
    label = 'Raid ' + rw.name + ' - ' + difficultyName(game.difficulty);
  } else if (game.mode === 'extraction') {
    const ex = game.extraction || { startHp: 1, growthPct: 0 };
    label = 'Extração da Grécia - ' + extractionDifficulty(game.difficulty).name +
      ' · Vida ' + ex.startHp + 'x · Escala +' + ex.growthPct + '%/onda';
  } else if (game.mode === 'endless') {
    label = 'Infinito ' + game.endlessDifficulty.name + ' · ' + game.endlessDifficulty.gems + '× gemas';
  } else {
    label = MODE_TITLES[game.mode] || 'Partida';
  }
  document.getElementById('worldLabel').textContent = label;

  for (const btn of towerButtons) {
    const def = TOWER_BY_ID[btn.dataset.id];
    if (!def) continue;
    btn.classList.toggle('unaffordable', game.gold < App.getTowerCost(def));
    btn.classList.toggle('active', game.selected === def.id);
    const occupied = occupiedTowerTiles(def.id);
    const limit = towerTileLimit(def);
    const counter = btn.querySelector('.tlimit');
    const capacity = occupied + '/' + limit;
    if (counter.textContent !== capacity) {
      counter.textContent = capacity;
      btn.classList.toggle('at-limit', occupied >= limit);
    }
  }

  const noMore = game.wave >= game.maxWave;
  startBtn.disabled = game.state !== 'idle' || noMore;
  if (game.state === 'wave') startBtn.textContent = 'Onda em andamento';
  else if (game.mode === 'raid' && game.wave === 0) startBtn.textContent = 'Iniciar Raid';
  else if (noMore) startBtn.textContent = 'Todas as ondas';
  else startBtn.textContent = 'Iniciar Onda';

  skipBtn.disabled = !canCallNextEarly();
}

function buildTowerButtons() {
  const wrap = document.getElementById('towers');
  wrap.innerHTML = '';
  towerButtons.length = 0;
  for (let i = 0; i < deckDefs.length; i++) {
    const def = deckDefs[i];
    const rar = RARITIES[def.rarity];
    const level = App.getTowerLevel(def.id);
    const shiny = App.isShiny(def.id);
    const passive = App.getTowerPassive(def.id);
    const btn = document.createElement('button');
    btn.className = 'tower-btn' + (shiny ? ' shiny' : '');
    btn.dataset.id = def.id;
    btn.dataset.dragTower = def.id;
    btn.style.borderBottomColor = shiny ? '#fde047' : rar.color;
    btn.title = def.name + ' · Tecla ' + (i + 1) + ' · Até ' + towerTileLimit(def) + ' casas' +
      (passive ? ' · ' + passive.name + ': ' + passive.desc : '');
    btn.setAttribute('aria-keyshortcuts', String(i + 1));
    btn.innerHTML =
      '<canvas class="swatch-cv" width="32" height="32"></canvas>' +
      '<span class="tname">' + (shiny ? '★ ' : '') + def.name +
        ' <small style="color:#fde047">Lv' + level + '</small>' +
        (passive ? ' <small class="tpassive" style="color:' + passiveColor(passive) + '">◆' + passive.name + '</small>' : '') +
      '</span>' +
      '<span class="tcost">' + App.getTowerCost(def) + ' ouro</span>' +
      '<span class="tlimit" title="Casas ocupadas"></span>';
    const cv = btn.querySelector('.swatch-cv');
    if (cv && window.TowerArt) TowerArt.drawMiniIcon(cv.getContext('2d'), def, 32);
    btn.addEventListener('click', () => selectTower(def.id));
    wrap.appendChild(btn);
    towerButtons.push(btn);
  }
}

/* ------------------------------ Renderização --------------------------- */

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPath() {
  const theme = WORLDS[game.world] || WORLDS[0];
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(PATH[0].x, PATH[0].y);
  for (let i = 1; i < PATH.length; i++) ctx.lineTo(PATH[i].x, PATH[i].y);

  ctx.strokeStyle = theme.road1;
  ctx.lineWidth = TILE * 0.92;
  ctx.stroke();

  ctx.strokeStyle = theme.road2;
  ctx.lineWidth = TILE * 0.72;
  ctx.stroke();

  ctx.setLineDash([12, 14]);
  ctx.strokeStyle = hexToRgba(theme.accent, 0.3);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawHover() {
  if (game.state === 'over' || TowerFusion.isOpen()) return;
  if (game.mode === 'campaign' && (towerDropPreview || game.selected)) {
    CampaignScenery.paintPlacement(ctx, game.world, W, H, TILE);
  }
  const { c, r } = towerDropPreview ?? game.mouse;
  if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return;

  const def = TOWER_BY_ID[towerDropPreview ? towerDropPreview.id : game.selected];
  if (!def) return;
  const cx = c * TILE + TILE / 2;
  const cy = r * TILE + TILE / 2;
  const tile = key(c, r);
  const base = towerAt.get(tile);
  if (base) {
    const eligible = !fusionIssue(base, def);
    const price = eligible ? TowerFusion.quote(def, game.fusions).total : 0;
    ctx.strokeStyle = eligible && game.gold >= price ? '#c4b5fd' : '#f87171';
    ctx.lineWidth = 2;
    ctx.strokeRect(c * TILE + 2, r * TILE + 2, TILE - 4, TILE - 4);
    return;
  }
  const valid = !BLOCKED.has(tile) && game.gold >= App.getTowerCost(def) && !towerTileLimitIssue(def);
  const stats = App.getTowerStats(def);
  const drawRange = stats.range;

  if (drawRange > 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, drawRange, 0, Math.PI * 2);
    ctx.fillStyle = valid ? 'rgba(74,222,128,0.10)' : 'rgba(248,113,113,0.10)';
    ctx.fill();
    if (game.mode === 'campaign') {
      ctx.strokeStyle = '#20262686';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.strokeStyle = valid ? 'rgba(74,222,128,0.5)' : 'rgba(248,113,113,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.fillStyle = valid ? 'rgba(74,222,128,0.22)' : 'rgba(248,113,113,0.22)';
  ctx.fillRect(c * TILE + 4, r * TILE + 4, TILE - 8, TILE - 8);
  if (game.mode === 'campaign') {
    ctx.strokeStyle = valid ? '#b5ebaf' : '#eb9a89';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(c * TILE + 3, r * TILE + 3, TILE - 6, TILE - 6);
  }

  ctx.save();
  ctx.translate(cx, cy);
  if (window.TowerArt) {
    TowerArt.drawBattlefield(ctx, def, { t: PortMobile.animations ? animTime : 0, atk: 0, angle: -Math.PI / 2, alpha: 0.65, isPreview: true });
  } else {
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = def.color;
    ctx.fill();
  }
  ctx.restore();
}

function drawTower(t) {
  const motion = PortMobile.animations;
  const visuals = PortMobile.vfx;
  ctx.save();
  ctx.translate(t.x, t.y);
  if (window.TowerArt) {
    TowerArt.drawBattlefield(ctx, t.def, {
      t: motion ? animTime : 0, atk: motion ? t.attackAnim : 0, angle: motion ? t.angle : -Math.PI / 2,
      evolution: t.evolution, attackStyle: motion ? t.attackStyle : 0, visuals,
      charge: motion && t.def.workshop && t.target ? Math.max(0, 1 - t.cooldown / t.def.workshop.windup) : 0
    });
  } else {
    const def = t.def;
    const rar = RARITIES[def.rarity];
    ctx.fillStyle = '#1a2338';
    roundRect(-15, -15, 30, 30, 8);
    ctx.fill();
    ctx.strokeStyle = rar.color;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  if (App.isShiny(t.def.id)) {
    const pulse = motion && visuals ? 0.6 + 0.4 * Math.sin(animTime * 4 + t.x * 0.05) : 0.6;
    ctx.save();
    ctx.strokeStyle = 'rgba(253,224,71,' + (0.55 + pulse * 0.35).toFixed(3) + ')';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#fde047';
    if (visuals) ctx.shadowBlur = 10 + pulse * 8;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 19 + pulse * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const passive = App.getTowerPassive(t.def.id);
  if (passive) {
    const pc = passiveColor(passive);
    ctx.save();
    ctx.translate(t.x + 14, t.y - 14);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = pc;
    ctx.shadowColor = pc;
    if (visuals) ctx.shadowBlur = 7;
    ctx.fillRect(-3.2, -3.2, 6.4, 6.4);
    ctx.restore();
  }

  if (t.level > 1) {
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 9px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Lv' + TowerFusion.format(t.level), t.x, t.y + 23);
  }
}

function drawEnemy(e) {
  if (window.WorldArt) {
    WorldArt.drawEnemySprite(ctx, e, game, PortMobile.animations ? animTime : 0, PortMobile.vfx);
  } else {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (e.type === 'armored') {
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius - 4, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (e.type === 'healer') {
      ctx.fillStyle = '#0b1020';
      ctx.font = 'bold 14px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+', e.x, e.y);
    }
  }

  if (e.slowTimer > 0) {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.radius + 3, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(56,189,248,0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (e.magicSlowTimer > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.radius + 3, 0, Math.PI * 2);
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(192,132,252,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  if (e.burnTimer > 0) {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.radius + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(249,115,22,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (e.poisonTimer > 0) {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.radius + 9, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(74,222,128,0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  if (e.boss) {
    const labelY = Math.max(12, e.y - e.radius - 28);
    ctx.save();
    ctx.translate(e.x, labelY + 6);
    ctx.beginPath();
    ctx.moveTo(-11, 5);
    ctx.lineTo(-11, -5);
    ctx.lineTo(-4, 0);
    ctx.lineTo(0, -8);
    ctx.lineTo(4, 0);
    ctx.lineTo(11, -5);
    ctx.lineTo(11, 5);
    ctx.closePath();
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const title = e.type === 'raidboss' ? 'RAID BOSS'
      : e.type === 'olympian' ? 'ZEUS'
      : e.type === 'guardian' ? 'GUARDIÃO'
      : game.mode === 'coinRush' ? WORLDS[e.appearanceWorld].boss
      : game.mode === 'campaign' && !game.continuing && game.phase === PHASES_PER_WORLD - 1 && e.spawnWave === WAVES_PER_PHASE
        ? WORLDS[game.world].boss : 'BOSS';
    ctx.fillText(title, Math.max(76, Math.min(W - 76, e.x)), labelY - 2);
  }

  if (e.dummy) {
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.radius + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(125,211,252,0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#0b1020';
    ctx.font = 'bold 10px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NPC', e.x, e.y);
    return;
  }

  const w = e.radius * 2.2;
  const ratio = Math.max(0, e.hp / e.maxHp);
  const bx = e.x - w / 2;
  const by = e.y - e.radius - (e.boss ? 13 : 9);
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(bx - 1, by - 1, w + 2, 6);
  ctx.fillStyle = ratio > 0.5 ? '#4ade80' : ratio > 0.25 ? '#facc15' : '#ef4444';
  ctx.fillRect(bx, by, w * ratio, 4);
}

function drawProjectile(p) {
  if (!PortMobile.vfx) {
    ctx.fillStyle = p.def.color;
    if (p instanceof WorkshopCombat.Volley) {
      for (const { at } of p.bolts) ctx.fillRect(at.x - 2, at.y - 2, 4, 4);
    } else {
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
    return;
  }
  if (p instanceof WorkshopCombat.Volley) {
    ForgedTowerArt.combat(ctx, p);
    return;
  }
  if (window.TowerArt) {
    TowerArt.drawProjectile(ctx, p);
    return;
  }
  ctx.save();
  ctx.shadowColor = p.def.color;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
  ctx.fillStyle = p.def.color;
  ctx.fill();
  ctx.restore();
}

function drawParticle(p) {
  ctx.globalAlpha = Math.max(0, p.life / p.max);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

const formatHealth = new Intl.NumberFormat('pt-BR');

function enemyAtCanvas(x, y) {
  let best = null;
  let nearest = 1;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const enemy = enemies[i];
    if (enemy.dead || enemy.leaked) continue;
    const dx = x - enemy.x;
    const dy = y - enemy.y;
    const distance = (dx * dx + dy * dy) / (enemy.radius + 5) ** 2;
    if (distance < nearest) {
      nearest = distance;
      best = enemy;
    }
  }
  return best;
}

function drawEnemyTooltip(enemy, accent) {
  if (!enemy) return;
  const text = enemy.dummy ? 'Vida ilimitada' : 'Vida ' + formatHealth.format(Math.ceil(enemy.hp))
    + ' / ' + formatHealth.format(enemy.maxHp);
  ctx.save();
  ctx.font = '700 13px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const width = Math.ceil(ctx.measureText(text).width) + 20;
  const x = Math.max(4, Math.min(W - width - 4, enemy.x - width / 2));
  const above = enemy.y - enemy.radius - (enemy.boss ? 64 : 40);
  const y = above >= 4 ? above : Math.min(H - 29, enemy.y + enemy.radius + 8);
  roundRect(x, y, width, 25, 6);
  ctx.fillStyle = '#101827f5';
  ctx.fill();
  ctx.strokeStyle = accent || '#9ec1ec';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#f3f7ff';
  ctx.fillText(text, x + width / 2, y + 12.5);
  ctx.restore();
}

function pinnedEnemy() {
  if (pinnedEnemyId == null) return null;
  const enemy = enemies.find((e) => e.id === pinnedEnemyId && !e.dead && !e.leaked);
  if (!enemy) pinnedEnemyId = null;
  return enemy || null;
}

function drawPinnedEnemyMarker() {
  const enemy = pinnedEnemy();
  if (!enemy) return;
  ctx.save();
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.arc(enemy.x, enemy.y, enemy.radius + 7 + (PortMobile.animations ? Math.sin(animTime * 6) * 1.5 : 0), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawEnemyHealthTooltip() {
  if (game.paused) return;
  const pinned = pinnedEnemy();
  if (pinned) {
    drawEnemyTooltip(pinned, '#fde047');
    return;
  }
  if (game.mouse.c < 0 || game.mouse.r < 0 || game.mouse.c >= COLS || game.mouse.r >= ROWS) return;
  drawEnemyTooltip(enemyAtCanvas(game.mouse.x, game.mouse.y), '#9ec1ec');
}

function render() {
  if (window.WorldArt) {
    WorldArt.drawMapBackground(ctx, game, W, H, TILE, COLS, ROWS, PATH, GRID_PATH, animTime, PortMobile.vfx);
  } else {
    const theme = WORLDS[game.world] || WORLDS[0];
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, W, H);

    const grad = ctx.createRadialGradient(W / 2, H / 2, H * 0.15, W / 2, H / 2, H * 0.85);
    grad.addColorStop(0, 'rgba(255,255,255,0.04)');
    grad.addColorStop(1, 'rgba(0,0,0,0.38)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = hexToRgba(theme.accent, 0.06);
    ctx.lineWidth = 1;
    for (let c = 0; c <= COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(c * TILE, 0);
      ctx.lineTo(c * TILE, H);
      ctx.stroke();
    }
    for (let r = 0; r <= ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * TILE);
      ctx.lineTo(W, r * TILE);
      ctx.stroke();
    }

    drawPath();
  }
  drawHover();

  for (const t of towers) drawTower(t);
  for (const p of projectiles) drawProjectile(p);
  for (const e of enemies) drawEnemy(e);
  if (PortMobile.vfx) {
    for (const fx of effects) if (window.TowerArt) TowerArt.drawEffect(ctx, fx);
    for (const p of particles) drawParticle(p);
  }
  drawPinnedEnemyMarker();
  drawEnemyHealthTooltip();
}

/* ------------------------------ Entrada -------------------------------- */

function screenToCanvas(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (canvas.width / rect.width),
    y: (clientY - rect.top) * (canvas.height / rect.height)
  };
}

TowerDrag.bind(document.getElementById('towers'), {
  canDrag: () => Game.active && !game.paused && !PortMobile.blocked && (game.state === 'idle' || game.state === 'wave'),
  locate: (tower, hit, x, y) => {
    towerDropPreview = { id: tower.id, c: -1, r: -1 };
    if (hit !== canvas) return null;
    const point = screenToCanvas(x, y);
    towerDropPreview.c = Math.floor(point.x / TILE);
    towerDropPreview.r = Math.floor(point.y / TILE);
    return towerDropPreview;
  },
  clear: () => { towerDropPreview = null; },
  drop: (tower, { c, r }) => {
    PortMobile.setSellMode(false);
    tryBuild(c, r, tower.id);
  }
});

canvas.addEventListener('mousemove', (e) => {
  const p = screenToCanvas(e.clientX, e.clientY);
  game.mouse.x = p.x;
  game.mouse.y = p.y;
  game.mouse.c = Math.floor(p.x / TILE);
  game.mouse.r = Math.floor(p.y / TILE);
});

canvas.addEventListener('mouseleave', () => {
  game.mouse.c = -1;
  game.mouse.r = -1;
});

canvas.addEventListener('click', (e) => {
  if (!Game.active || game.state === 'over' || game.state === 'menu' || (PortMobile.enabled && (PortMobile.blocked || game.paused))) return;
  const p = screenToCanvas(e.clientX, e.clientY);
  const c = Math.floor(p.x / TILE);
  const r = Math.floor(p.y / TILE);
  if (PortMobile.sellMode) {
    if (sellTower(c, r)) PortMobile.setSellMode(false);
    return;
  }
  const enemy = enemyAtCanvas(p.x, p.y);
  if (enemy) {
    pinnedEnemyId = pinnedEnemyId === enemy.id ? null : enemy.id;
    return;
  }
  if (game.selected) {
    pinnedEnemyId = null;
    tryBuild(c, r);
  } else if (PortMobile.enabled || !sellTower(c, r)) {
    pinnedEnemyId = null;
  }
});

canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  if (PortMobile.enabled || !Game.active || game.state === 'over' || game.state === 'menu') return;
  const p = screenToCanvas(e.clientX, e.clientY);
  sellTower(Math.floor(p.x / TILE), Math.floor(p.y / TILE));
});

window.addEventListener('keydown', (e) => {
  if (!Game.active || game.paused || PortMobile.blocked || game.state === 'over' || game.state === 'menu') return;
  if (e.key === 'Escape') {
    game.selected = null;
    updateHud();
    return;
  }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= deckDefs.length) {
    selectTower(deckDefs[n - 1].id);
  }
});

/* ------------------------------ API / Loop ----------------------------- */

Game.startMatch = function (config) {
  config = config || { mode: 'campaign', world: 0, phase: 0, difficulty: 'normal' };
  if (!App.canStartWithDeck(config)) return;
  TowerDrag.cancel();
  TowerFusion.close();
  clearTimeout(showToast._t);
  document.getElementById('gameToast').classList.add('hidden');
  deckDefs = App.getDeck();

  game.config = config;
  game.mode = config.mode || 'campaign';
  syncAutoButtons();
  gameScreen.classList.toggle('training-layout', game.mode === 'training');
  gameScreen.classList.toggle('campaign-layout', game.mode !== 'training');
  skipBtn.textContent = game.mode === 'campaign' ? 'Pular Onda' : 'Adiantar Onda';
  const extractionDiff = game.mode === 'extraction' ? extractionDifficulty(config.difficulty) : null;
  game.difficulty = extractionDiff?.id || config.difficulty || 'normal';
  game.world = config.world || 0;
  game.phase = config.phase || 0;
  game.sceneryDetail = CampaignScenery.newDetail(game);
  game.raidWorld = RAID_WORLDS[config.raidWorld] ? config.raidWorld : 'terra';
  const endlessId = config.endlessDifficulty || (config.extremeEndless ? 'extremo' : 'normal');
  game.endlessDifficulty = ENDLESS_DIFFICULTIES.find(tier => tier.id === endlessId) || ENDLESS_DIFFICULTIES[0];
  game.extraction = extractionSettings(config.extractionStartHp, config.extractionGrowthPct);
  if (window.WorldArt) setMapPath(WorldArt.getGridPath(game));

  const diff = extractionDiff || DIFFICULTIES_BY_ID[game.difficulty] || DIFFICULTIES_BY_ID.normal;
  const ranked = game.mode === 'campaign' || game.mode === 'extraction';
  game.diffHpMult = ranked ? diff.hp : 1;
  game.diffSpeedMult = (ranked ? diff.speed : 1) * (game.mode === 'extraction' ? 1.10 : 1);
  game.rewardMult = ranked ? diff.reward : game.mode === 'training' ? 0 : 1;
  game.evoMult = ranked ? diff.evo : game.mode === 'training' ? 0.55 : game.mode === 'raid' ? 1.12 : 1;
  game.maxWave = game.mode === 'campaign' ? WAVES_PER_PHASE
    : (game.mode === 'raid' ? RAID_WAVES : (game.mode === 'extraction' ? EXTRACTION_WAVES : Infinity));

  game.maxLives = game.mode === 'training' ? 9999 : game.mode === 'coinRush' ? 1 : ranked ? diff.lives : 20;
  game.lives = game.maxLives;
  game.gold = startingGoldFor(config);
  game.score = 0;
  game.wave = 0;
  game.waveProgress.clear();
  game.wavesCleared = 0;
  game.state = 'idle';
  game.selected = null;
  game.mouse.c = game.mouse.r = -1;
  game.paused = false;
  game.fusions = 0;
  game.spawnQueue = [];
  game.spawnTimer = 0;
  game.raidTimer = 0;
  setGameSpeed(1);
  game.autoStartTimer = 1.2;
  game.damageByCard = {};
  game.damageReports = [];
  game.builtTowers.clear();
  game.matchXp = 0;
  game.evoResult = null;
  game.rewards = { gems: 0, coins: 0, gold: 0, crystals: 0, food: {} };
  game.evoApplied = false;
  game.continuing = false;
  game.phaseCleared = false;
  game.levelStart = {};
  for (const def of deckDefs) game.levelStart[def.id] = App.getTowerLevel(def.id);

  towers.length = 0;
  pinnedEnemyId = null;
  enemies.length = 0;
  projectiles.length = 0;
  particles.length = 0;
  effects.length = 0;
  animTime = 0;
  towerAt = new Map();

  if (game.mode === 'training') spawnTrainingDummies();

  overlayPrimary = null;
  overlayMenu = null;
  overlay.classList.add('hidden');
  buildTowerButtons();
  Game.active = true;
  if (!gameScreen.classList.contains('hidden')) window.GameAudio?.enterMatch(game);
  last = performance.now();
  updateHud();
  render();
};

Game.stop = function () {
  TowerDrag.cancel();
  TowerFusion.close();
  // Sair no meio da partida nao concede XP: a recompensa so e entregue no fim.
  Game.active = false;
  game.state = 'menu';
  game.paused = false;
  overlay.classList.add('hidden');
};

Game.continueEndless = function () {
  if (!game.phaseCleared) return;
  game.continuing = true;
  game.maxWave = Infinity;
  game.evoApplied = false;
  game.matchXp = 0;
  game.evoResult = null;
  game.state = 'idle';
  game.paused = false;
  game.spawnQueue = [];
  game.spawnTimer = 0;
  game.selected = null;
  game.autoStartTimer = 1.2;
  Game.active = true;
  App.showScreen('game');
  window.GameAudio?.enterMatch(game);
  last = performance.now();
  updateHud();
  render();
  showToast('Modo infinito liberado! Chefes a cada 10 ondas.');
};

function animate(now) {
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.05) dt = 0.05;
  if (Game.active && !PortMobile.blocked) {
    if (!game.paused) {
      if (PortMobile.vfx) CampaignScenery.advanceDetail(game, dt, game.state === 'idle' || enemies.length === 0);
      // Multiplica o tempo do jogo e divide em passos curtos para manter
      // colisões e deslocamentos estáveis em 2x e 4x.
      const scaled = dt * (game.speed || 1);
      const steps = Math.max(1, Math.ceil(scaled / 0.05));
      const step = scaled / steps;
      for (let i = 0; i < steps; i++) {
        animTime += step;
        if (game.state === 'idle' || game.state === 'wave') update(step);
        else updateParticles(step);
      }
    }
    const fullEffects = PortMobile.vfx && PortMobile.animations;
    if ((!PortMobile.enabled || !gameScreen.classList.contains('hidden')) && (fullEffects || now - lastRender >= 32)) {
      lastRender = now;
      render();
    }
  }
  requestAnimationFrame(animate);
}

startBtn.addEventListener('click', startWave);
document.getElementById('mobileSell')?.addEventListener('click', () => {
  if (!PortMobile.sellMode) return;
  game.selected = null;
  TowerDrag.cancel();
  updateHud();
});
skipBtn.addEventListener('click', callNextEarly);
for (const btn of speedBtns) {
  btn.addEventListener('click', () => setGameSpeed(Number(btn.dataset.speed) || 1));
}
autoStartBtn.addEventListener('click', toggleAutoStart);
autoSkipBtn.addEventListener('click', toggleAutoSkip);
syncAutoButtons();
document.getElementById('ovBtn').addEventListener('click', () => {
  if (overlayPrimary) overlayPrimary();
});
document.getElementById('ovMenu').addEventListener('click', () => {
  if (overlayMenu) overlayMenu();
  else App.showCampaign();
});
document.getElementById('btnLeave').addEventListener('click', () => {
  if (!Game.active) return;
  TowerDrag.cancel();
  game.paused = true;
  document.getElementById('pauseModal').classList.remove('hidden');
  window.GameAudio?.enterMenu();
});
document.getElementById('btnPauseResume').addEventListener('click', () => {
  game.paused = false;
  last = performance.now();
  document.getElementById('pauseModal').classList.add('hidden');
  window.GameAudio?.enterMatch(game);
});
document.getElementById('btnPauseQuit').addEventListener('click', () => {
  document.getElementById('pauseModal').classList.add('hidden');
  game.paused = false;
  const mode = game.mode;
  if (mode === 'coinRush') {
    endGame(false);
    return;
  }
  Game.stop();
  game.evoResult = null;
  showMatchReport({
    win: false,
    title: mode === 'training' ? 'Treinamento encerrado' : 'Partida encerrada',
    sub: 'Ondas concluídas: ' + game.wavesCleared + ' · Pontos ' + game.score,
    buttons: [
      mode === 'campaign'
        ? { label: 'Voltar à Campanha', cls: 'btn-green', onClick: () => App.showCampaign() }
        : { label: 'Voltar aos Modos', cls: 'btn-green', onClick: () => App.showModes() },
      { label: 'Tela inicial', cls: 'btn-ghost', onClick: () => App.goHome() }
    ]
  });
});

requestAnimationFrame(animate);
