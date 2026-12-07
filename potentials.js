'use strict';

const POTENTIAL_FACTORS = { xp: 'XP', damage: 'Dano', shiny: 'Chance Shiny' };
const POTENTIAL_GRADES = {
  C:   { bonus: -20, weight: 18, color: '#ffb0a6' },
  B:   { bonus: 0,   weight: 42, color: '#c3d4ea' },
  A:   { bonus: 10,  weight: 26, color: '#88e4b7' },
  S:   { bonus: 20,  weight: 10, color: '#8fd6ff' },
  SS:  { bonus: 40,  weight: 3,  color: '#d3acff' },
  SSS: { bonus: 70,  weight: 1,  color: '#ffe384' }
};
const POTENTIAL_KEYS = Object.keys(POTENTIAL_FACTORS);
const NEUTRAL_POTENTIAL = Object.freeze({ xp: 'B', damage: 'B', shiny: 'B' });

function rollPotentialGrade(random = Math.random, luck = 1) {
  const grades = Object.keys(POTENTIAL_GRADES);
  const weights = SkillTree.rarityWeights(grades.map(grade => POTENTIAL_GRADES[grade].weight), luck);
  return grades[SkillTree.weightedIndex(weights, random)];
}

function normalizeTowerPotential(raw, random = Math.random, luck = 1) {
  return Object.fromEntries(POTENTIAL_KEYS.map(key => {
    const grade = raw?.[key];
    return [key, Object.hasOwn(POTENTIAL_GRADES, grade) ? grade : rollPotentialGrade(random, luck)];
  }));
}

function normalizePotentialLocks(raw) {
  return Array.isArray(raw) ? POTENTIAL_KEYS.filter(key => raw.includes(key)) : [];
}

function potentialMultiplier(grade) {
  return 1 + POTENTIAL_GRADES[grade].bonus / 100;
}

function potentialShinyChance(grade, baseChance) {
  const bonus = POTENTIAL_GRADES[grade].bonus;
  return bonus > 0 ? bonus : baseChance * (1 + bonus / 100);
}
