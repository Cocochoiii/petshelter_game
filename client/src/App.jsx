import React, { useState, useEffect, useCallback } from 'react';
import { useGame } from './hooks/useGame.js';
import GameWorld from './components/GameWorld.jsx';
import InteractionPanel from './components/InteractionPanel.jsx';
import SceneInteraction, { SCENES } from './components/SceneInteraction.jsx';
import CollectionPanel from './components/CollectionPanel.jsx';
import CatchStrays from './components/CatchStrays.jsx';
import AdopterSearch from './components/AdopterSearch.jsx';
import BuildPanel from "./components/BuildPanel.jsx";
import Tutorial from './components/Tutorial.jsx';
import { WelcomeScreen, EventsModal, AchievementPopup, AdoptionModal, AdoptedWall, ActivityLog } from './components/UI.jsx';
import { spriteToURL, ICO_COIN, ICO_STAR, ICO_PAW, ICO_HOME, ICO_HAMMER, ICO_SCROLL, ICO_HEART, ICO_CLOCK, ICO_TROPHY, ICO_MUSIC, TOOLS } from './components/sprites.js';
import { sfxClick, sfxSelect, sfxAction, sfxAdopt, sfxAchievement, sfxNextDay, sfxError, sfxCoin, startBGM, toggleMute } from './utils/sound.js';
import { VolunteerPanel } from './components/GameHUD.jsx';
import { updateChallenge, saveChallengeState, generateDailyChallenges, getSeason, SEASONS, saveToSlot, loadFromSlot, getSaveSlots, exportSave, importSave } from './utils/gameSystems.js';
import { getRepLevel, getNextRepLevel } from './utils/systems.js';

const TABS = [
  { id: 'world', icon: ICO_PAW, label: 'Shelter' },
  { id: 'rescue', icon: ICO_HEART, label: 'Rescue' },
  { id: 'fair', icon: ICO_HOME, label: 'Fair' },
  { id: 'build', icon: ICO_HAMMER, label: 'Build' },
  { id: 'collection', icon: ICO_TROPHY, label: 'Breeds' },
  { id: 'adopted', icon: ICO_STAR, label: 'Adopted' },
  { id: 'log', icon: ICO_SCROLL, label: 'Log' },
];

