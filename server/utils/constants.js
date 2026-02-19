export const ANIMAL_TEMPLATES = [
  { name:'Buddy', species:'dog', breed:'Golden Retriever', coat:'golden', personality:'Friendly', rarity:'common' },
  { name:'Whiskers', species:'cat', breed:'Tabby', coat:'orange-tabby', personality:'Playful', rarity:'common' },
  { name:'Luna', species:'cat', breed:'Black Cat', coat:'black', personality:'Shy', rarity:'common' },
  { name:'Max', species:'dog', breed:'Labrador', coat:'cream', personality:'Friendly', rarity:'common' },
  { name:'Mittens', species:'cat', breed:'Persian', coat:'white', personality:'Calm', rarity:'uncommon' },
  { name:'Rocky', species:'dog', breed:'Bulldog', coat:'brown', personality:'Brave', rarity:'common' },
  { name:'Cleo', species:'cat', breed:'Siamese', coat:'siamese', personality:'Curious', rarity:'uncommon' },
  { name:'Shadow', species:'cat', breed:'Russian Blue', coat:'gray', personality:'Shy', rarity:'uncommon' },
  { name:'Daisy', species:'dog', breed:'Beagle', coat:'tricolor', personality:'Playful', rarity:'common' },
  { name:'Oreo', species:'cat', breed:'Tuxedo Cat', coat:'tuxedo', personality:'Mischievous', rarity:'common' },
  { name:'Charlie', species:'dog', breed:'Poodle', coat:'white', personality:'Gentle', rarity:'uncommon' },
  { name:'Ginger', species:'cat', breed:'Orange Tabby', coat:'orange', personality:'Playful', rarity:'common' },
  { name:'Bear', species:'dog', breed:'Husky', coat:'husky', personality:'Energetic', rarity:'uncommon' },
  { name:'Noodle', species:'cat', breed:'Sphynx', coat:'persian', personality:'Curious', rarity:'rare' },
  { name:'Pepper', species:'dog', breed:'Dalmatian', coat:'spotted', personality:'Energetic', rarity:'uncommon' },
  { name:'Mochi', species:'cat', breed:'Scottish Fold', coat:'cream', personality:'Calm', rarity:'rare' },
  { name:'Rex', species:'dog', breed:'German Shepherd', coat:'shepherd', personality:'Brave', rarity:'uncommon' },
  { name:'Ziggy', species:'dog', breed:'Corgi', coat:'corgi', personality:'Playful', rarity:'uncommon' },
  { name:'Biscuit', species:'dog', breed:'Shiba Inu', coat:'shiba', personality:'Independent', rarity:'rare' },
  { name:'Patches', species:'cat', breed:'Calico', coat:'calico', personality:'Friendly', rarity:'common' },
  { name:'Thumper', species:'rabbit', breed:'Holland Lop', coat:'brown', personality:'Shy', rarity:'uncommon' },
  { name:'Cinnamon', species:'rabbit', breed:'Lionhead', coat:'cinnamon', personality:'Curious', rarity:'uncommon' },
  { name:'Marshmallow', species:'rabbit', breed:'Angora', coat:'white', personality:'Calm', rarity:'rare' },
  { name:'Cooper', species:'dog', breed:'Australian Shepherd', coat:'collie', personality:'Energetic', rarity:'uncommon' },
  { name:'Willow', species:'cat', breed:'Maine Coon', coat:'calico', personality:'Gentle', rarity:'rare' },
  { name:'Duke', species:'dog', breed:'Great Dane', coat:'gray', personality:'Loyal', rarity:'rare' },
  { name:'Olive', species:'cat', breed:'British Shorthair', coat:'gray', personality:'Independent', rarity:'uncommon' },
  { name:'Peanut', species:'dog', breed:'Chihuahua', coat:'tan', personality:'Brave', rarity:'common' },
  { name:'Clover', species:'rabbit', breed:'Mini Rex', coat:'spotted', personality:'Affectionate', rarity:'uncommon' },
  { name:'Snowball', species:'cat', breed:'White Persian', coat:'white', personality:'Gentle', rarity:'rare' },
];

