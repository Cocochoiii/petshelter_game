// ============ WelcomeScreen ============
import React, { useState } from 'react';
import { spriteToURL, D_D0, ICO_PAW, ICO_DROP, ICO_LEAF, ICO_BOWL, ICO_PILL, ICO_CAP, ICO_HOME, ICO_HAMMER, ICO_HEART, ICO_SPARKLE, ICO_STAR, ICO_COIN } from './sprites.js';

export function WelcomeScreen({ onStart }) {
  const [name, setName] = useState('');
  return (
    <div className="welcome">
      <div className="welcome-box">
        <img src={spriteToURL(D_D0, 4)} alt="Dog" className="w-dog" />
        <h1 className="w-title">Pet Paradise</h1>
        <p className="w-sub">Rescue stray animals, nurse them to health, and find them the perfect forever families.</p>
        <div className="w-features">
          <div><img src={spriteToURL(ICO_DROP,2.5)} alt="" className="w-fi"/> <strong>Groom</strong> — Scrub and bathe</div>
          <div><img src={spriteToURL(ICO_LEAF,2.5)} alt="" className="w-fi"/> <strong>Walk</strong> — Fresh air & love</div>
          <div><img src={spriteToURL(ICO_BOWL,2.5)} alt="" className="w-fi"/> <strong>Feed</strong> — Drag food to bowl</div>
          <div><img src={spriteToURL(ICO_PILL,2.5)} alt="" className="w-fi"/> <strong>Heal</strong> — Click wounds to treat</div>
          <div><img src={spriteToURL(ICO_CAP,2.5)} alt="" className="w-fi"/> <strong>Train</strong> — Hit cones in order</div>
          <div><img src={spriteToURL(ICO_HOME,2.5)} alt="" className="w-fi"/> <strong>Adopt</strong> — Match with families</div>
        </div>
        <input className="w-input" placeholder="Your name..." value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&onStart(name.trim()||'Director')} maxLength={30} autoFocus/>
        <button className="w-btn" onClick={()=>onStart(name.trim()||'Director')}>Start Your Journey</button>
      </div>
    </div>
  );
}

// ============ EventsModal ============
export function EventsModal({ events, onDismiss }) {
  if (!events?.length) return null;
  return (
    <div className="modal-overlay" onClick={onDismiss}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <h2>New Day</h2>
        {events.map((ev,i) => (
          <div key={i} className="modal-event">
            <div>{ev.message}</div>
            {ev.coins!==undefined&&ev.coins!==0&&(
              <div className="ev-nums">
                <span className={ev.coins>0?'pos':'neg'}>{ev.coins>0?'+':''}{ev.coins} coins</span>
                {ev.reputation>0&&<span className="pos">+{ev.reputation} rep</span>}
              </div>
            )}
          </div>
        ))}
        <button className="modal-btn" onClick={onDismiss}>Continue</button>
      </div>
    </div>
  );
}

// ============ AchievementPopup ============
export function AchievementPopup({ achievement, onDismiss }) {
  if (!achievement) return null;
  return (
    <div className="modal-overlay" onClick={onDismiss}>
      <div className="modal ach-modal" onClick={e=>e.stopPropagation()}>
        <div className="ach-celebration">
          {[...Array(12)].map((_,i)=>(
            <div key={i} className="confetti-piece" style={{
              left:`${5+Math.random()*90}%`,
              animationDelay:`${Math.random()*0.5}s`,
              backgroundColor:['#F47B4B','#E8668A','#5CB85C','#5BA4E5','#F5C542','#9B72CF'][i%6],
            }}/>
          ))}
        </div>
        <div className="ach-content">
          <div className="ach-big-badge">*</div>
          <div className="ach-label">Achievement Unlocked!</div>
          <div className="ach-name">{achievement.name}</div>
          <div className="ach-desc">{achievement.description}</div>
          <div className="ach-reward">+{achievement.reward} coins</div>
        </div>
        <button className="modal-btn" onClick={onDismiss}>Awesome!</button>
      </div>
    </div>
  );
}

