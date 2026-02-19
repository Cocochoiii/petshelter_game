import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { ANIMAL_TEMPLATES, ADOPTER_TEMPLATES, RANDOM_EVENTS, ACHIEVEMENTS, DAY_CONFIG, AGES } from '../utils/constants.js';
import { clamp, randInt, pick, pickWeightedAnimal, calcAdoptability } from '../utils/helpers.js';
import { resetDB } from '../models/database.js';

export default function gameRoutes(db) {
  const router = Router();

  router.get('/state', asyncHandler(async (req, res) => {
    const state = db.prepare('SELECT * FROM game_state WHERE id=1').get();
    const animals = db.prepare('SELECT * FROM animals WHERE is_adopted=0 ORDER BY arrived_at DESC').all();
    const adoptedAnimals = db.prepare('SELECT * FROM animals WHERE is_adopted=1 ORDER BY adopted_at DESC LIMIT 50').all();
    const adopters = db.prepare('SELECT * FROM adopters WHERE available=1 ORDER BY created_at DESC').all();
    const logs = db.prepare('SELECT * FROM activity_log ORDER BY created_at DESC LIMIT 50').all();
    const count = db.prepare('SELECT COUNT(*) as c FROM animals WHERE is_adopted=0').get();
    const achRows = db.prepare('SELECT id FROM achievements').all();
    const unlocked = new Set(achRows.map(a=>a.id));

    const newAch = [];
    for (const a of ACHIEVEMENTS) {
      if (!unlocked.has(a.id) && a.condition(state)) {
        db.prepare('INSERT OR IGNORE INTO achievements(id) VALUES(?)').run(a.id);
        db.prepare('UPDATE game_state SET coins=coins+? WHERE id=1').run(a.reward);
        db.prepare(`INSERT INTO activity_log(type,message,coins_change) VALUES('achievement',?,?)`).run(`Achievement: ${a.name} — ${a.description}`,a.reward);
        newAch.push({id:a.id,name:a.name,description:a.description,icon:a.icon,reward:a.reward});
        unlocked.add(a.id);
      }
    }

    const finalState = newAch.length ? db.prepare('SELECT * FROM game_state WHERE id=1').get() : state;
    const finalLogs = newAch.length ? db.prepare('SELECT * FROM activity_log ORDER BY created_at DESC LIMIT 50').all() : logs;
    const allAch = ACHIEVEMENTS.map(a=>({id:a.id,name:a.name,description:a.description,icon:a.icon,reward:a.reward,unlocked:unlocked.has(a.id)}));

    res.json({ success:true, state:finalState, animals, adoptedAnimals, adopters, logs:finalLogs, currentCount:count.c, achievements:allAch, newAchievements:newAch });
  }));

  router.post('/name', asyncHandler(async (req, res) => {
    const name = (req.body.name||'').trim().slice(0,30) || 'Director';
    db.prepare('UPDATE game_state SET player_name=? WHERE id=1').run(name);
    res.json({ success:true });
  }));

  router.post('/next-day', asyncHandler(async (req, res) => {
    const state = db.prepare('SELECT * FROM game_state WHERE id=1').get();
    const animals = db.prepare('SELECT * FROM animals WHERE is_adopted=0').all();
    const events = [];
    let coinsDelta=0, repDelta=0;

    // ═══ VOLUNTEER ACTIONS (server-side, guaranteed to work) ═══
    const volunteers = req.body?.volunteers || [];
    const volCosts = { feeder: 25, cleaner: 20, walker: 30, medic: 35 };
    for (const vId of volunteers) {
      const vcost = volCosts[vId] || 0;
      coinsDelta -= vcost;
      if (vId === 'feeder') {
        // Feed hungriest animal
        const target = animals.sort((a, b) => a.hunger - b.hunger)[0];
        if (target && target.hunger < 85) {
          db.prepare('UPDATE animals SET hunger=MIN(100,hunger+20),happiness=MIN(100,happiness+5) WHERE id=?').run(target.id);
          events.push({ type: 'volunteer', message: `Volunteer fed ${target.name} (+20 hunger)` });
        }
      } else if (vId === 'cleaner') {
        const target = animals.sort((a, b) => a.hygiene - b.hygiene)[0];
        if (target && target.hygiene < 85) {
          db.prepare('UPDATE animals SET hygiene=MIN(100,hygiene+20),happiness=MIN(100,happiness+3) WHERE id=?').run(target.id);
          events.push({ type: 'volunteer', message: `Volunteer cleaned ${target.name} (+20 hygiene)` });
        }
      } else if (vId === 'walker') {
        const targets = [...animals].sort((a, b) => a.happiness - b.happiness).slice(0, 2);
        for (const t of targets) {
          if (t.happiness < 85) {
            db.prepare('UPDATE animals SET happiness=MIN(100,happiness+15),health=MIN(100,health+3) WHERE id=?').run(t.id);
          }
        }
        if (targets.length) events.push({ type: 'volunteer', message: `Volunteer walked ${targets.map(t=>t.name).join(' & ')}` });
      } else if (vId === 'medic') {
        const target = animals.sort((a, b) => a.health - b.health)[0];
        if (target && target.health < 80) {
          db.prepare('UPDATE animals SET health=MIN(100,health+25),happiness=MIN(100,happiness+5) WHERE id=?').run(target.id);
          events.push({ type: 'volunteer', message: `Vet assistant healed ${target.name} (+25 health)` });
        }
      }
    }

    // ═══ DAILY STAT DECAY ═══
    const upd = db.prepare(`UPDATE animals SET hygiene=MAX(0,MIN(100,hygiene-?)),happiness=MAX(0,MIN(100,happiness-?)),hunger=MAX(0,MIN(100,hunger-?)),health=MAX(0,MIN(100,health+?)),days_in_shelter=days_in_shelter+1,adoptability=? WHERE id=?`);
    // Re-fetch animals after volunteer actions
    const freshAnimals = db.prepare('SELECT * FROM animals WHERE is_adopted=0').all();
    for (const a of freshAnimals) {
      const hd=randInt(DAY_CONFIG.hygieneDecayMin,DAY_CONFIG.hygieneDecayMax);
      const hpd=randInt(DAY_CONFIG.happinessDecayMin,DAY_CONFIG.happinessDecayMax);
      const hud=randInt(DAY_CONFIG.hungerDecayMin,DAY_CONFIG.hungerDecayMax);
      let hc=0;
      if(a.hygiene<20) hc-=4; else if(a.hygiene>60) hc+=2;
      if(a.hunger<20) hc-=3; else if(a.hunger>60) hc+=1;
      if(a.happiness<15) hc-=2; else if(a.happiness>70) hc+=1;
      const ad = calcAdoptability({hygiene:clamp(a.hygiene-hd),happiness:clamp(a.happiness-hpd),health:clamp(a.health+hc),hunger:clamp(a.hunger-hud)});
      upd.run(hd,hpd,hud,hc,ad,a.id);
    }

    // ═══ DAILY INCOME (passive) ═══
    const rep = state.reputation || 0;
    const adoptedCount = db.prepare('SELECT COUNT(*) as c FROM animals WHERE is_adopted=1').get().c;
    let dailyIncome = Math.floor(rep * 0.3) + Math.min(adoptedCount * 2, 40);
    if (rep >= 60) dailyIncome += 15;
    if (rep >= 120) dailyIncome += 30;
    if (rep >= 200) dailyIncome += 60;
    coinsDelta += dailyIncome;
    if (dailyIncome > 0) events.push({ type: 'income', message: `Daily income: +${dailyIncome} coins (reputation + donations)` });

    if(Math.random()<DAY_CONFIG.randomEventChance){
      const e=pick(RANDOM_EVENTS);
      coinsDelta+=e.coins||0; repDelta+=e.reputation||0;
      events.push(e);
      db.prepare(`INSERT INTO activity_log(type,message,coins_change,reputation_change) VALUES(?,?,?,?)`).run(e.type,e.message,e.coins||0,e.reputation||0);
      if(e.happiness_boost) db.prepare('UPDATE animals SET happiness=MIN(100,happiness+?) WHERE is_adopted=0').run(e.happiness_boost);
      if(e.health_boost) db.prepare('UPDATE animals SET health=MIN(100,health+?) WHERE is_adopted=0').run(e.health_boost);
    }

    const cur = db.prepare('SELECT COUNT(*) as c FROM animals WHERE is_adopted=0').get().c;
    if(Math.random()<DAY_CONFIG.newAnimalChance && cur<state.max_capacity){
      const t=pickWeightedAnimal(ANIMAL_TEMPLATES);
      if(!db.prepare('SELECT id FROM animals WHERE name=? AND is_adopted=0').get(t.name)){
        const age=pick(AGES), hy=randInt(10,35), hp=randInt(8,25), he=randInt(25,55), hu=randInt(8,30);
        const ad=calcAdoptability({hygiene:hy,happiness:hp,health:he,hunger:hu});
        db.prepare('INSERT INTO animals(name,species,breed,coat,age,personality,rarity,hygiene,happiness,health,hunger,adoptability) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').run(t.name,t.species,t.breed,t.coat,age,t.personality,t.rarity,hy,hp,he,hu,ad);
        events.push({type:'new_animal',message:`A stray ${t.breed} named ${t.name} was brought in!`});
        db.prepare(`INSERT INTO activity_log(type,message) VALUES('rescue',?)`).run(`New arrival: ${t.name} the ${t.breed}`);
        repDelta+=3;
        db.prepare('UPDATE game_state SET total_rescued=total_rescued+1 WHERE id=1').run();
      }
    }

    if(Math.random()<DAY_CONFIG.newAdopterChance){
      // Garden attraction bonus: each garden item adds +10% chance
      const gardenLvl = req.body?.gardenLevel || 0;
      const adopterBonus = gardenLvl * 0.10;
      const ac=db.prepare('SELECT COUNT(*) as c FROM adopters WHERE available=1').get().c;
      if(ac<8+gardenLvl){ const t=pick(ADOPTER_TEMPLATES); if(!db.prepare('SELECT id FROM adopters WHERE name=? AND available=1').get(t.name)){
        db.prepare('INSERT INTO adopters(name,emoji,preference_species,preference_personality,patience,love_level,description) VALUES(?,?,?,?,?,?,?)').run(t.name,t.emoji,t.preference_species,t.preference_personality,t.patience,t.love_level,t.description);
        events.push({type:'new_adopter',message:`${t.name} is interested in adopting!${gardenLvl>0?' (Garden attraction!)':''}`});
      }}
      // Extra adopter from high garden level
      if(gardenLvl>=3&&Math.random()<adopterBonus&&ac<10){
        const t2=pick(ADOPTER_TEMPLATES);
        if(!db.prepare('SELECT id FROM adopters WHERE name=? AND available=1').get(t2.name)){
          db.prepare('INSERT INTO adopters(name,emoji,preference_species,preference_personality,patience,love_level,description) VALUES(?,?,?,?,?,?,?)').run(t2.name,t2.emoji,t2.preference_species,t2.preference_personality,t2.patience,t2.love_level,t2.description);
          events.push({type:'new_adopter',message:`${t2.name} was attracted by your beautiful garden!`});
        }
      }
    }

    for(const ad of db.prepare('SELECT * FROM adopters WHERE available=1').all()){
      db.prepare('UPDATE adopters SET days_waiting=days_waiting+1 WHERE id=?').run(ad.id);
      if(ad.days_waiting>10&&Math.random()<DAY_CONFIG.adopterLeaveChance*2){
        db.prepare('UPDATE adopters SET available=0 WHERE id=?').run(ad.id);
        events.push({type:'adopter_left',message:`${ad.name} got tired of waiting and left.`});
      }
    }

    const maint = cur*DAY_CONFIG.maintenanceCostPerAnimal + (state.shelter_level-1)*DAY_CONFIG.maintenanceCostPerLevel;
    coinsDelta -= maint;
    const healthy = db.prepare('SELECT COUNT(*) as c FROM animals WHERE is_adopted=0 AND health>60 AND happiness>45').get().c;
    repDelta += healthy;

    db.prepare('UPDATE game_state SET day=day+1,coins=MAX(0,coins+?),reputation=MAX(0,reputation+?),updated_at=CURRENT_TIMESTAMP WHERE id=1').run(coinsDelta,repDelta);
    db.prepare(`INSERT INTO activity_log(type,message,coins_change) VALUES('daily',?,?)`).run(`Day ${state.day+1} — Maintenance: -${maint} coins`,- maint);

    const uState = db.prepare('SELECT * FROM game_state WHERE id=1').get();
    const uAnimals = db.prepare('SELECT * FROM animals WHERE is_adopted=0 ORDER BY arrived_at DESC').all();
    const uAdopters = db.prepare('SELECT * FROM adopters WHERE available=1').all();

    const newAch=[];
    const unlocked = new Set(db.prepare('SELECT id FROM achievements').all().map(a=>a.id));
    for(const a of ACHIEVEMENTS){ if(!unlocked.has(a.id)&&a.condition(uState)){
      db.prepare('INSERT OR IGNORE INTO achievements(id) VALUES(?)').run(a.id);
      db.prepare('UPDATE game_state SET coins=coins+? WHERE id=1').run(a.reward);
      newAch.push({id:a.id,name:a.name,description:a.description,icon:a.icon,reward:a.reward});
    }}
    const fState = newAch.length ? db.prepare('SELECT * FROM game_state WHERE id=1').get() : uState;

    res.json({ success:true, state:fState, animals:uAnimals, adopters:uAdopters, events, maintenanceCost:maint, newAchievements:newAch });
  }));

  // Add adopter from Adoption Fair mini-game
  router.post('/add-adopter', asyncHandler(async (req, res) => {
    const { name, preference_species, patience, love_level } = req.body;
    const ac = db.prepare('SELECT COUNT(*) as c FROM adopters WHERE available=1').get().c;
    if (ac >= 10) return res.status(400).json({ success: false, error: 'Too many adopters waiting already!' });
    const personality = ['Friendly', 'Calm', 'Playful', 'Gentle', 'Energetic'][Math.floor(Math.random() * 5)];
    db.prepare('INSERT INTO adopters(name,emoji,preference_species,preference_personality,patience,love_level,description) VALUES(?,?,?,?,?,?,?)').run(
      name, '👤', preference_species || null, personality, patience || 70, love_level || 75, `Found at the Adoption Fair!`
    );
    db.prepare('UPDATE game_state SET reputation=reputation+2 WHERE id=1').run();
    db.prepare(`INSERT INTO activity_log(type,message,reputation_change) VALUES('adopter','${name} found at Adoption Fair!',2)`).run();
    res.json({ success: true, state: db.prepare('SELECT * FROM game_state WHERE id=1').get(), message: `${name} is now looking to adopt!` });
  }));

  router.post('/reset', asyncHandler(async (req,res) => { resetDB(); res.json({success:true}); }));
  return router;
}