export const ADOPTER_TEMPLATES = [
  { name:'The Johnson Family', emoji:'👨‍👩‍👧', preference_species:'dog', preference_personality:'Friendly', patience:70, love_level:80, description:'A warm family with a big backyard.' },
  { name:'Grandma Rose', emoji:'👵', preference_species:'cat', preference_personality:'Calm', patience:90, love_level:95, description:'A retired teacher who loves quiet companionship.' },
  { name:'Alex & Jordan', emoji:'👫', preference_species:null, preference_personality:'Playful', patience:60, love_level:70, description:'An energetic couple eager for a new friend.' },
  { name:'Professor Chen', emoji:'🧑‍🏫', preference_species:'cat', preference_personality:'Shy', patience:85, love_level:75, description:'A patient academic who knows love takes time.' },
  { name:'The Garcia Kids', emoji:'👧👦', preference_species:'dog', preference_personality:'Playful', patience:50, love_level:90, description:'Two kids who promise endless walks and treats.' },
  { name:'Nurse Emma', emoji:'👩‍⚕️', preference_species:'cat', preference_personality:'Calm', patience:80, love_level:85, description:'Seeks a soothing companion after long shifts.' },
  { name:'The Park Family', emoji:'👨‍👩‍👦‍👦', preference_species:'dog', preference_personality:'Energetic', patience:65, love_level:80, description:'Loves weekend hikes and outdoor adventures.' },
  { name:'Artist Maya', emoji:'👩‍🎨', preference_species:null, preference_personality:'Curious', patience:75, love_level:90, description:'Seeking an artistic muse and studio companion.' },
  { name:'Firefighter Bob', emoji:'👨‍🚒', preference_species:'dog', preference_personality:'Brave', patience:95, love_level:85, description:'A gentle giant with rescue experience.' },
  { name:'Student Lily', emoji:'👩‍🎓', preference_species:'cat', preference_personality:'Playful', patience:55, love_level:75, description:'Needs a study buddy for late-night sessions.' },
  { name:'Chef Antonio', emoji:'👨‍🍳', preference_species:null, preference_personality:'Friendly', patience:70, love_level:80, description:'Runs a pet-friendly restaurant.' },
  { name:'Librarian Fiona', emoji:'📚', preference_species:'cat', preference_personality:'Gentle', patience:88, love_level:82, description:'Wants a quiet companion beside her bookshelf.' },
  { name:'Coach Martinez', emoji:'🏋️', preference_species:'dog', preference_personality:'Energetic', patience:60, love_level:78, description:'Needs a running buddy for morning jogs.' },
  { name:'The Tanaka Family', emoji:'👨‍👩‍👧‍👦', preference_species:'rabbit', preference_personality:'Calm', patience:75, love_level:88, description:'Experienced with small pets, great garden.' },
  { name:'Grandpa Joe', emoji:'👴', preference_species:'dog', preference_personality:'Loyal', patience:92, love_level:90, description:'Looking for a loyal companion for daily walks.' },
  { name:'Doctor Sarah', emoji:'👩‍⚕️', preference_species:'cat', preference_personality:'Independent', patience:78, love_level:74, description:'Needs a friend comfortable with alone time.' },
];

export const RANDOM_EVENTS = [
  { type:'donation', message:'A kind stranger dropped off a generous donation!', coins:120, reputation:5 },
  { type:'donation', message:'The local pet store donated supplies!', coins:80, reputation:3 },
  { type:'donation', message:'An anonymous donor sent a check!', coins:200, reputation:4 },
  { type:'volunteer', message:'Volunteers came to help today!', coins:30, reputation:10, happiness_boost:8 },
  { type:'news', message:'Local newspaper featured your shelter!', coins:60, reputation:18 },
  { type:'news', message:'A TV station filmed your shelter!', coins:100, reputation:25 },
  { type:'storm', message:'A storm damaged outdoor areas.', coins:-80, reputation:0 },
  { type:'storm', message:'Rainy weather kept visitors away.', coins:-30, reputation:-2 },
  { type:'vet_visit', message:'A local vet offered free checkups!', coins:0, reputation:8, health_boost:12 },
  { type:'contest', message:'Won the Community Pet Care Award!', coins:250, reputation:25 },
  { type:'sponsorship', message:'Corporate sponsor signed on!', coins:180, reputation:12 },
  { type:'social_media', message:'One of your animals went viral online!', coins:150, reputation:20 },
  { type:'fundraiser', message:'Your charity fundraiser was a hit!', coins:300, reputation:15 },
  { type:'supply_shortage', message:'Supply delivery delayed. Emergency costs.', coins:-60, reputation:0 },
];

