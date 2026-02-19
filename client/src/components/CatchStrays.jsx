import React, { useRef, useEffect, useState, useCallback } from 'react';
import { drawSprite, spriteToURL, getFrames, recolor,
  ICO_PAW, ICO_HEART, ICO_STAR, ICO_BONE, ICO_COIN,
  D_D0, C_D0, R_D0,
} from './sprites.js';
import { sfxClick, sfxCoin, sfxAdopt } from '../utils/sound.js';

const STRAY_TYPES = [
  { species: 'dog', sprite: D_D0, coat: 'golden', breed: 'Golden Retriever', names: ['Buddy','Sunny','Goldie','Biscuit','Honey'] },
  { species: 'dog', sprite: D_D0, coat: 'shiba', breed: 'Shiba Inu', names: ['Mochi','Hiro','Yuki','Kuma','Suki'] },
  { species: 'dog', sprite: D_D0, coat: 'husky', breed: 'Husky', names: ['Bear','Storm','Blaze','Nova','Ghost'] },
  { species: 'dog', sprite: D_D0, coat: 'corgi', breed: 'Corgi', names: ['Ziggy','Rufus','Cheddar','Nugget','Pip'] },
  { species: 'dog', sprite: D_D0, coat: 'pug', breed: 'Pug', names: ['Pugsley','Doug','Frank','Bean','Muffin'] },
  { species: 'dog', sprite: D_D0, coat: 'collie', breed: 'Border Collie', names: ['Scout','Rex','Dash','Ace','Shadow'] },
  { species: 'dog', sprite: D_D0, coat: 'chocolate', breed: 'Dachshund', names: ['Frankie','Slinky','Cocoa','Wiener','Pretzel'] },
  { species: 'dog', sprite: D_D0, coat: 'pomeranian', breed: 'Pomeranian', names: ['Fluffy','Boo','Teddy','Pom','Cotton'] },
  { species: 'dog', sprite: D_D0, coat: 'rottweiler', breed: 'Rottweiler', names: ['Tank','Bruno','Zeus','Duke','Thor'] },
  { species: 'dog', sprite: D_D0, coat: 'shepherd', breed: 'German Shepherd', names: ['Rex','Kaiser','Max','Sarge','Apollo'] },
  { species: 'dog', sprite: D_D0, coat: 'spotted', breed: 'Dalmatian', names: ['Pepper','Dot','Patches','Domino','Spot'] },
  { species: 'dog', sprite: D_D0, coat: 'brindle', breed: 'Bulldog', names: ['Chunk','Tank','Bubba','Brutus','Butch'] },
  { species: 'cat', sprite: C_D0, coat: 'orange-tabby', breed: 'Orange Tabby', names: ['Marmalade','Tiger','Flame','Garfield'] },
  { species: 'cat', sprite: C_D0, coat: 'tuxedo', breed: 'Tuxedo Cat', names: ['Oreo','Domino','Tux','Felix','Sylvester'] },
  { species: 'cat', sprite: C_D0, coat: 'siamese', breed: 'Siamese', names: ['Cleo','Ming','Siam','Luna','Jade'] },
  { species: 'cat', sprite: C_D0, coat: 'persian', breed: 'Persian', names: ['Mittens','Princess','Fluffy','Duchess','Pearl'] },
  { species: 'cat', sprite: C_D0, coat: 'black-cat', breed: 'Black Cat', names: ['Shadow','Midnight','Salem','Onyx','Phantom'] },
  { species: 'cat', sprite: C_D0, coat: 'ginger', breed: 'Ginger Cat', names: ['Ginger','Pumpkin','Butterscotch','Autumn','Rusty'] },
  { species: 'cat', sprite: C_D0, coat: 'calico', breed: 'Calico', names: ['Patches','Callie','Pixel','Speckle','Mosaic'] },
  { species: 'cat', sprite: C_D0, coat: 'white-cat', breed: 'White Cat', names: ['Snowball','Angel','Cloud','Marshmallow','Ghost'] },
  { species: 'cat', sprite: C_D0, coat: 'tortie', breed: 'Tortoiseshell', names: ['Hazel','Autumn','Mocha','Brownie','Chai'] },
  { species: 'rabbit', sprite: R_D0, coat: 'snow-white', breed: 'Angora', names: ['Snowball','Cotton','Pearl','Angel','Frost'] },
  { species: 'rabbit', sprite: R_D0, coat: 'cinnamon', breed: 'Holland Lop', names: ['Cinnamon','Nutmeg','Cocoa','Maple','Caramel'] },
  { species: 'rabbit', sprite: R_D0, coat: 'dutch', breed: 'Dutch Rabbit', names: ['Oreo','Thumper','Pepper','Dot','Cookie'] },
  { species: 'cat', sprite: C_D0, coat: 'cream', breed: 'Scottish Fold', names: ['Mochi','Boba','Tofu','Nori'] },
  { species: 'dog', sprite: D_D0, coat: 'steel', breed: 'Schnauzer', names: ['Storm','Steel','Ash','Gunner'] },
  { species: 'rabbit', sprite: R_D0, coat: 'lop', breed: 'Netherland Dwarf', names: ['Maple','Acorn','Hazel','Chestnut'] },
  { species: 'cat', sprite: C_D0, coat: 'tortie', breed: 'Burmese', names: ['Mocha','Truffle','Espresso','Latte'] },
  { species: 'dog', sprite: D_D0, coat: 'cream', breed: 'Labrador', names: ['Max','Cooper','Charlie','Tucker'] },
];

