import React, { useRef, useEffect, useState, useCallback } from 'react';
import { drawSprite, spriteToURL, ICO_HEART, ICO_STAR, ICO_HOME, ICO_PAW, ICO_COIN, NPC_V0 } from './sprites.js';
import { sfxClick, sfxAdopt } from '../utils/sound.js';

const FAMILY_TYPES = [
  { name: 'The Johnsons', pref: 'dog', color: '#5070B0', patience: 70, bonus: 30 },
  { name: 'Grandma Rose', pref: 'cat', color: '#A07040', patience: 90, bonus: 25 },
  { name: 'Alex & Jordan', pref: null, color: '#50A070', patience: 60, bonus: 20 },
  { name: 'Prof. Chen', pref: 'cat', color: '#706088', patience: 85, bonus: 35 },
  { name: 'Garcia Kids', pref: 'dog', color: '#D08040', patience: 50, bonus: 40 },
  { name: 'Nurse Emma', pref: 'cat', color: '#E07080', patience: 80, bonus: 30 },
  { name: 'The Parks', pref: 'dog', color: '#4080A0', patience: 65, bonus: 25 },
  { name: 'Artist Maya', pref: null, color: '#C060A0', patience: 75, bonus: 35 },
  { name: 'Coach Martinez', pref: 'dog', color: '#408050', patience: 60, bonus: 20 },
  { name: 'Librarian Fiona', pref: 'cat', color: '#806050', patience: 88, bonus: 30 },
  { name: 'Dr. Sarah', pref: 'cat', color: '#5090B0', patience: 78, bonus: 25 },
  { name: 'The Tanakas', pref: 'rabbit', color: '#A06060', patience: 75, bonus: 45 },
];

