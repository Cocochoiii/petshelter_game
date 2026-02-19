// ══════════════════════════════════════════
// ANIMAL PERSONALITY + REPUTATION SYSTEM
// ══════════════════════════════════════════

// ═══ PERSONALITY TRAITS ═══
// Each animal gets 2 traits that affect gameplay
export const TRAITS = {
  water_lover: { name: 'Water Lover', icon: 'drop', desc: 'Loves baths! Cleaning is 50% more effective', effect: { clean_boost: 1.5 } },
  water_shy: { name: 'Water Shy', icon: 'drop', desc: 'Hates water. Cleaning takes more effort', effect: { clean_penalty: 0.6 } },
  foodie: { name: 'Foodie', icon: 'bowl', desc: 'Lives to eat! Feeding gives bonus happiness', effect: { feed_happy_bonus: 15 } },
  picky_eater: { name: 'Picky Eater', icon: 'bowl', desc: 'Only eats the good stuff. Feeding is less effective', effect: { feed_penalty: 0.7 } },
  explorer: { name: 'Explorer', icon: 'leaf', desc: 'Loves adventures! Walking gives double happiness', effect: { walk_boost: 2 } },
  homebody: { name: 'Homebody', icon: 'home', desc: 'Prefers staying inside. Walking gives less happiness', effect: { walk_penalty: 0.6 } },
  social_butterfly: { name: 'Social Butterfly', icon: 'heart', desc: 'Makes friends easily! Faster social bonding', effect: { social_boost: 2 } },
  loner: { name: 'Loner', icon: 'star', desc: 'Prefers alone time. Slower to make friends', effect: { social_penalty: 0.5 } },
  quick_learner: { name: 'Quick Learner', icon: 'cap', desc: 'Picks up tricks fast! Training is more effective', effect: { train_boost: 1.5 } },
  stubborn: { name: 'Stubborn', icon: 'exclam', desc: 'Hard to train but very loyal once bonded', effect: { train_penalty: 0.6, loyalty_boost: 1.5 } },
  cuddler: { name: 'Cuddler', icon: 'heart', desc: 'Loves being petted! Petting gives more affection', effect: { pet_boost: 2 } },
  energetic: { name: 'Energetic', icon: 'star', desc: 'Full of energy! Needs more exercise but heals faster', effect: { walk_need: 1.3, heal_boost: 1.3 } },
  gentle: { name: 'Gentle', icon: 'heart', desc: 'Calm and sweet. Great with children and elderly adopters', effect: { adopt_bonus_gentle: 15 } },
  brave: { name: 'Brave', icon: 'star', desc: 'Fearless! Less affected by storms and loud noises', effect: { storm_resist: true } },
  playful: { name: 'Playful', icon: 'ball', desc: 'Always wants to play! Playground gives extra joy', effect: { play_boost: 1.5 } },
};

const TRAIT_KEYS = Object.keys(TRAITS);

// Assign 2 random traits to an animal (deterministic from id)
export function getAnimalTraits(animalId) {
  // Use id as seed for consistent traits
  const seed = animalId * 7919 + 1301;
  const i1 = Math.abs(seed) % TRAIT_KEYS.length;
  let i2 = Math.abs(seed * 3 + 7) % TRAIT_KEYS.length;
  if (i2 === i1) i2 = (i2 + 1) % TRAIT_KEYS.length;
  return [TRAITS[TRAIT_KEYS[i1]], TRAITS[TRAIT_KEYS[i2]]];
}

// Check if animal has a specific trait effect
export function hasTrait(animalId, effectKey) {
  const traits = getAnimalTraits(animalId);
  return traits.some(t => t.effect[effectKey] !== undefined);
}

export function getTraitValue(animalId, effectKey, defaultVal = 1) {
  const traits = getAnimalTraits(animalId);
  for (const t of traits) {
    if (t.effect[effectKey] !== undefined) return t.effect[effectKey];
  }
  return defaultVal;
}