function CatchCanvas({ onCatch, shelterFull }) {
  const ref = useRef(null);
  const stateRef = useRef({
    strays: [],
    net: { x: 0.5, y: 0.5, size: 0.08 },
    caught: null, // { type, x, y, timer }
    score: 0,
    spawnTimer: 0,
    particles: [],
  });
  const rafRef = useRef(null);
  const cRef = useRef(null);
  const [dims, setDims] = useState({w:900,h:500});
  useEffect(()=>{const el=cRef.current?.parentElement;if(!el)return;const ro=new ResizeObserver(()=>{const r=el.getBoundingClientRect();setDims({w:Math.min(900,Math.floor(r.width-16)),h:Math.min(500,Math.floor(r.width*0.55))});});ro.observe(el);return()=>ro.disconnect();},[]);
  const W=dims.w, H=dims.h;

  // Spawn initial strays
  useEffect(() => {
    const s = stateRef.current;
    s.strays = [];
    for (let i = 0; i < 4; i++) {
      const type = STRAY_TYPES[Math.floor(Math.random() * STRAY_TYPES.length)];
      s.strays.push({
        ...type,
        x: 0.1 + Math.random() * 0.8,
        y: 0.3 + Math.random() * 0.4,
        vx: (Math.random() - 0.5) * 0.0003,
        vy: (Math.random() - 0.5) * 0.0002,
        scared: 0,
        name: type.names[Math.floor(Math.random() * type.names.length)],
      });
    }
  }, []);

  useEffect(() => {
    const cvs = ref.current; if (!cvs) return;
    const ctx = cvs.getContext('2d'); ctx.imageSmoothingEnabled = false;
    let lastT = 0;

    function loop(ts) {
      const dt = Math.min(ts - (lastT || ts), 50); lastT = ts;
      const s = stateRef.current;

      // ── BG: outdoor park scene ──
      ctx.fillStyle = '#87CEEB'; ctx.fillRect(0, 0, W, H * 0.45); // sky
      ctx.fillStyle = '#7BC97B'; ctx.fillRect(0, H * 0.45, W, H * 0.55); // grass

      // Trees
      [0.1, 0.35, 0.65, 0.9].forEach(tx => {
        ctx.fillStyle = '#6B5030'; ctx.fillRect(tx * W - 4, H * 0.3, 8, H * 0.2);
        ctx.fillStyle = '#4A9E4A';
        ctx.beginPath(); ctx.arc(tx * W, H * 0.28, 25, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3A8E3A';
        ctx.beginPath(); ctx.arc(tx * W + 8, H * 0.32, 18, 0, Math.PI * 2); ctx.fill();
      });

      // Bushes
      for (let i = 0; i < 6; i++) {
        const bx = 0.05 + i * 0.18;
        ctx.fillStyle = '#5AAF5A';
        ctx.beginPath(); ctx.ellipse(bx * W, H * 0.46, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
      }

      // Instructions
      ctx.font = 'bold 18px Quicksand'; ctx.fillStyle = '#3D2B1F'; ctx.textAlign = 'center';
      ctx.fillText('Click on stray animals to rescue them!', W / 2, 28);

      if (shelterFull) {
        ctx.fillStyle = '#D44040'; ctx.font = 'bold 16px Quicksand';
        ctx.fillText('Shelter is full! Expand or adopt to make room.', W / 2, 52);
      }

      // Spawn new strays periodically
      s.spawnTimer -= dt;
      if (s.spawnTimer <= 0 && s.strays.length < 6) {
        const type = STRAY_TYPES[Math.floor(Math.random() * STRAY_TYPES.length)];
        const fromLeft = Math.random() > 0.5;
        s.strays.push({
          ...type, x: fromLeft ? -0.05 : 1.05, y: 0.35 + Math.random() * 0.35,
          vx: fromLeft ? 0.0002 : -0.0002, vy: (Math.random() - 0.5) * 0.0001,
          scared: 0, name: type.names[Math.floor(Math.random() * type.names.length)],
        });
        s.spawnTimer = 3000 + Math.random() * 5000;
      }

      // ── DRAW STRAYS ──
      s.strays.forEach(st => {
        // Movement
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        // Bounce off edges
        if (st.x < 0.05 || st.x > 0.95) st.vx *= -1;
        if (st.y < 0.3 || st.y > 0.8) st.vy *= -1;
        // Clamp
        st.x = Math.max(0.02, Math.min(0.98, st.x));
        st.y = Math.max(0.28, Math.min(0.82, st.y));

        // Scared behavior (run faster near cursor)
        if (st.scared > 0) {
          st.scared -= dt;
          st.vx *= 1.001; // slightly accelerate when scared
        }

        // Random direction changes
        if (Math.random() < 0.002) {
          st.vx = (Math.random() - 0.5) * 0.0004;
          st.vy = (Math.random() - 0.5) * 0.0003;
        }

        const px = st.x * W, py = st.y * H;

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.beginPath(); ctx.ellipse(px, py + 52, 16, 5, 0, 0, Math.PI * 2); ctx.fill();

        // Draw animal
        const sp = recolor(st.sprite, st.coat);
        drawSprite(ctx, sp, px - 24, py - 6, 2);

        // Name
        ctx.font = '10px Quicksand'; ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.textAlign = 'center';
        ctx.fillText(st.name, px, py + 62);

        // Scared indicator
        if (st.scared > 0) {
          ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = '#D44040';
          ctx.fillText('!', px + 20, py - 10);
        }
      });

      // ── CAUGHT ANIMATION ──
      if (s.caught) {
        s.caught.timer -= dt;
        const p = 1 - s.caught.timer / 1500;
        ctx.globalAlpha = 1 - p;
        drawSprite(ctx, ICO_HEART, s.caught.x * W - 10, s.caught.y * H - 20 - p * 40, 3);
        drawSprite(ctx, ICO_STAR, s.caught.x * W + 15, s.caught.y * H - 15 - p * 35, 2.5);
        ctx.globalAlpha = 1;
        if (s.caught.timer <= 0) s.caught = null;
      }

      // ── NET CURSOR ──
      const net = s.net;
      ctx.strokeStyle = 'rgba(107,90,70,0.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(net.x * W, net.y * H, net.size * W, 0, Math.PI * 2); ctx.stroke();
      // Net pattern
      ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(107,90,70,0.3)';
      ctx.beginPath(); ctx.moveTo(net.x * W - net.size * W, net.y * H); ctx.lineTo(net.x * W + net.size * W, net.y * H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(net.x * W, net.y * H - net.size * W); ctx.lineTo(net.x * W, net.y * H + net.size * W); ctx.stroke();
      ctx.setLineDash([]);
      // Handle
      ctx.strokeStyle = '#8B6F47'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(net.x * W + net.size * W * 0.7, net.y * H + net.size * W * 0.7);
      ctx.lineTo(net.x * W + net.size * W * 1.8, net.y * H + net.size * W * 1.8); ctx.stroke();

      // Particles
      s.particles = s.particles.filter(p => p.life > 0);
      s.particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.life -= dt / 1000;
        ctx.globalAlpha = Math.max(0, p.life);
        drawSprite(ctx, p.icon, p.x - 6, p.y - 6, 2);
        ctx.globalAlpha = 1;
      });

      // Score
      drawSprite(ctx, ICO_PAW, 10, H - 30, 2.5);
      ctx.font = 'bold 14px Quicksand'; ctx.fillStyle = '#3D2B1F'; ctx.textAlign = 'left';
      ctx.fillText(`Rescued: ${s.score}`, 35, H - 16);

      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [shelterFull]);

  const onMove = useCallback(e => {
    const r = ref.current.getBoundingClientRect();
    stateRef.current.net.x = (e.clientX - r.left) / r.width;
    stateRef.current.net.y = (e.clientY - r.top) / r.height;
    // Scare nearby strays
    stateRef.current.strays.forEach(st => {
      const d = Math.hypot(st.x - stateRef.current.net.x, st.y - stateRef.current.net.y);
      if (d < 0.12) {
        st.scared = 500;
        const dx = st.x - stateRef.current.net.x, dy = st.y - stateRef.current.net.y;
        st.vx += dx * 0.0001;
        st.vy += dy * 0.00008;
      }
    });
  }, []);

  const onClick = useCallback(e => {
    if (shelterFull) return;
    const r = ref.current.getBoundingClientRect();
    const mx = (e.clientX - r.left) / r.width, my = (e.clientY - r.top) / r.height;
    const s = stateRef.current;

    for (let i = s.strays.length - 1; i >= 0; i--) {
      const st = s.strays[i];
      if (Math.hypot(mx - st.x, my - st.y) < 0.06) {
        // Caught!
        sfxAdopt();
        s.caught = { x: st.x, y: st.y, timer: 1500 };
        s.score++;
        for (let j = 0; j < 5; j++) {
          s.particles.push({ x: st.x * W, y: st.y * H, vx: (Math.random() - 0.5) * 2, vy: -1 - Math.random(), life: 1, icon: j % 2 === 0 ? ICO_HEART : ICO_STAR });
        }
        const caught = s.strays.splice(i, 1)[0];
        onCatch?.(caught);
        return;
      }
    }
    // Miss - strays scatter!
    sfxClick();
    s.strays.forEach(st => {
      const dx = st.x - mx, dy = st.y - my;
      st.vx += dx * 0.0002;
      st.vy += dy * 0.00015;
      st.scared = 800;
    });
  }, [shelterFull, onCatch]);

  return <canvas ref={e=>{ref.current=e;cRef.current=e;}} width={W} height={H} onMouseMove={onMove} onClick={onClick}
    onTouchStart={e=>{e.preventDefault();const t=e.touches[0];onClick({clientX:t.clientX,clientY:t.clientY,target:e.target});}}
    onTouchMove={e=>{e.preventDefault();const t=e.touches[0];onMove({clientX:t.clientX,clientY:t.clientY,target:e.target});}}
    className="catch-canvas" style={{ cursor: 'none', touchAction: 'none' }} />;
}

// ═══ MAIN COMPONENT ═══
export default function CatchStrays({ onCatch, currentCount, maxCapacity }) {
  const full = currentCount >= maxCapacity;

  return (
    <div className="catch-panel">
      <div className="catch-header">
        <img src={spriteToURL(ICO_PAW, 3)} alt="" />
        <div>
          <div className="catch-title">Rescue Strays</div>
          <div className="catch-sub">Click on stray animals in the park to rescue them! ({currentCount}/{maxCapacity})</div>
        </div>
      </div>
      <CatchCanvas onCatch={onCatch} shelterFull={full} />
    </div>
  );
}
