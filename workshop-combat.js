'use strict';

const WorkshopCombat = (() => {
  const isLive = e => e && !e.dead && !e.leaked;
  const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const position = ({ x, y }) => ({ x, y });
  const angleTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);

  function targetFor(def, source, enemies) {
    let best = null;
    let bestScore = -Infinity;
    for (const enemy of enemies) {
      if (!isLive(enemy)) continue;
      const dist = distance(source, enemy);
      if (dist > source.range + (enemy.radius || 0)) continue;
      const score = [enemy.distTraveled ?? 0, -dist, -enemy.hp, enemy.hp][def.workshop.temperament];
      if (!best || score > bestScore) {
        best = enemy;
        bestScore = score;
      }
    }
    return best;
  }

  function muzzle(def, source, angle, charge = 1, recoil = 0) {
    const reach = muzzleReach(def.workshop.weapon, charge, recoil);
    return { x: source.x + Math.cos(angle) * reach, y: source.y + Math.sin(angle) * reach };
  }

  function muzzleReach(weapon, charge, recoil) {
    const extension = weapon === 5 ? (charge - 1) * 9 : 0;
    const kick = weapon === 4 ? 5 : weapon === 5 ? 1 : 2.8;
    return ForgedTowers.weapons[weapon].muzzle + extension - recoil * kick;
  }

  function conditionalDamage(def, enemy, amount) {
    const core = def.workshop.material;
    if (core.execute && Number.isFinite(enemy.maxHp) && enemy.hp <= enemy.maxHp * 0.30) amount *= core.execute;
    if (core.boss && enemy.boss) amount *= core.boss;
    return amount;
  }

  class Volley {
    constructor(def, source, target, damage, { enemies, hit, random = Math.random, time = 0, visuals = true }) {
      this.def = def;
      this.source = source;
      this.body = position(source);
      this.target = target;
      this.damage = damage;
      this.enemies = enemies;
      this.hit = hit;
      this.random = random;
      this.time = time;
      this.visuals = visuals;
      this.age = 0;
      this.dead = false;
      this.bolts = [];
      this.flashes = [];
      this.jobs = [];
      this.fire(target);
    }

    amount() {
      const { min, max } = this.def.workshop.power;
      return min === max ? this.damage : this.damage * (min + this.random() * (max - min));
    }

    flash(kind, data, life = 0.32) {
      if (this.visuals) this.flashes.push({ kind, ...data, age: 0, life });
    }

    strike(enemy, amount) {
      if (!isLive(enemy)) return;
      this.hit(enemy, this.def, amount, this.source);
      this.flash('impact', { at: position(enemy) });
    }

    homing(target, from, amount) {
      this.bolts.push({ kind: 'homing', from, at: position(from), target, last: position(target), angle: angleTo(from, target), amount, age: 0 });
    }

    fire(target) {
      const { pattern, behavior } = this.def.workshop;
      const direction = angleTo(this.body, target);
      const from = muzzle(this.def, this.body, direction);
      this.flash('muzzle', { at: from, angle: direction }, 0.18);
      if (pattern === 0 || pattern === 5) {
        this.homing(target, from, this.amount());
        if (pattern === 5) {
          for (let i = 1; i < behavior.shots; i++) this.jobs.push({ kind: 'burst', when: i * behavior.interval });
        }
      } else if (pattern === 1) {
        this.flash('beam', { from, to: position(target) });
        this.strike(target, this.amount());
      } else if (pattern === 2) {
        this.flash('cone', { at: this.body, offset: distance(this.body, from), angle: direction, range: this.source.range, halfAngle: behavior.halfAngle });
        const targets = this.enemies.filter(enemy => {
          if (!isLive(enemy) || distance(this.body, enemy) > this.source.range + (enemy.radius || 0)) return false;
          const delta = angleTo(this.body, enemy) - direction;
          return Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta))) <= behavior.halfAngle;
        }).sort((a, b) => distance(this.body, a) - distance(this.body, b));
        const amount = this.amount();
        const ordered = [target, ...targets.filter(enemy => enemy !== target)];
        for (const enemy of ordered.slice(0, behavior.max)) this.strike(enemy, amount);
      } else if (pattern === 3) {
        const amount = this.amount();
        const visited = new Set();
        let next = target;
        let start = from;
        for (const multiplier of behavior.falls) {
          const end = position(next);
          this.flash('arc', { from: start, to: end });
          this.strike(next, amount * multiplier);
          visited.add(next);
          start = end;
          next = this.enemies.filter(enemy => isLive(enemy) && !visited.has(enemy) && distance(end, enemy) <= behavior.radius)
            .sort((a, b) => distance(end, a) - distance(end, b))[0];
          if (!next) break;
        }
      } else if (pattern === 4) {
        const angle = angleTo(from, target);
        const length = Math.max(this.source.range - distance(this.body, from), distance(from, target));
        this.bolts.push({ kind: 'pierce', from, at: position(from), angle, length, traveled: 0, amount: this.amount(), visited: new Set(), age: 0 });
      } else if (pattern === 6) {
        const to = position(target);
        const delay = Math.max(behavior.minDelay, Math.min(behavior.maxDelay, distance(from, to) / 205));
        this.jobs.push({ kind: 'mortar', from, at: to, when: delay, radius: behavior.radius, amount: this.amount() });
      } else {
        const at = position(target);
        this.flash('cast', { from, to: at }, 0.22);
        this.jobs.push({ kind: 'field', at, when: behavior.pulse, pulseIndex: 1, radius: behavior.radius });
      }
    }

    advanceJob(job) {
      const { behavior } = this.def.workshop;
      if (job.kind === 'burst') {
        const target = isLive(this.target) ? this.target : targetFor(this.def, this.source, this.enemies);
        if (target) {
          const angle = angleTo(this.body, target);
          this.source.angle = angle;
          this.source.attackAnim = 1;
          const from = muzzle(this.def, this.body, angle);
          this.flash('muzzle', { at: from, angle }, 0.18);
          this.homing(target, from, this.amount());
        }
        return false;
      }
      if (job.kind === 'mortar') {
        this.flash('blast', { at: job.at, radius: job.radius }, 0.42);
        for (const enemy of this.enemies) {
          if (isLive(enemy) && distance(job.at, enemy) <= job.radius + (enemy.radius || 0)) this.strike(enemy, job.amount);
        }
        return false;
      }
      const amount = this.amount();
      const lastHit = this.source.workshopFieldHits ??= new WeakMap();
      const now = this.time + job.when;
      for (const enemy of this.enemies) {
        if (!isLive(enemy) || distance(job.at, enemy) > job.radius + (enemy.radius || 0)) continue;
        if (now - (lastHit.get(enemy) ?? -Infinity) < behavior.pulse - 1e-7) continue;
        lastHit.set(enemy, now);
        this.strike(enemy, amount);
      }
      this.flash('pulse', { at: job.at, radius: job.radius }, 0.23);
      job.pulseIndex++;
      job.when = job.pulseIndex * behavior.pulse;
      return job.when <= behavior.duration + 1e-7;
    }

    advanceBolt(bolt, dt, speed) {
      bolt.age += dt;
      if (bolt.kind === 'homing') {
        if (isLive(bolt.target)) bolt.last = position(bolt.target);
        const gap = distance(bolt.at, bolt.last);
        if (gap <= speed * dt) { this.strike(bolt.target, bolt.amount); return false; }
        bolt.angle = angleTo(bolt.at, bolt.last);
        bolt.at.x += Math.cos(bolt.angle) * speed * dt;
        bolt.at.y += Math.sin(bolt.angle) * speed * dt;
        return bolt.age < 4;
      }
      const end = Math.min(bolt.length, bolt.traveled + speed * dt);
      const dx = Math.cos(bolt.angle), dy = Math.sin(bolt.angle);
      const collided = [];
      for (const enemy of this.enemies) {
        if (!isLive(enemy) || bolt.visited.has(enemy)) continue;
        const x = enemy.x - bolt.from.x, y = enemy.y - bolt.from.y;
        const projection = x * dx + y * dy;
        const cross = x * dy - y * dx;
        const radius = (enemy.radius || 0) + 2;
        const intersection = radius ** 2 - cross ** 2;
        if (intersection < 0) continue;
        const side = Math.sqrt(intersection);
        if (projection + side >= bolt.traveled && projection - side <= end) collided.push({ enemy, entry: projection - side });
      }
      collided.sort((a, b) => a.entry - b.entry);
      const falls = this.def.workshop.behavior.falls;
      for (const { enemy } of collided) {
        this.strike(enemy, bolt.amount * falls[bolt.visited.size]);
        bolt.visited.add(enemy);
        if (bolt.visited.size === falls.length) return false;
      }
      bolt.traveled = end;
      bolt.at.x = bolt.from.x + dx * end;
      bolt.at.y = bolt.from.y + dy * end;
      return end < bolt.length;
    }

    update(dt) {
      this.age += dt;
      for (const event of this.flashes) event.age += dt;
      this.flashes = this.flashes.filter(event => event.age < event.life);
      this.bolts = this.bolts.filter(bolt => this.advanceBolt(bolt, dt, this.def.projSpeed));
      this.jobs = this.jobs.filter(job => {
        while (this.age + 1e-7 >= job.when) if (!this.advanceJob(job)) return false;
        return true;
      });
      this.dead = !this.jobs.length && !this.bolts.length && !this.flashes.length;
    }
  }

  return { targetFor, muzzle, muzzleReach, conditionalDamage, Volley };
})();