// ═══ REPUTATION LEVELS ═══
export const REP_LEVELS = [
  { level: 1, name: 'Newcomer', minRep: 0, perks: 'Basic shelter operations', color: '#9A8478' },
  { level: 2, name: 'Caretaker', minRep: 25, perks: 'Adopters visit more often', color: '#5CB85C' },
  { level: 3, name: 'Guardian', minRep: 60, perks: 'VIP adopters appear + media coverage events', color: '#5BA4E5' },
  { level: 4, name: 'Champion', minRep: 120, perks: 'Government grants + rare animals arrive', color: '#9B72CF' },
  { level: 5, name: 'Legend', minRep: 200, perks: 'Celebrity adopters + sponsorship deals', color: '#F5C542' },
  { level: 6, name: 'Icon', minRep: 350, perks: 'Shelter of the Year award + all bonuses', color: '#E8668A' },
];

export function getRepLevel(rep) {
  for (let i = REP_LEVELS.length - 1; i >= 0; i--) {
    if (rep >= REP_LEVELS[i].minRep) return REP_LEVELS[i];
  }
  return REP_LEVELS[0];
}

export function getNextRepLevel(rep) {
  for (const lv of REP_LEVELS) {
    if (rep < lv.minRep) return lv;
  }
  return null;
}

// ═══ COLLECTION / ENCYCLOPEDIA ═══
// Track which breeds have been seen/adopted
export function getBreedCollection(animals, adoptedAnimals) {
  const allBreeds = new Map();
  // All possible breeds from constants
  const breeds = [
    { species: 'dog', breed: 'Golden Retriever', rarity: 'common' },
    { species: 'cat', breed: 'Tabby', rarity: 'common' },
    { species: 'cat', breed: 'Black Cat', rarity: 'common' },
    { species: 'dog', breed: 'Labrador', rarity: 'common' },
    { species: 'cat', breed: 'Persian', rarity: 'uncommon' },
    { species: 'dog', breed: 'Bulldog', rarity: 'common' },
    { species: 'cat', breed: 'Siamese', rarity: 'uncommon' },
    { species: 'cat', breed: 'Russian Blue', rarity: 'uncommon' },
    { species: 'dog', breed: 'Beagle', rarity: 'common' },
    { species: 'cat', breed: 'Tuxedo Cat', rarity: 'common' },
    { species: 'dog', breed: 'Poodle', rarity: 'uncommon' },
    { species: 'cat', breed: 'Orange Tabby', rarity: 'common' },
    { species: 'dog', breed: 'Husky', rarity: 'uncommon' },
    { species: 'cat', breed: 'Sphynx', rarity: 'rare' },
    { species: 'dog', breed: 'Dalmatian', rarity: 'uncommon' },
    { species: 'cat', breed: 'Scottish Fold', rarity: 'rare' },
    { species: 'dog', breed: 'German Shepherd', rarity: 'uncommon' },
    { species: 'dog', breed: 'Corgi', rarity: 'uncommon' },
    { species: 'dog', breed: 'Shiba Inu', rarity: 'rare' },
    { species: 'cat', breed: 'Calico', rarity: 'common' },
    { species: 'rabbit', breed: 'Holland Lop', rarity: 'uncommon' },
    { species: 'rabbit', breed: 'Lionhead', rarity: 'uncommon' },
    { species: 'rabbit', breed: 'Angora', rarity: 'rare' },
    { species: 'dog', breed: 'Australian Shepherd', rarity: 'uncommon' },
    { species: 'cat', breed: 'Maine Coon', rarity: 'rare' },
    { species: 'dog', breed: 'Great Dane', rarity: 'rare' },
    { species: 'cat', breed: 'British Shorthair', rarity: 'uncommon' },
    { species: 'dog', breed: 'Chihuahua', rarity: 'common' },
    { species: 'rabbit', breed: 'Mini Rex', rarity: 'uncommon' },
    { species: 'cat', breed: 'White Persian', rarity: 'rare' },
  ];

  breeds.forEach(b => allBreeds.set(b.breed, { ...b, seen: false, adopted: false }));

  // Mark seen/adopted
  [...animals, ...(adoptedAnimals || [])].forEach(a => {
    if (allBreeds.has(a.breed)) {
      const entry = allBreeds.get(a.breed);
      entry.seen = true;
      if (a.is_adopted) entry.adopted = true;
    }
  });

  return Array.from(allBreeds.values());
}
