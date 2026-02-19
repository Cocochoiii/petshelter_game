import React, { useRef, useEffect, useState, useCallback } from 'react';
import { drawSprite, spriteToURL, getFrames, recolor,
  ICO_HEART, ICO_STAR, ICO_SPARKLE, ICO_BUBBLE, ICO_BONE, ICO_BOWL,
  ICO_DROP, ICO_PILL, ICO_PAW, ICO_MUSIC, ICO_LEAF, ICO_CAP, ICO_COIN,
  FURN_BED, FURN_BALL, FURN_CONE,
} from './sprites.js';
import { sfxAction, sfxClick, sfxCoin } from '../utils/sound.js';

// ═══ SCENE DEFINITIONS ═══
// Each building item can have a unique interaction scene
const SCENES = {
  // ── CLINIC ──
  exam_table: {
    name: 'Examination', bg: '#F0F8FF', floor: '#E0EEF8',
    desc: 'Place animal on table and check 4 body areas',
    difficulty: 2, reward: { health: 20 }, cost: 25,
    type: 'click_zones', // click specific zones in order
    zones: [
      { x: 0.3, y: 0.4, r: 0.08, label: 'Eyes', icon: ICO_SPARKLE },
      { x: 0.5, y: 0.35, r: 0.08, label: 'Ears', icon: ICO_STAR },
      { x: 0.5, y: 0.55, r: 0.08, label: 'Heart', icon: ICO_HEART },
      { x: 0.7, y: 0.5, r: 0.08, label: 'Paws', icon: ICO_PAW },
    ],
  },
  xray: {
    name: 'X-Ray Scan', bg: '#1A2030', floor: '#152028',
    desc: 'Hold still! Scan takes 3 passes',
    difficulty: 3, reward: { health: 35 }, cost: 40,
    type: 'hold_steady', // keep mouse in zone for duration
  },
  recovery_beds: {
    name: 'Recovery Rest', bg: '#FFF5F5', floor: '#F0E8E8',
    desc: 'Tuck animal in and keep them calm',
    difficulty: 1, reward: { health: 15, happiness: 10 }, cost: 15,
    type: 'auto_progress',
  },

  // ── GROOMING ──
  spa_pool: {
    name: 'Luxury Spa', bg: '#E0F0F8', floor: '#C8E0F0',
    desc: 'Massage bubbles! Pop 8 bubbles as they rise',
    difficulty: 3, reward: { hygiene: 40, happiness: 15 }, cost: 30,
    type: 'pop_bubbles',
    count: 8,
  },
  shower: {
    name: 'Warm Shower', bg: '#D8EEF8', floor: '#C0D8E8',
    desc: 'Direct the water stream over the animal',
    difficulty: 2, reward: { hygiene: 25 }, cost: 15,
    type: 'drag_over', // drag cursor over animal body
  },

  // ── PLAYGROUND ──
  tunnel: {
    name: 'Play Tunnel', bg: '#E8F5E9', floor: '#C8E0C8',
    desc: 'Guide animal through the tunnel! Click openings in sequence',
    difficulty: 2, reward: { happiness: 25 }, cost: 10,
    type: 'click_sequence',
    points: [{x:0.15,y:0.5},{x:0.38,y:0.35},{x:0.62,y:0.55},{x:0.85,y:0.4}],
  },
  cat_tower: {
    name: 'Climbing Tower', bg: '#FFF8EE', floor: '#F0E4D0',
    desc: 'Help animal climb 5 levels! Click each platform',
    difficulty: 3, reward: { happiness: 35, health: 5 }, cost: 15,
    type: 'click_sequence',
    points: [{x:0.5,y:0.85},{x:0.35,y:0.68},{x:0.6,y:0.52},{x:0.4,y:0.35},{x:0.5,y:0.15}],
  },
  swing: {
    name: 'Swing Time', bg: '#E8F5E9', floor: '#C8E0C8',
    desc: 'Click at the right moment to push higher!',
    difficulty: 2, reward: { happiness: 20 }, cost: 8,
    type: 'timing_click', // click when indicator in zone
  },

  // ── TRAINING ──
  hoop: {
    name: 'Hoop Jump', bg: '#FFF8EE', floor: '#F0E4D0',
    desc: 'Click when animal is aligned with the hoop!',
    difficulty: 3, reward: { adoptability: 30 }, cost: 25,
    type: 'timing_click',
  },
  ramp: {
    name: 'Ramp Balance', bg: '#FFF8EE', floor: '#F0E4D0',
    desc: 'Keep the balance bar centered by clicking left/right',
    difficulty: 2, reward: { adoptability: 20, happiness: 5 }, cost: 18,
    type: 'balance',
  },
  stage: {
    name: 'Show Performance', bg: '#FFF0E0', floor: '#F0DCC0',
    desc: 'Perform 5 tricks! Click the matching icon',
    difficulty: 4, reward: { adoptability: 40, happiness: 10 }, cost: 35,
    type: 'match_icons',
    count: 5,
  },

  // ── KITCHEN ──
  fountain: {
    name: 'Fresh Water', bg: '#F0F8FF', floor: '#E0EEF8',
    desc: 'Fill the bowl from the fountain',
    difficulty: 1, reward: { hunger: 15 }, cost: 5,
    type: 'auto_progress',
  },
  chef_station: {
    name: 'Premium Meal', bg: '#FFF8EE', floor: '#F0E4D0',
    desc: 'Mix 3 ingredients to make a gourmet meal!',
    difficulty: 3, reward: { hunger: 40, health: 10 }, cost: 30,
    type: 'click_sequence',
    points: [{x:0.2,y:0.3},{x:0.5,y:0.25},{x:0.8,y:0.3}],
  },

  // ── GARDEN ──
  koi_pond: {
    name: 'Pond Relaxation', bg: '#E8F5FF', floor: '#D0E8F0',
    desc: 'Watch the fish — tap ripples to keep calm',
    difficulty: 1, reward: { happiness: 20, health: 5 }, cost: 8,
    type: 'pop_bubbles',
    count: 6,
  },
  gazebo: {
    name: 'Visitor Meet & Greet', bg: '#FFF8EE', floor: '#F0E4D0',
    desc: 'Socialize with visitors — boost adoptability!',
    difficulty: 2, reward: { adoptability: 25, happiness: 10 }, cost: 12,
    type: 'auto_progress',
  },
};

