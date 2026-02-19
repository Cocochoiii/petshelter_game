import React, { useState } from 'react';
import { spriteToURL, ICO_PAW, ICO_HEART, ICO_HOME, ICO_HAMMER, ICO_BOWL, ICO_DROP, ICO_STAR, ICO_COIN, D_D0, C_D0, R_D0 } from './sprites.js';

const STEPS = [
  { title: 'Welcome to Pet Paradise!', icon: ICO_PAW,
    text: 'You run an animal shelter. Care for animals, build facilities, and find them forever homes!' },
  { title: 'Your Animals', icon: ICO_HEART,
    text: 'Click an animal to see their stats. They need food, baths, health care, and love! Use the toolbar at the bottom for quick actions.' },
  { title: 'Drag & Drop', icon: ICO_DROP,
    text: 'Drag animals to different zones: Bath, Kitchen, Clinic, Training, or Playground. Drag to a zone costs coins but gives full effect!' },
  { title: 'Free Mini-Games', icon: ICO_STAR,
    text: 'Click an animal → use action buttons for free mini-games (60% effect). Great for saving coins early on!' },
  { title: 'Build & Upgrade', icon: ICO_HAMMER,
    text: 'Go to the Build tab to purchase buildings and items. Each building unlocks new features and zones!' },
  { title: 'Rescue & Adopt', icon: ICO_HOME,
    text: 'Rescue tab: catch strays! Fair tab: find adopter families! Match animals with the right family for bonus coins.' },
  { title: 'Garden = Attraction', icon: ICO_BOWL,
    text: 'Build garden items to attract more adopters automatically. Playground lets animals play for happiness + adoptability!' },
  { title: 'Ready to Start!', icon: ICO_PAW,
    text: 'Tip: Start with free mini-games, build Kitchen or Bath first, then rescue more animals. Good luck!' },
];

export default function Tutorial({ onComplete }) {
  const [step, setStep] = useState(0);
  const s = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div className="tut-overlay">
      <div className="tut-box">
        <div className="tut-progress">
          {STEPS.map((_, i) => <div key={i} className={`tut-dot${i === step ? ' active' : i < step ? ' done' : ''}`} />)}
        </div>
        <img src={spriteToURL(s.icon, 5)} alt="" className="tut-icon" />
        <h2 className="tut-title">{s.title}</h2>
        <p className="tut-text">{s.text}</p>
        <div className="tut-btns">
          {step > 0 && <button className="tut-btn tut-back" onClick={() => setStep(step - 1)}>Back</button>}
          <button className="tut-btn tut-next" onClick={() => {
            if (isLast) { localStorage.setItem('pp_tutorial_done', '1'); onComplete(); }
            else setStep(step + 1);
          }}>{isLast ? "Let's Go!" : 'Next'}</button>
        </div>
        <button className="tut-skip" onClick={() => { localStorage.setItem('pp_tutorial_done', '1'); onComplete(); }}>Skip Tutorial</button>
      </div>
    </div>
  );
}