export const UPGRADES = {
  expand: { name:'Expand Shelter', description:'Add space for 4 more animals', icon:'hammer', category:'capacity', getPrice:l=>150+(l-1)*100, repeatable:true, effect:'+4 capacity' },
  garden: { name:'Outdoor Garden', description:'Free walks for all animals', icon:'tree', price:60, field:'has_garden', repeatable:false, effect:'Free walks' },
  clinic: { name:'Vet Clinic', description:'Heal sick animals back to health', icon:'medical', price:100, field:'has_clinic', repeatable:false, effect:'Unlock Heal' },
  playground: { name:'Playground', description:'50% more happiness from walks', icon:'slide', price:80, field:'has_playground', repeatable:false, effect:'+50% walk joy' },
  grooming: { name:'Grooming Station', description:'Better and cheaper cleaning', icon:'sparkle', price:80, field:'has_grooming_station', repeatable:false, effect:'Better clean' },
  training: { name:'Training Center', description:'Train animals to boost adoptability', icon:'cap', price:90, field:'has_training_center', repeatable:false, effect:'Unlock Train' },
  kitchen: { name:'Nutrition Kitchen', description:'Better and cheaper feeding', icon:'bowl', price:80, field:'has_kitchen', repeatable:false, effect:'Better food' },
};

export const ACHIEVEMENTS = [
  { id:'first_rescue', name:'First Paws', description:'Welcome your first animal', icon:'paw', condition:s=>s.total_rescued>=1, reward:50 },
  { id:'adopt_1', name:'Matchmaker', description:'Adopt out your first animal', icon:'heart', condition:s=>s.total_adopted>=1, reward:100 },
  { id:'adopt_5', name:'Family Builder', description:'Find homes for 5 animals', icon:'home', condition:s=>s.total_adopted>=5, reward:200 },
  { id:'adopt_10', name:'Adoption Hero', description:'Find homes for 10 animals', icon:'star', condition:s=>s.total_adopted>=10, reward:500 },
  { id:'adopt_25', name:'Legendary Rescuer', description:'Find homes for 25 animals', icon:'crown', condition:s=>s.total_adopted>=25, reward:1000 },
  { id:'coins_1000', name:'Fundraiser', description:'Accumulate 1000 coins', icon:'coin', condition:s=>s.coins>=1000, reward:100 },
  { id:'rep_50', name:'Rising Star', description:'Reach 50 reputation', icon:'star', condition:s=>s.reputation>=50, reward:80 },
  { id:'rep_100', name:'Community Pillar', description:'Reach 100 reputation', icon:'trophy', condition:s=>s.reputation>=100, reward:150 },
  { id:'level_3', name:'Growing Up', description:'Reach shelter level 3', icon:'hammer', condition:s=>s.shelter_level>=3, reward:150 },
  { id:'all_facilities', name:'Full House', description:'Build all facilities', icon:'trophy', condition:s=>s.has_garden&&s.has_clinic&&s.has_playground&&s.has_grooming_station&&s.has_training_center&&s.has_kitchen, reward:800 },
  { id:'day_7', name:'First Week', description:'Survive 7 days', icon:'calendar', condition:s=>s.day>=7, reward:75 },
  { id:'day_30', name:'Monthly Milestone', description:'Run for 30 days', icon:'calendar', condition:s=>s.day>=30, reward:250 },
  { id:'perfect_match', name:'Perfect Match', description:'Achieve 100% match score', icon:'heart', condition:s=>s.best_match_score>=100, reward:200 },
];

export const AGES = ['Baby','Young','Adult','Senior'];

export const ACTIONS = {
  clean:{ baseCost:8, upgradedCost:4, baseHygiene:30, upgradedHygiene:45, happinessBoost:8, healthBoost:5, healthBonusIfDirty:12 },
  walk:{ baseCost:5, gardenCost:0, baseHappiness:25, playgroundHappiness:35, healthBoost:8, hygieneDecay:4, reputationGain:1 },
  feed:{ baseCost:6, kitchenCost:3, baseHunger:35, kitchenHunger:50, happinessBoost:10, healthBoost:5, healthBonusIfHungry:15 },
  heal:{ cost:25, healthBoost:50, happinessBoost:10 },
  train:{ cost:15, adoptabilityBoost:18, happinessBoost:8 },
};

export const DAY_CONFIG = {
  hygieneDecayMin:5, hygieneDecayMax:10,
  happinessDecayMin:4, happinessDecayMax:8,
  hungerDecayMin:6, hungerDecayMax:12,
  maintenanceCostPerAnimal:5, maintenanceCostPerLevel:10,
  newAnimalChance:0.35, randomEventChance:0.4,
  newAdopterChance:0.3, adopterLeaveChance:0.06,
};
