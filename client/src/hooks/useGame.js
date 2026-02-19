import { useState, useCallback, useEffect, useRef } from 'react';
import { api } from '../utils/api.js';

export function useGame() {
  const [gs, setGs] = useState(null);
  const [animals, setAnimals] = useState([]);
  const [adopted, setAdopted] = useState([]);
  const [adopters, setAdopters] = useState([]);
  const [logs, setLogs] = useState([]);
  const [upgrades, setUpgrades] = useState([]);
  const [achievements, setAch] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [dayEvents, setDayEvents] = useState(null);
  const [newAch, setNewAch] = useState([]);
  const [count, setCount] = useState(0);
  const [lastAction, setLastAction] = useState(null); // {animalId, type} for animations
  const tt = useRef(null);

  const showToast = useCallback((m, t='info') => {
    if(tt.current) clearTimeout(tt.current);
    setToast({message:m,type:t});
    tt.current = setTimeout(()=>setToast(null),3000);
  },[]);

  const load = useCallback(async()=>{
    try{
      const d=await api.getState();
      setGs(d.state); setAnimals(d.animals); setAdopted(d.adoptedAnimals||[]); setAdopters(d.adopters);
      setLogs(d.logs); setCount(d.currentCount); setAch(d.achievements||[]);
      if(d.newAchievements?.length) setNewAch(p=>[...p,...d.newAchievements]);
      const u=await api.getUpgrades(); setUpgrades(u.upgrades||[]);
    }catch(e){ showToast('Failed to load','error'); }
    finally{ setLoading(false); }
  },[showToast]);

  useEffect(()=>{ load(); },[load]);

  const doAction = useCallback(async(fn,type,animalId)=>{
    if(busy)return null; setBusy(true);
    try{
      const r=await fn();
      if(r.state)setGs(r.state);
      if(r.animal)setAnimals(p=>p.map(a=>a.id===r.animal.id?r.animal:a));
      showToast(r.message||'Done!','success');
      if(animalId&&type) setLastAction({animalId,type,ts:Date.now()});
      const [sd,ud]=await Promise.all([api.getState(),api.getUpgrades()]);
      setLogs(sd.logs); setUpgrades(ud.upgrades||[]); setAch(sd.achievements||[]); setGs(sd.state);
      if(sd.newAchievements?.length) setNewAch(p=>[...p,...sd.newAchievements]);
      return r;
    }catch(e){ showToast(e.message,'error'); return null; }
    finally{ setBusy(false); }
  },[busy,showToast]);

  const clean = useCallback((id,free)=>doAction(()=>api.clean(id,free),'clean',id),[doAction]);
  const walk = useCallback((id,free)=>doAction(()=>api.walk(id,free),'walk',id),[doAction]);
  const play = useCallback((id)=>doAction(()=>api.play(id),'play',id),[doAction]);
  const feed = useCallback((id,free)=>doAction(()=>api.feed(id,free),'feed',id),[doAction]);
  const heal = useCallback((id,free)=>doAction(()=>api.heal(id,free),'heal',id),[doAction]);
  const train = useCallback((id,free)=>doAction(()=>api.train(id,free),'train',id),[doAction]);
  const buyUpgrade = useCallback((id)=>doAction(()=>api.buyUpgrade(id)),[doAction]);
  const spendCoins = useCallback(async(amount)=>{
    if(busy)return;setBusy(true);
    try{const r=await api.spendCoins(amount);if(r.state)setGs(r.state);await load();return r;}
    catch(e){showToast(e.message,'error');return null;}
    finally{setBusy(false);}
  },[busy,load,showToast]);

  const nextDay = useCallback(async(volunteers=[],gardenLevel=0)=>{
    if(busy)return; setBusy(true);
    try{
      const d=await api.nextDay(volunteers,gardenLevel);
      setGs(d.state); setAnimals(d.animals); setAdopters(d.adopters);
      if(d.events?.length) setDayEvents(d.events);
      if(d.newAchievements?.length) setNewAch(p=>[...p,...d.newAchievements]);
      await load();
    }catch(e){ showToast(e.message,'error'); }
    finally{ setBusy(false); }
  },[busy,load,showToast]);

  const adoptAnimal = useCallback(async(aid,adid)=>{
    if(busy)return null; setBusy(true);
    try{ const r=await api.adopt(aid,adid); showToast(r.message,'success'); await load(); return r; }
    catch(e){ showToast(e.message,'error'); return null; }
    finally{ setBusy(false); }
  },[busy,load,showToast]);

  const resetGame = useCallback(async()=>{
    if(busy)return; setBusy(true);
    try{ localStorage.removeItem('pet_paradise_upgrades'); await api.resetGame(); showToast('Game reset!','info'); setLoading(true); await load(); }
    catch(e){ showToast(e.message,'error'); }
    finally{ setBusy(false); }
  },[busy,load,showToast]);

  return {
    gs, animals, adopted, adopters, logs, upgrades, achievements, loading, busy, toast,
    dayEvents, newAch, count, lastAction,
    setPlayerName: async n=>{ await api.setName(n); setGs(p=>p?{...p,player_name:n}:p); },
    nextDay, clean, walk, play, feed, heal, train, adoptAnimal, buyUpgrade, spendCoins, resetGame,
    rescue: async(data)=>{try{const r=await api.rescue(data);if(r.state)setGs(r.state);if(r.animals)setAnimals(r.animals);return r;}catch(e){showToast(e.message,'error');}},
    addAdopter: async(data)=>{try{const r=await api.addAdopter(data);if(r.state)setGs(r.state);await load();return r;}catch(e){showToast(e.message,'error');}},
    dismissEvents:()=>setDayEvents(null), dismissAch:()=>setNewAch(p=>p.slice(1)), load,
  };
}
