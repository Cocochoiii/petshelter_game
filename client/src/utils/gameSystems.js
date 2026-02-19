// ═══════════════════════════════════════
// PET PARADISE — ADVANCED GAME SYSTEMS
// Daily Challenges, Weather Effects, Economy,
// Emergency Events, Growth, Volunteers, Community
// ═══════════════════════════════════════

// ═══ 1. DAILY CHALLENGE SYSTEM ═══
const CHALLENGE_POOL = [
  { id: 'feed5', desc: 'Feed 5 animals', icon: 'bowl', target: 5, action: 'feed', reward: { coins: 40 } },
  { id: 'clean3', desc: 'Bathe 3 animals', icon: 'drop', target: 3, action: 'clean', reward: { coins: 30 } },
  { id: 'heal2', desc: 'Heal 2 animals', icon: 'pill', target: 2, action: 'heal', reward: { coins: 50 } },
  { id: 'walk4', desc: 'Walk 4 animals', icon: 'leaf', target: 4, action: 'walk', reward: { coins: 35 } },
  { id: 'train3', desc: 'Train 3 animals', icon: 'cap', target: 3, action: 'train', reward: { coins: 45 } },
  { id: 'pet6', desc: 'Pet 6 animals', icon: 'heart', target: 6, action: 'pet', reward: { coins: 25 } },
  { id: 'adopt1', desc: 'Find 1 forever home', icon: 'home', target: 1, action: 'adopt', reward: { coins: 80, rep: 10 } },
  { id: 'rescue2', desc: 'Rescue 2 strays', icon: 'paw', target: 2, action: 'rescue', reward: { coins: 60 } },
  { id: 'scene3', desc: 'Use 3 special activities', icon: 'star', target: 3, action: 'scene', reward: { coins: 55 } },
  { id: 'earn200', desc: 'Earn 200 coins today', icon: 'coin', target: 200, action: 'earn', reward: { coins: 50, rep: 5 } },
];

export function generateDailyChallenges(day) {
  // Pick 3 random unique challenges seeded by day
  const seed = day * 7919;
  const shuffled = [...CHALLENGE_POOL].sort((a, b) => {
    const ha = ((seed + a.id.charCodeAt(0)) * 2654435761) % 100;
    const hb = ((seed + b.id.charCodeAt(0)) * 2654435761) % 100;
    return ha - hb;
  });
  return shuffled.slice(0, 3).map(c => ({ ...c, progress: 0, completed: false }));
}

export function getChallengeState() {
  try { return JSON.parse(localStorage.getItem('pp_challenges') || '{}'); } catch { return {}; }
}

export function saveChallengeState(state) {
  localStorage.setItem('pp_challenges', JSON.stringify(state));
}

export function updateChallenge(action, amount = 1) {
  const state = getChallengeState();
  if (!state.challenges) return state;
  let changed = false;
  state.challenges.forEach(c => {
    if (!c.completed && c.action === action) {
      c.progress = Math.min(c.target, c.progress + amount);
      if (c.progress >= c.target) { c.completed = true; changed = true; }
    }
  });
  if (changed) saveChallengeState(state);
  return state;
}

// ═══ 2. WEATHER SYSTEM ═══
export const WEATHER_TYPES = {
  sunny: { name: 'Sunny', effects: { happiness: +2, health: 0, hygiene: 0 }, color: '#FFD93D' },
  cloudy: { name: 'Cloudy', effects: { happiness: 0, health: 0, hygiene: 0 }, color: '#B0B0B0' },
  rainy: { name: 'Rainy', effects: { happiness: -3, health: -2, hygiene: -5 }, color: '#6AAED6' },
  stormy: { name: 'Stormy', effects: { happiness: -5, health: -4, hygiene: -8 }, color: '#505070' },
  snowy: { name: 'Snowy', effects: { happiness: -2, health: -3, hygiene: 0 }, needsWarmth: true, color: '#E0E8F0' },
  hot: { name: 'Heat Wave', effects: { happiness: -4, health: -2, hygiene: -3 }, needsWater: true, color: '#FF8A65' },
};

export function getWeather(day) {
  const seed = (day * 13397) % 100;
  if (seed < 35) return 'sunny';
  if (seed < 55) return 'cloudy';
  if (seed < 72) return 'rainy';
  if (seed < 82) return 'stormy';
  if (seed < 92) return 'snowy';
  return 'hot';
}