export default function App() {
  const g = useGame();
  const [tab, setTab] = useState('world');
  const [sel, setSel] = useState(null);
  const [adoptTarget, setAdoptTarget] = useState(null);
  const [started, setStarted] = useState(false);
  const [tool, setTool] = useState(null);
  const [muted, setMuted] = useState(false);
  const [activeScene, setActiveScene] = useState(null);
  const [showTutorial, setShowTutorial] = useState(!localStorage.getItem('pp_tutorial_done')); // {animalData, sceneId}

  // Scene interaction complete handler
  const handleSceneComplete = useCallback((sceneId, scene) => {
    if (!activeScene) return;
    const id = activeScene.animalData.id;
    // Apply rewards based on scene type
    if (scene.reward.health) g.heal(id);
    if (scene.reward.hygiene) g.clean(id);
    if (scene.reward.happiness) g.walk(id);
    if (scene.reward.hunger) g.feed(id);
    if (scene.reward.adoptability) g.train(id);
    sfxCoin();
    setActiveScene(null);
  }, [activeScene, g]);

  useEffect(() => { if (!started && g.gs?.day > 1) setStarted(true); }, [g.gs, started]);
  useEffect(() => { if (sel) { const u = g.animals.find(a => a.id === sel.id); u ? setSel(u) : setSel(null); } }, [g.animals]);
  useEffect(() => { if (g.toast?.type === 'success') sfxCoin(); else if (g.toast?.type === 'error') sfxError(); }, [g.toast]);
  useEffect(() => { if (g.newAch.length > 0) sfxAchievement(); }, [g.newAch]);

  useEffect(() => {
    const h = e => {
      const n = parseInt(e.key);
      if (n >= 1 && n <= 6) { setTool(p => p === TOOLS[n-1].id ? null : TOOLS[n-1].id); sfxSelect(); }
      if (e.key === 'Escape') { setTool(null); setSel(null); }
      if (e.key === 'm') setMuted(toggleMute());
    };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, []);

  const doAction = useCallback((id, type, free = false) => {
    const map = { clean: g.clean, walk: g.walk, play: g.play, feed: g.feed, heal: g.heal, train: g.train };
    if (map[type]) { sfxAction(type); map[type](id, free); updateChallenge(type); }
  }, [g]);

  const doAdoptDrop = useCallback((animal, adopter) => {
    if (animal.adoptability < 25) { sfxError(); return; }
    sfxAdopt(); g.adoptAnimal(animal.id, adopter.id); updateChallenge('adopt');
  }, [g]);

  // Volunteer auto-actions + nextDay
  const handleNextDay = useCallback(() => {
    sfxNextDay();
    const vols = JSON.parse(localStorage.getItem('pp_volunteers') || '[]');
    // Count garden items for attraction bonus
    const ups = JSON.parse(localStorage.getItem('pet_paradise_upgrades') || '{}');
    const gardenLvl = ['garden_bed','garden_tree','garden_butterfly','garden_pond','garden_gazebo'].filter(k=>ups[k]).length;
    g.nextDay(vols, gardenLvl);
    const day = (g.gs?.day || 1) + 1;
    saveChallengeState({ day, challenges: generateDailyChallenges(day) });
  }, [g]);

  if (g.loading) return (
    <div className="load-screen">
      <img src={spriteToURL(ICO_PAW, 10)} className="ld-img" alt="" />
      <div className="ld-title">Pet Paradise</div>
      <div className="ld-bar"><div className="ld-fill" /></div>
    </div>
  );

  if (!started) return <WelcomeScreen onStart={async n => { localStorage.removeItem('pet_paradise_upgrades'); await g.setPlayerName(n); setStarted(true); startBGM(); }} />;

  if (showTutorial) return <Tutorial onComplete={() => setShowTutorial(false)} />;

  const s = g.gs, urg = g.animals.filter(a => a.health < 25 || a.hygiene < 15 || a.hunger < 15).length;
  const rl = getRepLevel(s?.reputation || 0), nl = getNextRepLevel(s?.reputation || 0);
  const rp = nl ? ((s.reputation - rl.minRep) / (nl.minRep - rl.minRep)) * 100 : 100;

  return (
    <div className="game">
      {g.toast && <div className={`toast ${g.toast.type}`}>{g.toast.message}</div>}
      {g.newAch.length > 0 && <AchievementPopup achievement={g.newAch[0]} onDismiss={g.dismissAch} />}
      {g.dayEvents && g.newAch.length === 0 && <EventsModal events={g.dayEvents} onDismiss={g.dismissEvents} />}
      {adoptTarget && <AdoptionModal animal={adoptTarget} adopters={g.adopters} onAdopt={(...a) => { sfxAdopt(); g.adoptAnimal(...a); }} onClose={() => setAdoptTarget(null)} busy={g.busy} />}
      {activeScene && <SceneInteraction animal={activeScene.animalData} sceneId={activeScene.sceneId} onComplete={handleSceneComplete} onClose={() => setActiveScene(null)} gameCoins={s?.coins || 0} />}
      {sel && tab === 'world' && !adoptTarget && !activeScene && !g.dayEvents && g.newAch.length === 0 && (
        <InteractionPanel animal={sel} state={s} onAction={doAction} onAdopt={a => { setAdoptTarget(a); setSel(null); }} onClose={() => setSel(null)} busy={g.busy}
          onOpenScene={(sceneId) => { setActiveScene({ animalData: sel, sceneId }); setSel(null); }} />
      )}

      <header className="hud">
        <div className="hud-l"><img src={spriteToURL(ICO_PAW,3)} className="ri" alt=""/><b className="hud-n">Pet Paradise</b><span className="hud-d">{s?.player_name}</span></div>
        <div className="hud-c">
          <div className="res"><img src={spriteToURL(ICO_COIN,2.5)} className="ri" alt=""/>{s?.coins?.toLocaleString()}</div>
          <div className="res"><img src={spriteToURL(ICO_PAW,2.5)} className="ri" alt=""/>{g.count}/{s?.max_capacity}</div>
          <div className="res"><img src={spriteToURL(ICO_HOME,2.5)} className="ri" alt=""/>{s?.total_adopted}</div>
          <div className="rep" style={{borderColor:rl.color}}><img src={spriteToURL(ICO_STAR,2.5)} className="ri" alt=""/><span style={{color:rl.color}}>{rl.name}</span><div className="rep-b"><div className="rep-f" style={{width:`${rp}%`,background:rl.color}}/></div></div>
        </div>
        <div className="hud-r">
          <button className="mu" onClick={()=>{setMuted(toggleMute());sfxClick();}} title="[M]ute"><img src={spriteToURL(ICO_MUSIC,2.5)} className="ri" alt="" style={{opacity:muted?.3:1}}/></button>
          <span className="hd" style={{color:SEASONS[getSeason(s?.day||1)]?.color}}>Day {s?.day} - {SEASONS[getSeason(s?.day||1)]?.name}</span>
          <button className="nd" onClick={handleNextDay} disabled={g.busy}>Next Day</button>
        </div>
      </header>

      <nav className="tabs">
        {TABS.map(t=>(
          <button key={t.id} className={`tab${tab===t.id?' on':''}`} onClick={()=>{setTab(t.id);setSel(null);setTool(null);sfxClick();}}>
            <img src={spriteToURL(t.icon,2)} className="tab-i" alt=""/>{t.label}
            {t.id==='world'&&urg>0&&<span className="tb">{urg}</span>}
          </button>
        ))}
      </nav>

      <main className="main">
        {tab==='world'&&(
          <div className="world">
            <div className="cw"><GameWorld gameState={s} animals={g.animals} adopters={g.adopters} lastAction={g.lastAction} selectedTool={tool} onAnimalClick={a=>{setSel(a);sfxSelect();}} onAction={doAction} onAdoptDrop={doAdoptDrop} onOpenScene={(animalData,sceneId)=>{setActiveScene({animalData,sceneId});}}/></div>
            <div className="ql">{g.animals.map(a=>(
              <button key={a.id} className={`qi${sel?.id===a.id?' s':''}${(a.health<25||a.hygiene<15||a.hunger<15)?' u':''}`} onClick={()=>{setSel(a);sfxClick();}}>
                <b className="qs">{a.species[0].toUpperCase()}</b><span className="qn">{a.name}</span><span className="qa">{a.adoptability}%</span>
              </button>
            ))}</div>
          </div>
        )}
        {tab==='rescue'&&<CatchStrays onCatch={async(stray)=>{sfxAdopt();await g.rescue({name:stray.name,species:stray.species,breed:stray.breed||'Mixed',coat:stray.coat});updateChallenge('rescue');}} currentCount={g.animals?.length||0} maxCapacity={s?.max_capacity||6}/>}
        {tab==='fair'&&<AdopterSearch onFound={async(family)=>{sfxCoin();await g.addAdopter(family);}} currentAdopters={g.adopters?.length||0}/>}
        {tab==='build'&&<div><BuildPanel gameState={s} onServerBuild={id=>{sfxCoin();g.buyUpgrade(id);}} onSpendCoins={async cost=>{await g.spendCoins(cost);}} busy={g.busy}/><VolunteerPanel gameState={s}/>
          <div className="save-panel">
            <div className="save-title">Save & Export</div>
            <div className="save-slots">{[1,2,3].map(slot=>{const saves=getSaveSlots();const sv=saves[slot];return <div key={slot} className={`save-slot${sv?' active':''}`} onClick={()=>{if(sv&&window.confirm(`Load save ${slot}?`)){loadFromSlot(slot);window.location.reload();}}}><div className="ss-day">{sv?`Slot ${slot}`:`Empty ${slot}`}</div><div className="ss-info">{sv?new Date(sv.date).toLocaleDateString():'No save'}</div></div>})}</div>
            <div className="save-btns">
              <button className="save-btn" onClick={()=>{saveToSlot(1);sfxCoin();alert('Saved to Slot 1!');}}>Quick Save</button>
              <button className="save-btn blue" onClick={()=>{const d=exportSave();const b=new Blob([d],{type:'application/json'});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download='pet-paradise-save.json';a.click();}}>Export JSON</button>
              <button className="save-btn blue" onClick={()=>{const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=e=>{const r=new FileReader();r.onload=()=>{try{importSave(r.result);window.location.reload();}catch{alert('Invalid save file');}};r.readAsText(e.target.files[0]);};i.click();}}>Import JSON</button>
            </div>
          </div>
        </div>}
        {tab==='collection'&&<CollectionPanel animals={g.animals} adopted={g.adopted}/>}
        {tab==='adopted'&&<AdoptedWall animals={g.adopted}/>}
        {tab==='log'&&<div>
          <ActivityLog logs={g.logs}/>
          <div style={{padding:'12px 20px',display:'flex',gap:8,flexWrap:'wrap'}}>
            <button className="nd" onClick={()=>{saveToSlot(1);sfxCoin();alert('Saved!')}}>Save Slot 1</button>
            <button className="nd" onClick={()=>{saveToSlot(2);sfxCoin();alert('Saved!')}}>Save Slot 2</button>
            <button className="nd" onClick={()=>{saveToSlot(3);sfxCoin();alert('Saved!')}}>Save Slot 3</button>
            <button className="nd" onClick={()=>{loadFromSlot(1)?window.location.reload():alert('Empty!')}}>Load 1</button>
            <button className="nd" onClick={()=>{loadFromSlot(2)?window.location.reload():alert('Empty!')}}>Load 2</button>
            <button className="nd" onClick={()=>{loadFromSlot(3)?window.location.reload():alert('Empty!')}}>Load 3</button>
            <button className="nd" onClick={()=>{{const d=exportSave();const b=new Blob([d]);const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download='save.json';a.click()}}}>Export JSON</button>
            <button className="nd" onClick={()=>{const input=document.createElement('input');input.type='file';input.accept='.json';input.onchange=e=>{{const r=new FileReader();r.onload=()=>{importSave(r.result);window.location.reload();};r.readAsText(e.target.files[0]);}};input.click();}}>Import JSON</button>
            <button className="nd" style={{background:'#D44040',color:'#fff'}} onClick={()=>{if(confirm('Reset ALL progress?')){g.resetGame();window.location.reload();}}}>Reset Game</button>
          </div>
        </div>}
      </main>

      {tab==='world'&&(
        <div className="tb2">{TOOLS.map(t=>(
          <button key={t.id} className={`tl${tool===t.id?' on':''}`} onClick={()=>{setTool(p=>p===t.id?null:t.id);sfxSelect();}} title={`${t.label} [${t.key}]`}>
            <img src={spriteToURL(t.icon,3)} className="tli" alt=""/><span className="tll">{t.label}</span><span className="tlk">{t.key}</span>
          </button>
        ))}</div>
      )}
    </div>
  );
}
