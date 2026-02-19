import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { ACTIONS } from '../utils/constants.js';
import { clamp, calcAdoptability, calcMatch } from '../utils/helpers.js';

export default function animalRoutes(db) {
  const router = Router();
  const gs = () => db.prepare('SELECT * FROM game_state WHERE id=1').get();
  const ga = id => { const a=db.prepare('SELECT * FROM animals WHERE id=? AND is_adopted=0').get(id); if(!a){const e=new Error('Animal not found');e.status=404;throw e;} return a; };
  const pay = cost => { const s=gs(); if(s.coins<cost){const e=new Error(`Need ${cost} coins, have ${s.coins}`);e.status=400;throw e;} db.prepare('UPDATE game_state SET coins=coins-? WHERE id=1').run(cost); };
  const log = (t,m,aid=null,c=0,r=0) => db.prepare('INSERT INTO activity_log(type,message,animal_id,coins_change,reputation_change) VALUES(?,?,?,?,?)').run(t,m,aid,c,r);

  function updateStats(id, ch) {
    const a = db.prepare('SELECT * FROM animals WHERE id=?').get(id);
    const u = { hygiene:clamp(a.hygiene+(ch.hygiene||0)), happiness:clamp(a.happiness+(ch.happiness||0)), health:clamp(a.health+(ch.health||0)), hunger:clamp(a.hunger+(ch.hunger||0)) };
    const ad = calcAdoptability(u);
    db.prepare('UPDATE animals SET hygiene=?,happiness=?,health=?,hunger=?,adoptability=?,times_cleaned=times_cleaned+?,times_walked=times_walked+?,times_fed=times_fed+?,last_cleaned=CASE WHEN ? THEN CURRENT_TIMESTAMP ELSE last_cleaned END,last_walked=CASE WHEN ? THEN CURRENT_TIMESTAMP ELSE last_walked END,last_fed=CASE WHEN ? THEN CURRENT_TIMESTAMP ELSE last_fed END WHERE id=?').run(u.hygiene,u.happiness,u.health,u.hunger,ad,ch._c?1:0,ch._w?1:0,ch._f?1:0,ch._c?1:0,ch._w?1:0,ch._f?1:0,id);
    return db.prepare('SELECT * FROM animals WHERE id=?').get(id);
  }

  router.post('/:id/clean', asyncHandler(async (req,res) => {
    const a=ga(req.params.id), s=gs();
    const free=req.body?.free;
    if(a.hygiene>=95) return res.status(400).json({success:false,error:`${a.name} is already clean!`});
    const cost=free?0:(s.has_grooming_station?ACTIONS.clean.upgradedCost:ACTIONS.clean.baseCost);
    if(cost>0) pay(cost);
    const mult=free?0.6:1;
    const hb=Math.round((s.has_grooming_station?ACTIONS.clean.upgradedHygiene:ACTIONS.clean.baseHygiene)*mult);
    const updated=updateStats(a.id,{hygiene:hb,happiness:Math.round(ACTIONS.clean.happinessBoost*mult),health:a.hygiene<30?Math.round(ACTIONS.clean.healthBonusIfDirty*mult):Math.round(ACTIONS.clean.healthBoost*mult),_c:true});
    db.prepare('UPDATE game_state SET total_cleaned=total_cleaned+1 WHERE id=1').run();
    log('clean',`${free?'Hand-washed':'Cleaned'} ${a.name}!`,a.id,-cost);
    res.json({success:true,animal:updated,state:gs(),cost,free,message:`${a.name} is ${free?'a bit cleaner':'sparkling clean'}!`});
  }));

  router.post('/:id/walk', asyncHandler(async (req,res) => {
    const a=ga(req.params.id), s=gs();
    const free=req.body?.free;
    if(a.happiness>=95) return res.status(400).json({success:false,error:`${a.name} is already super happy!`});
    const cost=free?0:(s.has_garden?0:ACTIONS.walk.baseCost); if(cost>0)pay(cost);
    const mult=free?0.6:1;
    const hb=Math.round(ACTIONS.walk.baseHappiness*mult);
    const updated=updateStats(a.id,{happiness:hb,health:Math.round((ACTIONS.walk.healthBoost+5)*mult),hygiene:-ACTIONS.walk.hygieneDecay,_w:true});
    db.prepare('UPDATE game_state SET total_walked=total_walked+1,reputation=reputation+1 WHERE id=1').run();
    log('walk',`${free?'Strolled with':'Walked'} ${a.name}!`,a.id,-cost,1);
    res.json({success:true,animal:updated,state:gs(),cost,free,message:`${a.name} ${free?'enjoyed a short stroll':'loved the garden walk'}!`});
  }));

  // Playground — boosts happiness + adoptability
  router.post('/:id/play', asyncHandler(async (req,res) => {
    const a=ga(req.params.id), s=gs();
    const cost=s.has_playground?4:8; pay(cost);
    const updated=updateStats(a.id,{happiness:20,health:2,hygiene:-5});
    const newAd=Math.min(100,a.adoptability+8);
    db.prepare('UPDATE animals SET adoptability=? WHERE id=?').run(newAd,a.id);
    db.prepare('UPDATE game_state SET total_walked=total_walked+1,reputation=reputation+1 WHERE id=1').run();
    log('walk',`${a.name} played at the playground!`,a.id,-cost,1);
    const final=ga(a.id);
    res.json({success:true,animal:final,state:gs(),cost,message:`${a.name} had a blast playing! Adoptability +8!`});
  }));

  router.post('/:id/feed', asyncHandler(async (req,res) => {
    const a=ga(req.params.id), s=gs();
    const free=req.body?.free;
    if(a.hunger>=95) return res.status(400).json({success:false,error:`${a.name} is already full!`});
    const cost=free?0:(s.has_kitchen?ACTIONS.feed.kitchenCost:ACTIONS.feed.baseCost);
    if(cost>0) pay(cost);
    const mult=free?0.6:1;
    const hb=Math.round((s.has_kitchen?ACTIONS.feed.kitchenHunger:ACTIONS.feed.baseHunger)*mult);
    const updated=updateStats(a.id,{hunger:hb,happiness:Math.round(ACTIONS.feed.happinessBoost*mult),health:a.hunger<25?Math.round(ACTIONS.feed.healthBonusIfHungry*mult):Math.round(ACTIONS.feed.healthBoost*mult),_f:true});
    db.prepare('UPDATE game_state SET total_fed=total_fed+1 WHERE id=1').run();
    log('feed',`${free?'Hand-fed':'Fed'} ${a.name}!`,a.id,-cost);
    res.json({success:true,animal:updated,state:gs(),cost,free,message:`${a.name} ${free?'had a snack':'enjoyed the meal'}!`});
  }));

  router.post('/:id/heal', asyncHandler(async (req,res) => {
    const a=ga(req.params.id), s=gs();
    const free=req.body?.free;
    if(!free&&!s.has_clinic) return res.status(400).json({success:false,error:'Build a Vet Clinic first!'});
    if(a.health>=95) return res.status(400).json({success:false,error:`${a.name} is already healthy!`});
    const cost=free?0:ACTIONS.heal.cost; if(cost>0) pay(cost);
    const mult=free?0.6:1;
    const updated=updateStats(a.id,{health:Math.round(ACTIONS.heal.healthBoost*mult),happiness:Math.round(ACTIONS.heal.happinessBoost*mult)});
    db.prepare('UPDATE game_state SET total_healed=total_healed+1 WHERE id=1').run();
    log('heal',`${free?'First-aided':'Healed'} ${a.name}!`,a.id,-cost);
    res.json({success:true,animal:updated,state:gs(),cost,free,message:`${a.name} is feeling ${free?'a bit':'much'} better!`});
  }));

  router.post('/:id/train', asyncHandler(async (req,res) => {
    const a=ga(req.params.id), s=gs();
    const free=req.body?.free;
    if(!free&&!s.has_training_center) return res.status(400).json({success:false,error:'Build a Training Center first!'});
    const cost=free?0:ACTIONS.train.cost; if(cost>0) pay(cost);
    const mult=free?0.6:1;
    const boost=Math.round(ACTIONS.train.adoptabilityBoost*mult);
    const newAd=clamp(a.adoptability+boost);
    db.prepare('UPDATE animals SET happiness=MIN(100,happiness+?),adoptability=? WHERE id=?').run(Math.round(ACTIONS.train.happinessBoost*mult),newAd,a.id);
    db.prepare('UPDATE game_state SET total_trained=total_trained+1 WHERE id=1').run();
    log('train',`${free?'Practiced with':'Trained'} ${a.name}! +${boost}% adoptability`,a.id,-cost);
    res.json({success:true,animal:db.prepare('SELECT * FROM animals WHERE id=?').get(a.id),state:gs(),cost,free,message:`${a.name} ${free?'practiced a bit':'learned new tricks'}!`});
  }));

  router.post('/:id/adopt', asyncHandler(async (req,res) => {
    const {adopterId}=req.body;
    if(!adopterId) return res.status(400).json({success:false,error:'Select an adopter'});
    const a=ga(req.params.id);
    const ad=db.prepare('SELECT * FROM adopters WHERE id=? AND available=1').get(adopterId);
    if(!ad) return res.status(404).json({success:false,error:'Adopter not found'});
    if(a.adoptability<25) return res.status(400).json({success:false,error:`${a.name} needs more care first! (${a.adoptability}%, need 25%+)`});
    const ms=calcMatch(a,ad);
    const reward=60+Math.floor(ms/5)*5+(a.rarity==='rare'?50:a.rarity==='uncommon'?25:0);
    const rep=8+Math.floor(ms/8);
    db.prepare('UPDATE animals SET is_adopted=1,adopted_by=?,adopted_at=CURRENT_TIMESTAMP,match_score=? WHERE id=?').run(ad.name,ms,a.id);
    db.prepare('UPDATE adopters SET available=0 WHERE id=?').run(ad.id);
    const s=gs(); if(ms>s.best_match_score) db.prepare('UPDATE game_state SET best_match_score=? WHERE id=1').run(ms);
    db.prepare('UPDATE game_state SET coins=coins+?,reputation=reputation+?,total_adopted=total_adopted+1 WHERE id=1').run(reward,rep);
    log('adoption',`${a.name} adopted by ${ad.name}! Match: ${ms}%`,a.id,reward,rep);
    res.json({success:true,matchScore:ms,reward,reputationGain:rep,state:gs(),animalName:a.name,adopterName:ad.name,message:`${a.name} found a forever home!`});
  }));

  // Rescue a stray — add to shelter if space available
  router.post('/rescue', asyncHandler(async (req, res) => {
    const { name, species, breed, coat } = req.body;
    const s = gs();
    const cur = db.prepare('SELECT COUNT(*) as c FROM animals WHERE is_adopted=0').get().c;
    if (cur >= s.max_capacity) return res.status(400).json({ success: false, error: 'Shelter is full! Expand first.' });
    const age = ['baby', 'young', 'young', 'adult'][Math.floor(Math.random() * 4)];
    const personality = ['Friendly', 'Shy', 'Playful', 'Curious', 'Brave', 'Gentle', 'Energetic'][Math.floor(Math.random() * 7)];
    const rarity = Math.random() < 0.1 ? 'rare' : Math.random() < 0.3 ? 'uncommon' : 'common';
    const hy = 5 + Math.floor(Math.random() * 20), hp = 5 + Math.floor(Math.random() * 15);
    const he = 15 + Math.floor(Math.random() * 30), hu = 5 + Math.floor(Math.random() * 20);
    const ad = Math.floor((hy + hp + he + hu) / 4 * 0.3);
    db.prepare('INSERT INTO animals(name,species,breed,coat,age,personality,rarity,hygiene,happiness,health,hunger,adoptability) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').run(name, species, breed || 'Mixed', coat || 'brown', age, personality, rarity, hy, hp, he, hu, ad);
    db.prepare('UPDATE game_state SET total_rescued=total_rescued+1,reputation=reputation+3 WHERE id=1').run();
    log('rescue', `Rescued ${name} the ${breed || species}!`, null, 0, 3);
    const allAnimals = db.prepare('SELECT * FROM animals WHERE is_adopted=0 ORDER BY arrived_at DESC').all();
    res.json({ success: true, state: gs(), animals: allAnimals, message: `${name} has been rescued!` });
  }));

  return router;
}