// ═══ 3. ECONOMY SYSTEM ═══
export function calculateDailyIncome(gameState, adoptedCount) {
  let income = 0;
  // Base daily income from reputation
  income += Math.floor((gameState?.reputation || 0) * 0.5);
  // Donation letters from adopted animals (diminishing)
  income += Math.min(adoptedCount * 3, 60);
  // Sponsor contracts at high reputation
  if ((gameState?.reputation || 0) >= 60) income += 20; // Guardian level
  if ((gameState?.reputation || 0) >= 120) income += 40; // Champion level
  if ((gameState?.reputation || 0) >= 200) income += 80; // Legend level
  return income;
}

export function getVIPAdopters(reputation) {
  const vips = [];
  if (reputation >= 60) vips.push({ name: 'The Hendersons', bonus: 30, pref: 'trained', desc: 'Wealthy family, pays premium for well-trained pets' });
  if (reputation >= 120) vips.push({ name: 'Mayor Williams', bonus: 50, pref: 'healthy', desc: 'Public figure, great PR for healthy adoptions' });
  if (reputation >= 200) vips.push({ name: 'Celebrity Chef Rosa', bonus: 80, pref: 'rare', desc: 'Social media star, massive visibility boost' });
  return vips;
}

// ═══ 4. EMERGENCY EVENTS ═══
const EMERGENCIES = [
  { id: 'flu', name: 'Flu Outbreak!', desc: 'Several animals are showing symptoms!', icon: 'pill',
    effect: 'All animals lose 20 health', onFail: 'Animals lose 40 health', timeLimit: 2,
    task: 'Heal 3 animals before 2 days pass', action: 'heal', target: 3,
    reward: { coins: 150, rep: 15 }, penalty: { rep: -10 } },
  { id: 'storm', name: 'Severe Storm!', desc: 'Thunder scaring the animals!', icon: 'rain',
    effect: 'All animals lose 25 happiness', onFail: 'Animals lose 50 happiness', timeLimit: 1,
    task: 'Pet 5 animals to calm them', action: 'pet', target: 5,
    reward: { coins: 100, rep: 10 }, penalty: { rep: -5 } },
  { id: 'escape', name: 'Pen Break!', desc: 'A storm damaged the pens!', icon: 'exclam',
    effect: 'Need urgent repairs', onFail: 'Lose 1 pen capacity', timeLimit: 2,
    task: 'Spend 100 coins on repairs', action: 'spend', target: 100,
    reward: { coins: 50, rep: 20 }, penalty: { rep: -15 } },
  { id: 'heatwave', name: 'Heat Wave!', desc: 'Dangerously hot temperatures!', icon: 'sun',
    effect: 'Animals losing health fast', onFail: 'Mass dehydration', timeLimit: 1,
    task: 'Feed 4 animals (hydrate)', action: 'feed', target: 4,
    reward: { coins: 120, rep: 12 }, penalty: { rep: -8 } },
  { id: 'visitor', name: 'VIP Visitor!', desc: 'A celebrity wants to adopt!', icon: 'star',
    effect: 'Huge opportunity for reputation', onFail: 'Miss the opportunity', timeLimit: 1,
    task: 'Get 1 animal to 80%+ adoptability', action: 'train', target: 2,
    reward: { coins: 200, rep: 30 }, penalty: { rep: 0 } },
];

export function checkForEmergency(day) {
  // 15% chance per day after day 3
  if (day < 4) return null;
  const roll = ((day * 31337) % 100);
  if (roll > 15) return null;
  const idx = ((day * 7) % EMERGENCIES.length);
  return { ...EMERGENCIES[idx], startDay: day, deadline: day + EMERGENCIES[idx].timeLimit };
}

export function getEmergencyState() {
  try { return JSON.parse(localStorage.getItem('pp_emergency') || 'null'); } catch { return null; }
}
export function saveEmergencyState(state) {
  localStorage.setItem('pp_emergency', JSON.stringify(state));
}

// ═══ 5. GROWTH STAGES ═══
export const GROWTH_STAGES = {
  baby: { name: 'Baby', needMultiplier: 1.5, adoptBonus: 20, feedCost: 0.7, icon: 'heart', 
    desc: 'Extra needy but adorably cute — adopters love babies!' },
  young: { name: 'Young', needMultiplier: 1.0, adoptBonus: 0, feedCost: 1.0, icon: 'star',
    desc: 'Active and playful — standard care needs' },
  adult: { name: 'Adult', needMultiplier: 0.8, adoptBonus: -5, feedCost: 1.2, icon: 'paw',
    desc: 'Calm and settled — lower maintenance but harder to adopt' },
  senior: { name: 'Senior', needMultiplier: 1.2, adoptBonus: -15, feedCost: 0.8, icon: 'sparkle',
    desc: 'Gentle soul — needs extra medical care, hard to find homes' },
};