// ============ AdoptionModal ============
export function AdoptionModal({ animal, adopters, onAdopt, onClose, busy }) {
  const [sel, setSel] = useState(null);
  const [result, setResult] = useState(null);

  if (!animal) return null;

  const getMatch = ad => {
    let s=40;
    if(ad.preference_species) s += ad.preference_species===animal.species?20:-10;
    if(ad.preference_personality&&ad.preference_personality===animal.personality) s+=20;
    if(animal.adoptability>=80) s+=15; else if(animal.adoptability>=60) s+=10; else if(animal.adoptability>=40) s+=5;
    s+=Math.floor(ad.love_level/20)+Math.floor(ad.patience/25);
    return Math.max(10,Math.min(100,s));
  };

  const handleAdopt = async() => {
    if(!sel)return;
    const r = await onAdopt(animal.id, sel.id);
    if(r) setResult(r);
  };

  if(result) return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="adopt-success">
          <div className="adopt-hearts">'* * * * *'</div>
          <h2>Adoption Successful!</h2>
          <p><strong>{result.animalName}</strong> found a forever home with <strong>{result.adopterName}</strong>!</p>
          <div className="adopt-stats">
            <div>Match: <strong>{result.matchScore}%</strong></div>
            <div className="pos">+{result.reward} coins</div>
            <div className="pos">+{result.reputationGain} rep</div>
          </div>
        </div>
        <button className="modal-btn" onClick={onClose}>Wonderful!</button>
      </div>
    </div>
  );

  const sorted = [...adopters].sort((a,b)=>getMatch(b)-getMatch(a));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal adopt-modal" onClick={e=>e.stopPropagation()}>
        <h2>Find a Home for {animal.name}</h2>
        <div className="adopt-animal-info">
          <strong>{animal.name}</strong> — {animal.personality} {animal.breed} | Adoptability: {animal.adoptability}%
        </div>
        {sorted.length===0?(
          <div className="empty-msg">No adopters available right now. Keep caring!</div>
        ):(
          sorted.map(ad=>{
            const ms=getMatch(ad);
            const cls=ms>=75?'great':ms>=50?'good':'poor';
            return(
              <div key={ad.id} className={`adopt-option ${sel?.id===ad.id?'selected':''}`} onClick={()=>setSel(ad)}>
                <div className="ao-top">
                  <span className="ao-emoji">{ad.emoji}</span>
                  <div><div className="ao-name">{ad.name}</div><div className="ao-desc">{ad.description}</div></div>
                </div>
                <div className="ao-match">
                  <span className={`match-pct ${cls}`}>{ms}%</span>
                  <div className="match-track"><div className={`match-fill ${cls}`} style={{width:`${ms}%`}}/></div>
                </div>
                <div className="ao-prefs">
                  {ad.preference_species&&<span className="ao-pref">Wants: {ad.preference_species}</span>}
                  {ad.preference_personality&&<span className="ao-pref">Likes: {ad.preference_personality}</span>}
                </div>
              </div>
            );
          })
        )}
        <div className="modal-btns">
          <button className="modal-btn secondary" onClick={onClose}>Cancel</button>
          {sorted.length>0&&<button className="modal-btn" onClick={handleAdopt} disabled={!sel||busy}>{sel?`Adopt → ${sel.name}`:'Pick a family'}</button>}
        </div>
      </div>
    </div>
  );
}

// ============ UpgradeShop ============

export function UpgradeShop({ upgrades, state, onBuy, busy }) {
  const iconMap = {
    hammer: ICO_HAMMER, tree: ICO_LEAF, medical: ICO_PILL,
    slide: ICO_HEART, sparkle: ICO_SPARKLE, cap: ICO_CAP, bowl: ICO_BOWL,
  };
  const facIcons = {
    has_garden: ICO_LEAF, has_clinic: ICO_PILL, has_playground: ICO_HEART,
    has_grooming_station: ICO_DROP, has_training_center: ICO_CAP, has_kitchen: ICO_BOWL,
  };
  const facs = [
    ['has_garden','Garden'],['has_clinic','Clinic'],['has_playground','Playground'],
    ['has_grooming_station','Grooming'],['has_training_center','Training'],['has_kitchen','Kitchen']
  ];
  return (
    <div>
      <div className="fac-bar">
        <span className="fac-level">Level {state?.shelter_level} | Cap: {state?.max_capacity}</span>
        {facs.map(([k,n])=>(
          <span key={k} className={`fac-item ${state?.[k]?'on':'off'}`}>
            <img src={spriteToURL(facIcons[k], 2)} alt="" className="fac-ico"/>
            {state?.[k]?'ON':'--'} {n}
          </span>
        ))}
      </div>
      <div className="upgrades-grid">
        {upgrades.map((u,i)=>(
          <div key={u.id} className={`u-card ${!u.available?'built':''}`} style={{animationDelay:`${i*0.06}s`}}>
            <div className="u-icon"><img src={spriteToURL(iconMap[u.icon]||ICO_HAMMER, 4)} alt="" className="u-ico-img"/></div>
            <div className="u-name">{u.name}</div>
            <div className="u-desc">{u.description}</div>
            <div className="u-effect">{u.effect}</div>
            {u.available ? (
              <button className="u-btn" onClick={()=>onBuy(u.id)} disabled={busy||!u.canAfford}>
                <img src={spriteToURL(ICO_COIN, 2)} alt="" style={{marginRight:3}}/>
                {u.canAfford ? `Build — ${u.price}` : `Need ${u.price}`}
              </button>
            ) : (
              <div className="u-built"><img src={spriteToURL(ICO_STAR, 2.5)} alt="" style={{marginRight:3}}/>Built</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ AdoptedWall ============
export function AdoptedWall({ animals }) {
  if(!animals?.length) return <div className="card"><div className="card-hdr"><img src={spriteToURL(ICO_HOME,2.5)} alt="" style={{marginRight:4}}/>Hall of Fame</div><div className="empty-msg">No adoptions yet!</div></div>;
  return (
    <div className="card">
      <div className="card-hdr"><img src={spriteToURL(ICO_HOME,2.5)} alt="" style={{marginRight:4}}/>Hall of Fame <span className="hdr-count">{animals.length} adopted</span></div>
      <div className="adopted-grid">
        {animals.map(a=>(
          <div key={a.id} className="adopted-item">
            <div className="ai-species">{a.species==='dog'?'D':a.species==='cat'?'C':'R'}</div>
            <div className="ai-name">{a.name}</div>
            <div className="ai-breed">{a.breed}</div>
            <div className="ai-family">~ {a.adopted_by}</div>
            {a.match_score&&<div className="ai-match">{a.match_score}% match</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ ActivityLog ============
export function ActivityLog({ logs }) {
  return (
    <div className="card">
      <div className="card-hdr">Activity Log</div>
      <div className="log-list">
        {logs.length===0?<div className="empty-msg">No activities yet.</div>:
          logs.map((l,i)=>(
            <div key={l.id||i} className={`log-item ${l.type}`}>
              {l.message}
              {l.coins_change!==0&&<span className={`log-coins ${l.coins_change>0?'pos':'neg'}`}>{l.coins_change>0?'+':''}{l.coins_change}</span>}
            </div>
          ))
        }
      </div>
    </div>
  );
}