// ═══ SCENE CANVAS ═══
function SceneCanvas({ animal, scene, sceneId, onComplete }) {
  const ref = useRef(null);
  const state = useRef({ progress: 0, t: 0, clicked: [], bubbles: [], balance: 0.5, swingAngle: 0, matchIcons: [], matchCurrent: 0, holdTimer: 0, particles: [] });
  const rafRef = useRef(null);
  const W = 1000, H = 550;

  // Init scene-specific state
  useEffect(() => {
    const s = state.current;
    s.progress = 0; s.t = 0; s.clicked = []; s.particles = [];
    if (scene.type === 'pop_bubbles') {
      s.bubbles = Array.from({ length: scene.count || 8 }, (_, i) => ({
        x: 0.15 + Math.random() * 0.7, y: 1.1 + i * 0.15, speed: 0.0003 + Math.random() * 0.0003, popped: false, size: 0.03 + Math.random() * 0.02
      }));
    }
    if (scene.type === 'match_icons') {
      const icons = [ICO_HEART, ICO_STAR, ICO_PAW, ICO_BONE, ICO_SPARKLE];
      s.matchIcons = Array.from({ length: scene.count || 5 }, () => icons[Math.floor(Math.random() * icons.length)]);
      s.matchCurrent = 0;
    }
  }, [scene]);

  useEffect(() => {
    const cvs = ref.current; if (!cvs) return;
    const ctx = cvs.getContext('2d'); ctx.imageSmoothingEnabled = false;
    const fr = getFrames(animal.species);
    const sprite = recolor(fr.d[0], animal.coat || 'brown');
    let lastT = 0;

    function loop(ts) {
      const dt = Math.min(ts - (lastT || ts), 50); lastT = ts;
      const s = state.current; s.t += dt;

      // ── BG ──
      ctx.fillStyle = scene.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = scene.floor; ctx.fillRect(0, H * 0.65, W, H * 0.35);

      // ── SCENE TITLE ──
      ctx.font = 'bold 22px Quicksand'; ctx.fillStyle = '#3D2B1F'; ctx.textAlign = 'center';
      ctx.fillText(scene.name, W / 2, 30);
      ctx.font = '14px Quicksand'; ctx.fillStyle = '#8A7A68';
      ctx.fillText(scene.desc, W / 2, 50);

      // ── ANIMAL (center) ──
      const ax = W / 2 - 48, ay = H * 0.35;
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.beginPath(); ctx.ellipse(ax + 48, ay + 105, 45, 14, 0, 0, Math.PI * 2); ctx.fill();
      drawSprite(ctx, sprite, ax, ay, 4);

      // ── SCENE-SPECIFIC RENDERING ──
      if (scene.type === 'click_zones') {
        (scene.zones || []).forEach((z, i) => {
          const zx = z.x * W, zy = z.y * H, zr = z.r * W;
          const done = s.clicked.includes(i);
          const isNext = !done && i === (s.clicked.length);
          if (done) {
            drawSprite(ctx, ICO_STAR, zx - 10, zy - 10, 3);
          } else {
            ctx.strokeStyle = isNext ? `rgba(107,191,107,${0.5 + Math.sin(s.t / 200) * 0.3})` : 'rgba(0,0,0,0.15)';
            ctx.lineWidth = isNext ? 3 : 1;
            ctx.beginPath(); ctx.arc(zx, zy, zr, 0, Math.PI * 2); ctx.stroke();
            if (isNext) { drawSprite(ctx, z.icon, zx - 10, zy - 10, 2.5); }
            ctx.font = '11px Quicksand'; ctx.fillStyle = '#5A4030'; ctx.textAlign = 'center';
            ctx.fillText(z.label, zx, zy + zr + 14);
          }
        });
      }

      if (scene.type === 'pop_bubbles') {
        s.bubbles.forEach(b => {
          if (b.popped) return;
          b.y -= b.speed * dt;
          b.x += Math.sin(s.t / 500 + b.x * 10) * 0.0002;
          if (b.y < -0.1) { b.y = 1.1; } // recycle
          const bx = b.x * W, by = b.y * H, br = b.size * W;
          ctx.fillStyle = 'rgba(120,190,240,0.3)';
          ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(100,170,220,0.5)'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.4)';
          ctx.beginPath(); ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.3, 0, Math.PI * 2); ctx.fill();
        });
      }

      if (scene.type === 'timing_click') {
        const angle = Math.sin(s.t / 400) * Math.PI * 0.4;
        const cx = W / 2, cy = H * 0.3;
        const targetZone = 0.15;
        // Swing arm
        ctx.save(); ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.fillStyle = '#8B6F47'; ctx.fillRect(-4, 0, 8, 120);
        ctx.fillStyle = '#D4943C'; ctx.fillRect(-12, 115, 24, 8);
        ctx.restore();
        // Target zone
        const barX = 100, barY = H - 60, barW = W - 200;
        ctx.fillStyle = '#E0E0E0'; ctx.fillRect(barX, barY, barW, 20);
        ctx.fillStyle = 'rgba(107,191,107,0.4)';
        const zoneStart = barX + barW * (0.5 - targetZone);
        ctx.fillRect(zoneStart, barY, barW * targetZone * 2, 20);
        // Indicator
        const ind = barX + (0.5 + Math.sin(s.t / 400) * 0.45) * barW;
        ctx.fillStyle = '#E8734A'; ctx.fillRect(ind - 3, barY - 5, 6, 30);
        ctx.font = 'bold 14px Quicksand'; ctx.fillStyle = '#3D2B1F'; ctx.textAlign = 'center';
        ctx.fillText('Click when the bar is in the green zone!', W / 2, H - 30);
      }

      if (scene.type === 'click_sequence') {
        (scene.points || []).forEach((p, i) => {
          const px = p.x * W, py = p.y * H;
          const done = s.clicked.includes(i);
          const isNext = !done && i === s.clicked.length;
          if (done) {
            drawSprite(ctx, ICO_STAR, px - 10, py - 10, 3);
            drawSprite(ctx, ICO_PAW, px - 8, py + 8, 2);
          } else {
            ctx.fillStyle = isNext ? `rgba(107,191,107,${0.4 + Math.sin(s.t / 200) * 0.2})` : 'rgba(0,0,0,0.06)';
            ctx.beginPath(); ctx.arc(px, py, 25, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = isNext ? '#6BBF6B' : '#C0B8A8'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(px, py, 25, 0, Math.PI * 2); ctx.stroke();
            ctx.font = 'bold 16px Quicksand'; ctx.fillStyle = isNext ? '#4A9E4A' : '#B0A090'; ctx.textAlign = 'center';
            ctx.fillText(`${i + 1}`, px, py + 6);
          }
          // Lines between points
          if (i > 0) {
            const prev = scene.points[i - 1];
            ctx.strokeStyle = s.clicked.includes(i - 1) ? 'rgba(107,191,107,0.3)' : 'rgba(0,0,0,0.06)';
            ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(prev.x * W, prev.y * H); ctx.lineTo(px, py); ctx.stroke();
            ctx.setLineDash([]);
          }
        });
      }

      if (scene.type === 'balance') {
        s.balance += (Math.random() - 0.5) * 0.002 * dt;
        s.balance = Math.max(0, Math.min(1, s.balance));
        // Auto progress when balanced
        if (Math.abs(s.balance - 0.5) < 0.15) s.progress = Math.min(100, s.progress + dt / 40);
        const barX = 100, barY = H - 70, barW = W - 200;
        ctx.fillStyle = '#E0E0E0'; ctx.fillRect(barX, barY, barW, 24);
        // Center zone
        ctx.fillStyle = 'rgba(107,191,107,0.3)'; ctx.fillRect(barX + barW * 0.35, barY, barW * 0.3, 24);
        // Balance indicator
        ctx.fillStyle = Math.abs(s.balance - 0.5) < 0.15 ? '#6BBF6B' : '#E8734A';
        ctx.fillRect(barX + s.balance * barW - 6, barY - 4, 12, 32);
        ctx.font = 'bold 14px Quicksand'; ctx.fillStyle = '#3D2B1F'; ctx.textAlign = 'center';
        ctx.fillText('Click left/right sides to balance!', W / 2, H - 35);
      }

      if (scene.type === 'match_icons' && s.matchIcons.length > 0) {
        const current = s.matchCurrent;
        if (current < s.matchIcons.length) {
          // Show target icon
          ctx.font = 'bold 14px Quicksand'; ctx.fillStyle = '#5A4030'; ctx.textAlign = 'center';
          ctx.fillText(`Match this icon! (${current + 1}/${s.matchIcons.length})`, W / 2, 70);
          drawSprite(ctx, s.matchIcons[current], W / 2 - 16, 80, 4);
          // Show options
          const options = [ICO_HEART, ICO_STAR, ICO_PAW, ICO_BONE, ICO_SPARKLE];
          options.forEach((ico, i) => {
            const ox = 180 + i * 130, oy = H - 100;
            ctx.strokeStyle = '#C0B8A8'; ctx.lineWidth = 2;
            ctx.strokeRect(ox - 20, oy - 20, 40, 40);
            drawSprite(ctx, ico, ox - 12, oy - 12, 3);
          });
        }
        // Show completed
        for (let i = 0; i < current; i++) {
          drawSprite(ctx, ICO_STAR, 60 + i * 30, 80, 2.5);
        }
      }

      if (scene.type === 'hold_steady') {
        // X-ray scan effect
        const scanY = (s.t / 3000 % 1) * H;
        ctx.fillStyle = 'rgba(100,200,255,0.08)'; ctx.fillRect(0, scanY - 5, W, 10);
        ctx.strokeStyle = 'rgba(100,200,255,0.3)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, scanY); ctx.lineTo(W, scanY); ctx.stroke();
        s.progress = Math.min(100, s.progress + dt / 30);
        ctx.font = 'bold 14px Quicksand'; ctx.fillStyle = '#A0C0D0'; ctx.textAlign = 'center';
        ctx.fillText('Scanning... hold still!', W / 2, H - 30);
      }

      if (scene.type === 'auto_progress') {
        s.progress = Math.min(100, s.progress + dt / 25);
        // Peaceful sparkles
        if (Math.random() < 0.03) {
          s.particles.push({ x: Math.random() * W, y: Math.random() * H * 0.6, life: 1, vy: -0.3 });
        }
      }

      if (scene.type === 'drag_over') {
        ctx.font = 'bold 14px Quicksand'; ctx.fillStyle = '#3D2B1F'; ctx.textAlign = 'center';
        ctx.fillText('Move mouse over the animal to wash!', W / 2, H - 30);
      }

      // ── PARTICLES ──
      state.current.particles = state.current.particles.filter(p => p.life > 0);
      state.current.particles.forEach(p => {
        p.life -= dt / 1500; p.y += (p.vy || 0);
        ctx.globalAlpha = Math.max(0, p.life);
        drawSprite(ctx, p.icon || ICO_SPARKLE, p.x - 6, p.y - 6, 2);
        ctx.globalAlpha = 1;
      });

      // ── PROGRESS BAR ──
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(60, H - 18, W - 120, 12);
      ctx.fillStyle = '#6BBF6B'; ctx.fillRect(61, H - 17, (W - 122) * (s.progress / 100), 10);
      ctx.font = '10px Quicksand'; ctx.fillStyle = '#3D2B1F'; ctx.textAlign = 'right';
      ctx.fillText(`${Math.floor(s.progress)}%`, W - 55, H - 8);

      // ── REWARD PREVIEW ──
      ctx.font = '10px Quicksand'; ctx.fillStyle = '#8A7A68'; ctx.textAlign = 'left';
      let rx = 60;
      Object.entries(scene.reward || {}).forEach(([k, v]) => {
        ctx.fillText(`${k}: +${v}`, rx, H - 3); rx += 80;
      });

      if (s.progress >= 100) {
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(0, 0, W, H);
        ctx.font = 'bold 28px Quicksand'; ctx.fillStyle = '#4A9E4A'; ctx.textAlign = 'center';
        ctx.fillText('Complete!', W / 2, H / 2 - 10);
        drawSprite(ctx, ICO_STAR, W / 2 - 40, H / 2 + 10, 4);
        drawSprite(ctx, ICO_STAR, W / 2 + 10, H / 2 + 10, 4);
        setTimeout(() => onComplete?.(), 600);
        return;
      }

      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [animal, scene, onComplete]);

  // ── CLICK ──
  const onClick = useCallback(e => {
    const r = ref.current.getBoundingClientRect();
    const mx = (e.clientX - r.left) / r.width, my = (e.clientY - r.top) / r.height;
    const s = state.current;

    if (scene.type === 'click_zones') {
      const nextIdx = s.clicked.length;
      if (nextIdx < (scene.zones || []).length) {
        const z = scene.zones[nextIdx];
        if (Math.hypot(mx - z.x, my - z.y) < z.r + 0.03) {
          s.clicked.push(nextIdx);
          s.progress = Math.min(100, ((nextIdx + 1) / scene.zones.length) * 100);
          sfxClick();
          s.particles.push({ x: z.x * W, y: z.y * H, life: 1, vy: -0.5, icon: z.icon });
        }
      }
    }
    if (scene.type === 'click_sequence') {
      const nextIdx = s.clicked.length;
      if (nextIdx < (scene.points || []).length) {
        const p = scene.points[nextIdx];
        if (Math.hypot(mx - p.x, my - p.y) < 0.05) {
          s.clicked.push(nextIdx);
          s.progress = Math.min(100, ((nextIdx + 1) / scene.points.length) * 100);
          sfxClick();
          s.particles.push({ x: p.x * W, y: p.y * H, life: 1, vy: -0.8, icon: ICO_PAW });
        }
      }
    }
    if (scene.type === 'pop_bubbles') {
      s.bubbles.forEach(b => {
        if (!b.popped && Math.hypot(mx - b.x, my - b.y) < b.size + 0.02) {
          b.popped = true; sfxClick();
          s.progress = Math.min(100, s.progress + 100 / (scene.count || 8));
          s.particles.push({ x: b.x * W, y: b.y * H, life: 1, vy: -0.5, icon: ICO_BUBBLE });
        }
      });
    }
    if (scene.type === 'timing_click') {
      const pos = 0.5 + Math.sin(s.t / 400) * 0.45;
      if (Math.abs(pos - 0.5) < 0.15) {
        s.progress = Math.min(100, s.progress + 34);
        sfxClick(); s.particles.push({ x: W / 2, y: H * 0.4, life: 1, vy: -1, icon: ICO_STAR });
      }
    }
    if (scene.type === 'balance') {
      if (mx < 0.5) s.balance = Math.max(0, s.balance - 0.08);
      else s.balance = Math.min(1, s.balance + 0.08);
    }
    if (scene.type === 'match_icons') {
      const options = [ICO_HEART, ICO_STAR, ICO_PAW, ICO_BONE, ICO_SPARKLE];
      options.forEach((ico, i) => {
        const ox = (180 + i * 130) / W, oy = (H - 100) / H;
        if (Math.hypot(mx - ox, my - oy) < 0.04) {
          if (ico === s.matchIcons[s.matchCurrent]) {
            s.matchCurrent++; sfxClick();
            s.progress = Math.min(100, (s.matchCurrent / s.matchIcons.length) * 100);
          }
        }
      });
    }
  }, [scene]);

  const onMove = useCallback(e => {
    if (scene.type === 'drag_over' && e.buttons === 1) {
      const r = ref.current.getBoundingClientRect();
      const mx = (e.clientX - r.left) / r.width, my = (e.clientY - r.top) / r.height;
      if (mx > 0.3 && mx < 0.7 && my > 0.25 && my < 0.65) {
        state.current.progress = Math.min(100, state.current.progress + 0.4);
      }
    }
  }, [scene]);

  return <canvas ref={ref} width={W} height={H} onClick={onClick} onMouseMove={onMove}
    className="scene-canvas" style={{ cursor: 'pointer' }} />;
}

// ═══ MAIN SCENE PANEL ═══
export default function SceneInteraction({ animal, sceneId, onComplete, onClose, gameCoins }) {
  const scene = SCENES[sceneId];
  if (!scene || !animal) return null;

  const canAfford = gameCoins >= scene.cost;

  return (
    <div className="scene-overlay" onClick={onClose}>
      <div className="scene-panel" onClick={e => e.stopPropagation()}>
        <button className="scene-close" onClick={onClose}>Back to Shelter</button>
        <div className="scene-info">
          <span className="scene-diff">{'*'.repeat(scene.difficulty)} Difficulty</span>
          <span className="scene-reward">
            Reward: {Object.entries(scene.reward).map(([k, v]) => `${k} +${v}`).join(', ')}
          </span>
          <span className="scene-cost">Cost: {scene.cost}c</span>
        </div>
        <SceneCanvas animal={animal} scene={scene} sceneId={sceneId} onComplete={() => onComplete(sceneId, scene)} />
      </div>
    </div>
  );
}

export { SCENES };