export function getGrowthStage(daysInShelter, age) {
  if (age === 'baby' || age === 'kitten' || age === 'puppy') {
    if (daysInShelter < 5) return 'baby';
    if (daysInShelter < 15) return 'young';
    return 'adult';
  }
  if (age === 'young') return 'young';
  if (age === 'senior') return 'senior';
  return 'adult';
}

// ═══ 6. VOLUNTEER SYSTEM ═══
const VOLUNTEERS = [
  { id: 'feeder', name: 'Auto-Feeder', desc: 'Feeds all animals each day', cost: 25, action: 'feed' },
  { id: 'cleaner', name: 'Cleaner', desc: 'Bathes dirtiest animal each day', cost: 20, action: 'clean' },
  { id: 'walker', name: 'Dog Walker', desc: 'Walks 2 animals each day', cost: 30, action: 'walk' },
  { id: 'medic', name: 'Vet Assistant', desc: 'Heals sickest animal each day', cost: 35, action: 'heal' },
];

export function getVolunteerState() {
  try { return JSON.parse(localStorage.getItem('pp_volunteers') || '[]'); } catch { return []; }
}
export function saveVolunteerState(state) {
  localStorage.setItem('pp_volunteers', JSON.stringify(state));
}
export function getVolunteerCost() {
  return getVolunteerState().reduce((sum, v) => sum + (VOLUNTEERS.find(vol => vol.id === v)?.cost || 0), 0);
}

export { VOLUNTEERS, EMERGENCIES, CHALLENGE_POOL };

// ═══ 7. COMMUNITY EVENTS ═══
const COMMUNITY_EVENTS = [
  { id: 'adoption_day', name: 'Adoption Day!', desc: 'Double adoption rate today!', every: 7, bonus: { adoptRate: 2 } },
  { id: 'fundraiser', name: 'Charity Fundraiser', desc: 'All donations doubled!', every: 10, bonus: { income: 2 } },
  { id: 'pet_show', name: 'Pet Show', desc: '+50% reputation from adoptions!', every: 14, bonus: { repBonus: 1.5 } },
  { id: 'volunteer_day', name: 'Volunteer Day', desc: 'Free volunteer help today!', every: 5, bonus: { freeVolunteers: true } },
];

export function getCommunityEvent(day) {
  for (const evt of COMMUNITY_EVENTS) {
    if (day > 2 && day % evt.every === 0) return evt;
  }
  return null;
}

// ═══ 8. SEASON SYSTEM ═══
export function getSeason(day) {
  const s = Math.floor(((day - 1) % 28) / 7);
  return ['spring', 'summer', 'autumn', 'winter'][s];
}
export const SEASONS = {
  spring: { name: 'Spring', color: '#FFB8C8', bgTint: 'rgba(255,200,210,0.06)', particle: '#FFB0C0' },
  summer: { name: 'Summer', color: '#FFD93D', bgTint: 'rgba(255,230,100,0.05)', particle: '#FFE066' },
  autumn: { name: 'Autumn', color: '#E8884A', bgTint: 'rgba(232,136,74,0.05)', particle: '#D07030' },
  winter: { name: 'Winter', color: '#A8C8E8', bgTint: 'rgba(200,220,240,0.08)', particle: '#D0E0F0' },
};

// ═══ 9. SAVE SYSTEM ═══
export function getSaveSlots() {
  try { return JSON.parse(localStorage.getItem('pp_saves') || '{}'); } catch { return {}; }
}
export function saveToSlot(slot) {
  const game = localStorage.getItem('pp_game');
  const upgrades = localStorage.getItem('pet_paradise_upgrades');
  const saves = getSaveSlots();
  saves[slot] = { game, upgrades, date: new Date().toISOString() };
  localStorage.setItem('pp_saves', JSON.stringify(saves));
}
export function loadFromSlot(slot) {
  const saves = getSaveSlots();
  const s = saves[slot];
  if (!s) return false;
  if (s.game) localStorage.setItem('pp_game', s.game);
  if (s.upgrades) localStorage.setItem('pet_paradise_upgrades', s.upgrades);
  return true;
}
export function exportSave() {
  return JSON.stringify({ game: localStorage.getItem('pp_game'), upgrades: localStorage.getItem('pet_paradise_upgrades'), date: new Date().toISOString() });
}
export function importSave(jsonStr) {
  const d = JSON.parse(jsonStr);
  if (d.game) localStorage.setItem('pp_game', d.game);
  if (d.upgrades) localStorage.setItem('pet_paradise_upgrades', d.upgrades);
  return true;
}
