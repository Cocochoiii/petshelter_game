import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { UPGRADES } from '../utils/constants.js';

export default function shelterRoutes(db) {
  const router = Router();
  const gs = () => db.prepare('SELECT * FROM game_state WHERE id=1').get();

  router.get('/upgrades', asyncHandler(async (req,res) => {
    const s=gs();
    const list = Object.entries(UPGRADES).map(([k,u])=>{
      const price=u.getPrice?u.getPrice(s.shelter_level):u.price;
      const built=u.field?!!s[u.field]:false;
      return {id:k,name:u.name,description:u.description,icon:u.icon,price,effect:u.effect,canAfford:s.coins>=price,available:u.repeatable||!built,built};
    });
    res.json({success:true,upgrades:list});
  }));

  router.post('/upgrade/:id', asyncHandler(async (req,res) => {
    const u=UPGRADES[req.params.id];
    if(!u) return res.status(404).json({success:false,error:'Upgrade not found'});
    const s=gs(), price=u.getPrice?u.getPrice(s.shelter_level):u.price;
    if(!u.repeatable&&u.field&&s[u.field]) return res.status(400).json({success:false,error:'Already built!'});
    if(s.coins<price) return res.status(400).json({success:false,error:`Need ${price} coins`});
    if(req.params.id==='expand') db.prepare('UPDATE game_state SET shelter_level=shelter_level+1,max_capacity=max_capacity+4,coins=coins-?,reputation=reputation+5 WHERE id=1').run(price);
    else if(u.field) db.prepare(`UPDATE game_state SET ${u.field}=1,coins=coins-?,reputation=reputation+5 WHERE id=1`).run(price);
    db.prepare(`INSERT INTO activity_log(type,message,coins_change,reputation_change) VALUES('upgrade',?,?,5)`).run(`Built ${u.name}! ${u.description}`,-price);
    res.json({success:true,state:gs(),message:`${u.name} completed!`});
  }));

  // Spend coins (for sub-upgrades)
  router.post('/spend-coins', asyncHandler(async (req, res) => {
    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ success: false, error: 'Invalid amount' });
    const s = gs();
    if (s.coins < amount) return res.status(400).json({ success: false, error: `Need ${amount} coins` });
    db.prepare('UPDATE game_state SET coins=coins-? WHERE id=1').run(amount);
    db.prepare(`INSERT INTO activity_log(type,message,coins_change) VALUES('upgrade',?,-?)`).run(`Purchased upgrade for ${amount} coins`, amount);
    res.json({ success: true, state: gs() });
  }));

  return router;
}
