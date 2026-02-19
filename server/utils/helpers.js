export const clamp = (v, min=0, max=100) => Math.max(min, Math.min(max, Math.round(v)));
export const randInt = (a, b) => Math.floor(Math.random()*(b-a+1))+a;
export const pick = arr => arr[Math.floor(Math.random()*arr.length)];

export function pickWeightedAnimal(templates) {
  const w = { common:50, uncommon:30, rare:15 };
  const pool = templates.flatMap(t => Array(w[t.rarity]||30).fill(t));
  return pick(pool);
}

export function calcAdoptability(a) {
  return clamp(Math.round(a.hygiene*0.25 + a.happiness*0.3 + a.health*0.3 + a.hunger*0.15));
}

export function calcMatch(animal, adopter) {
  let s = 40;
  if (adopter.preference_species) s += adopter.preference_species === animal.species ? 20 : -10;
  if (adopter.preference_personality && adopter.preference_personality === animal.personality) s += 20;
  if (animal.adoptability >= 80) s += 15; else if (animal.adoptability >= 60) s += 10; else if (animal.adoptability >= 40) s += 5;
  s += Math.floor(adopter.love_level/20) + Math.floor(adopter.patience/25);
  return clamp(s, 10, 100);
}
