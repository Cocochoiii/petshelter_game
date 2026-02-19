import React, { useState, useEffect } from 'react';
import { spriteToURL, ICO_STAR, ICO_HEART, ICO_PAW, ICO_COIN, ICO_DROP, ICO_BOWL, ICO_PILL, ICO_LEAF, ICO_CAP, ICO_HOME, ICO_SPARKLE, ICO_BONE, ICO_SUN, ICO_RAIN, ICO_MOON, ICO_EXCLAM, ICO_MUSIC } from './sprites.js';
import {
  generateDailyChallenges, getChallengeState, saveChallengeState,
  getWeather, WEATHER_TYPES, calculateDailyIncome,
  checkForEmergency, getEmergencyState, saveEmergencyState,
  getGrowthStage, GROWTH_STAGES,
  getVolunteerState, VOLUNTEERS, getVolunteerCost, saveVolunteerState,
  getCommunityEvent,
} from '../utils/gameSystems.js';

const ICON_MAP = {
  bowl: ICO_BOWL, drop: ICO_DROP, pill: ICO_PILL, leaf: ICO_LEAF,
  cap: ICO_CAP, heart: ICO_HEART, home: ICO_HOME, paw: ICO_PAW,
  star: ICO_STAR, coin: ICO_COIN, sparkle: ICO_SPARKLE, bone: ICO_BONE,
  sun: ICO_SUN, rain: ICO_RAIN, moon: ICO_MOON, exclam: ICO_EXCLAM,
};

// ═══ DAILY CHALLENGES BAR ═══
export function DailyChallenges({ day }) {
  const [state, setState] = useState(getChallengeState());

  useEffect(() => {
    const s = getChallengeState();
    if (!s.day || s.day !== day) {
      const challenges = generateDailyChallenges(day);
      const ns = { day, challenges };
      saveChallengeState(ns);
      setState(ns);
    } else {
      setState(s);
    }
  }, [day]);

  if (!state.challenges) return null;
  const allDone = state.challenges.every(c => c.completed);

  return (
    <div className="dc-bar">
      <div className="dc-title">
        <img src={spriteToURL(ICO_STAR, 2)} alt="" />
        <span>Daily</span>
      </div>
      {state.challenges.map((c, i) => (
        <div key={i} className={`dc-item${c.completed ? ' done' : ''}`}>
          <img src={spriteToURL(ICON_MAP[c.icon] || ICO_STAR, 2)} alt="" />
          <div className="dc-info">
            <div className="dc-desc">{c.desc}</div>
            <div className="dc-prog">
              <div className="dc-pbar"><div className="dc-pfill" style={{ width: `${(c.progress / c.target) * 100}%` }} /></div>
              <span className="dc-pnum">{c.progress}/{c.target}</span>
            </div>
          </div>
          {c.completed && <img src={spriteToURL(ICO_STAR, 2)} className="dc-check" alt="" />}
        </div>
      ))}
      {allDone && <div className="dc-bonus">All complete! +bonus coins</div>}
    </div>
  );
}

// ═══ WEATHER INDICATOR ═══
export function WeatherBadge({ day }) {
  const weatherId = getWeather(day);
  const weather = WEATHER_TYPES[weatherId];
  const icon = weatherId === 'rainy' || weatherId === 'stormy' ? ICO_RAIN :
    weatherId === 'snowy' ? ICO_MOON : weatherId === 'hot' ? ICO_EXCLAM : ICO_SUN;

  return (
    <div className="weather-badge" style={{ borderColor: weather.color }}>
      <img src={spriteToURL(icon, 2)} alt="" />
      <span style={{ color: weather.color }}>{weather.name}</span>
    </div>
  );
}