export default function AdopterSearch({ onFound, currentAdopters }) {
  const ref = useRef(null);
  const stateRef = useRef({
    walkers: [], score: 0, misses: 0, spawnTimer: 0, found: 0, particles: []
  });
  const cRef2 = useRef(null);
  const [dims, setDims] = useState({w:900,h:450});
  useEffect(()=>{const el=cRef2.current?.parentElement;if(!el)return;const ro=new ResizeObserver(()=>{const r=el.getBoundingClientRect();setDims({w:Math.min(900,Math.floor(r.width-16)),h:Math.min(450,Math.floor(r.width*0.5))});});ro.observe(el);return()=>ro.disconnect();},[]);
  const W=dims.w, H=dims.h;

  useEffect(() => {
    const s = stateRef.current;
    s.walkers = []; s.score = 0; s.misses = 0; s.found = 0;
    // Spawn initial walkers
    for (let i = 0; i < 3; i++) {
      const t = FAMILY_TYPES[Math.floor(Math.random() * FAMILY_TYPES.length)];
      s.walkers.push({ ...t, x: -0.1 - i * 0.3, y: 0.55 + Math.random() * 0.2, speed: 0.00015 + Math.random() * 0.0001, interested: Math.random() > 0.4 });
    }
  }, []);

  useEffect(() => {
    const cvs = ref.current; if (!cvs) return;
    const ctx = cvs.getContext('2d'); ctx.imageSmoothingEnabled = false;
    let lastT = 0;

    function loop(ts) {
      const dt = Math.min(ts - (lastT || ts), 50); lastT = ts;
      const s = stateRef.current;

      // BG - park/fair scene
      ctx.fillStyle = '#87CEEB'; ctx.fillRect(0, 0, W, H * 0.4);
      ctx.fillStyle = '#82D082'; ctx.fillRect(0, H * 0.4, W, H * 0.6);

      // Fair decorations
      ctx.fillStyle = '#E8734A';
      ctx.fillRect(W * 0.1, H * 0.15, W * 0.8, H * 0.06);
      ctx.fillStyle = '#FFD93D';
      for (let i = 0; i < 8; i++) {
        const fx = W * 0.15 + i * W * 0.09;
        ctx.beginPath(); ctx.moveTo(fx, H * 0.21); ctx.lineTo(fx - 8, H * 0.28); ctx.lineTo(fx + 8, H * 0.28); ctx.fill();
      }

      // Title area
      drawSprite(ctx, ICO_HOME, W / 2 - 30, 10, 3);
      drawSprite(ctx, ICO_HEART, W / 2 + 10, 10, 3);

      // Instructions
      ctx.font = 'bold 16px Quicksand'; ctx.fillStyle = '#3D2B1F'; ctx.textAlign = 'center';
      ctx.fillText('Click interested families to invite them!', W / 2, H * 0.12);
      ctx.font = '12px Quicksand'; ctx.fillStyle = '#8A7A68';
      ctx.fillText('Green heart = interested, Gray = just browsing', W / 2, H * 0.35);

      // Spawn new walkers
      s.spawnTimer -= dt;
      if (s.spawnTimer <= 0 && s.walkers.length < 6) {
        const t = FAMILY_TYPES[Math.floor(Math.random() * FAMILY_TYPES.length)];
        s.walkers.push({ ...t, x: -0.08, y: 0.5 + Math.random() * 0.25, speed: 0.00012 + Math.random() * 0.0001, interested: Math.random() > 0.35 });
        s.spawnTimer = 2000 + Math.random() * 3000;
      }

      // Draw & move walkers
      s.walkers.forEach(w => {
        w.x += w.speed * dt;
        const px = w.x * W, py = w.y * H;

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.08)';
        ctx.beginPath(); ctx.ellipse(px, py + 28, 12, 4, 0, 0, Math.PI * 2); ctx.fill();

        // Body
        const legOff = Math.sin(ts / 200 + w.x * 10) * 2;
        ctx.fillStyle = '#F0C8A0'; ctx.fillRect(px - 3, py - 6, 6, 6); // head
        ctx.fillStyle = w.color; ctx.fillRect(px - 4, py, 8, 10); // body
        ctx.fillStyle = '#5A5060'; ctx.fillRect(px - 3, py + 10, 3, 5 + legOff); ctx.fillRect(px + 1, py + 10, 3, 5 - legOff);

        // Interest indicator
        if (w.interested) {
          drawSprite(ctx, ICO_HEART, px - 6, py - 20, 1.5);
        } else {
          ctx.fillStyle = 'rgba(0,0,0,0.15)';
          ctx.beginPath(); ctx.arc(px, py - 14, 4, 0, Math.PI * 2); ctx.fill();
        }

        // Preference icon
        if (w.pref === 'dog') drawSprite(ctx, ICO_PAW, px + 8, py - 8, 1);
        else if (w.pref === 'cat') drawSprite(ctx, ICO_STAR, px + 8, py - 8, 1);
      });

      // Remove walkers that went off screen
      s.walkers = s.walkers.filter(w => {
        if (w.x > 1.1) {
          if (w.interested) s.misses++;
          return false;
        }
        return true;
      });

      // Particles
      s.particles = s.particles.filter(p => p.life > 0);
      s.particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.life -= dt / 1000;
        ctx.globalAlpha = Math.max(0, p.life);
        drawSprite(ctx, p.icon, p.x - 4, p.y - 4, 1.5);
        ctx.globalAlpha = 1;
      });

      // Score
      drawSprite(ctx, ICO_HOME, 15, H - 30, 2);
      ctx.font = 'bold 14px Quicksand'; ctx.fillStyle = '#3D2B1F'; ctx.textAlign = 'left';
      ctx.fillText(`Found: ${s.found}`, 40, H - 18);

      drawSprite(ctx, ICO_HEART, W - 120, H - 30, 2);
      ctx.fillText(`Missed: ${s.misses}`, W - 95, H - 18);

      requestAnimationFrame(loop);
    }
    const raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onClick = useCallback(e => {
    const r = ref.current.getBoundingClientRect();
    const mx = (e.clientX - r.left) / r.width;
    const my = (e.clientY - r.top) / r.height;
    const s = stateRef.current;

    for (let i = s.walkers.length - 1; i >= 0; i--) {
      const w = s.walkers[i];
      if (Math.hypot(mx - w.x, my - w.y) < 0.05) {
        if (w.interested) {
          // Found a family!
          sfxAdopt();
          s.found++;
          for (let j = 0; j < 5; j++) {
            s.particles.push({ x: w.x * W, y: w.y * H, vx: (Math.random() - 0.5) * 2, vy: -1 - Math.random(), life: 1, icon: j % 2 === 0 ? ICO_HEART : ICO_STAR });
          }
          s.walkers.splice(i, 1);
          onFound?.({ name: w.name, preference_species: w.pref, patience: w.patience, love_level: 70 + Math.floor(Math.random() * 25) });
        } else {
          // Not interested - they scatter
          sfxClick();
          w.speed *= 2;
          s.misses++;
        }
        return;
      }
    }
  }, [onFound]);

  return (
    <div className="catch-panel">
      <div className="catch-header">
        <img src={spriteToURL(ICO_HOME, 3)} alt="" />
        <div>
          <div className="catch-title">Adoption Fair</div>
          <div className="catch-sub">Click on interested families (green hearts) to invite them! Current adopters: {currentAdopters}</div>
        </div>
      </div>
      <canvas ref={e=>{ref.current=e;cRef2.current=e;}} width={W} height={H} onClick={onClick} className="catch-canvas" style={{ cursor: 'pointer', touchAction: 'none' }}
      onTouchStart={e=>{e.preventDefault();const t=e.touches[0];onClick({clientX:t.clientX,clientY:t.clientY,target:e.target});}} />
    </div>
  );
}