// ═══ EMERGENCY ALERT ═══
export function EmergencyAlert({ day, onDismiss }) {
  const [emergency, setEmergency] = useState(getEmergencyState());

  useEffect(() => {
    const existing = getEmergencyState();
    if (existing && day <= existing.deadline) {
      setEmergency(existing);
      return;
    }
    if (existing && day > existing.deadline) {
      // Expired — apply penalty
      saveEmergencyState(null);
      setEmergency(null);
      return;
    }
    const newEmg = checkForEmergency(day);
    if (newEmg) {
      saveEmergencyState(newEmg);
      setEmergency(newEmg);
    }
  }, [day]);

  if (!emergency) return null;
  const daysLeft = emergency.deadline - day;
  const icon = ICON_MAP[emergency.icon] || ICO_EXCLAM;

  return (
    <div className="emg-bar">
      <img src={spriteToURL(icon, 2.5)} alt="" />
      <div className="emg-info">
        <div className="emg-name">{emergency.name}</div>
        <div className="emg-desc">{emergency.task}</div>
      </div>
      <div className="emg-timer">{daysLeft > 0 ? `${daysLeft} day${daysLeft > 1 ? 's' : ''} left` : 'TODAY!'}</div>
      <div className="emg-reward">
        <img src={spriteToURL(ICO_COIN, 2)} alt="" />{emergency.reward.coins}
      </div>
    </div>
  );
}

// ═══ COMMUNITY EVENT BANNER ═══
export function CommunityBanner({ day }) {
  const event = getCommunityEvent(day);
  if (!event) return null;

  return (
    <div className="comm-banner">
      <img src={spriteToURL(ICO_MUSIC, 2)} alt="" />
      <span className="comm-name">{event.name}</span>
      <span className="comm-desc">{event.desc}</span>
    </div>
  );
}

// ═══ INCOME SUMMARY (shown on Next Day) ═══
export function IncomeSummary({ gameState, adoptedCount }) {
  const income = calculateDailyIncome(gameState, adoptedCount);
  const volCost = getVolunteerCost();
  const net = income - volCost;

  return (
    <div className="income-row">
      <span>Daily income: +{income}c</span>
      {volCost > 0 && <span>Volunteer wages: -{volCost}c</span>}
      <span style={{ fontWeight: 800, color: net >= 0 ? '#6BBF6B' : '#D44040' }}>Net: {net >= 0 ? '+' : ''}{net}c</span>
    </div>
  );
}

// ═══ GROWTH STAGE DISPLAY ═══
export function GrowthBadge({ animal }) {
  const stage = getGrowthStage(animal.days_in_shelter || 0, animal.age);
  const info = GROWTH_STAGES[stage];
  if (!info) return null;
  const icon = ICON_MAP[info.icon] || ICO_STAR;

  return (
    <span className={`growth-badge ${stage}`}>
      <img src={spriteToURL(icon, 1.5)} alt="" />
      {info.name}
    </span>
  );
}

// ═══ VOLUNTEER PANEL (in Build tab) ═══
export function VolunteerPanel({ gameState, onHire, onFire }) {
  const [hired, setHired] = useState(getVolunteerState());
  const totalCost = hired.reduce((s, id) => s + (VOLUNTEERS.find(v => v.id === id)?.cost || 0), 0);

  return (
    <div className="vol-panel">
      <div className="vol-title">
        <img src={spriteToURL(ICO_HEART, 2.5)} alt="" />
        Volunteers
        <span className="vol-cost">Daily wage: {totalCost}c</span>
      </div>
      <div className="vol-grid">
        {VOLUNTEERS.map(v => {
          const isHired = hired.includes(v.id);
          return (
            <div key={v.id} className={`vol-card${isHired ? ' hired' : ''}`}>
              <img src={spriteToURL(ICON_MAP[v.action === 'feed' ? 'bowl' : v.action === 'clean' ? 'drop' : v.action === 'walk' ? 'leaf' : 'pill'], 3)} alt="" />
              <div className="vol-name">{v.name}</div>
              <div className="vol-desc">{v.desc}</div>
              <div className="vol-wage">{v.cost}c/day</div>
              {isHired ? (
                <button className="vol-btn fire" onClick={() => {
                  const ns = hired.filter(h => h !== v.id);
                  saveVolunteerState(ns); setHired(ns);
                }}>Fire</button>
              ) : (
                <button className="vol-btn hire" onClick={() => {
                  const ns = [...hired, v.id];
                  saveVolunteerState(ns); setHired(ns);
                }}>Hire {v.cost}c/day</button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
