import React, { useRef, useEffect, useState, useCallback } from 'react';
import { getFrames, recolor, drawSprite, spriteToURL,
  ICO_DROP, ICO_BOWL, ICO_HEART, ICO_STAR, ICO_PAW, ICO_HOME,
  ICO_PILL, ICO_LEAF, ICO_CAP, ICO_BONE, ICO_BUBBLE, ICO_SPARKLE,
  ICO_MUSIC, ICO_ZZZ, ICO_EXCLAM, ICO_COIN,
} from './sprites.js';
import { getAnimalTraits } from '../utils/systems.js';
import { hasItem } from './BuildPanel.jsx';
import { sfxAction, sfxPet, sfxAdopt, sfxClick } from '../utils/sound.js';

// ═══ MINI INTERACTION CANVAS ═══
// Renders a close-up view of the animal with interactive tools
function MiniGameCanvas({ animal, interactionType, onComplete, onProgress }) {
  const ref = useRef(null);
  const stateRef = useRef({ progress: 0, particles: [], mouseDown: false, mx: 0, my: 0, scrubTrail: [], foodItems: [], petHearts: [], handX: 200, handY: 150 });
  const rafRef = useRef(null);

  const [dims, setDims] = useState({w:900,h:500});
  const contRef = useRef(null);
  useEffect(()=>{const el=contRef.current;if(!el)return;const ro=new ResizeObserver(()=>{const r=el.getBoundingClientRect();setDims({w:Math.min(900,Math.floor(r.width-16)),h:Math.min(500,Math.floor(r.width*0.55))});});ro.observe(el);return()=>ro.disconnect();},[]);
  const W=dims.w, H=dims.h;

  useEffect(() => {
    const s = stateRef.current;
    s.progress = 0;
    s.particles = [];
    s.scrubTrail = [];
    s.petHearts = [];
    // Food items for feeding
    if (interactionType === 'feed') {
      s.foodItems = [
        { x: 100, y: 80, w: 40, h: 40, grabbed: false, type: 'bone' },
        { x: 350, y: 60, w: 40, h: 40, grabbed: false, type: 'bowl' },
        { x: 650, y: 80, w: 40, h: 40, grabbed: false, type: 'bone' },
      ];
    }
  }, [interactionType]);

  useEffect(() => {
    const cvs = ref.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const fr = getFrames(animal.species);
    const sprite = recolor(fr.d[0], animal.coat || 'brown');

    let lastT = 0;
    function loop(ts) {
      const dt = Math.min(ts - (lastT || ts), 50);
      lastT = ts;
      const s = stateRef.current;

      ctx.clearRect(0, 0, W, H);

      // ── BACKGROUND ──
      if (interactionType === 'clean') {
        // Bathroom tiles
        ctx.fillStyle = '#D0E0F0';
        ctx.fillRect(0, 0, W, H);
        for (let r = 0; r < 10; r++) for (let c = 0; c < 14; c++) {
          ctx.strokeStyle = 'rgba(150,180,210,0.3)';
          ctx.strokeRect(c * 30 + 1, r * 30 + 1, 28, 28);
        }
        // Water surface at bottom
        ctx.fillStyle = 'rgba(100,180,240,0.2)';
        ctx.fillRect(0, H - 80, W, 80);
        // Tub outline
        ctx.strokeStyle = '#A0B8C8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(200, H - 40, 140, 45, 0, Math.PI, 0);
        ctx.stroke();
      } else if (interactionType === 'feed') {
        // Kitchen
        ctx.fillStyle = '#FFF5E6';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#E8D4B8';
        ctx.fillRect(0, H - 60, W, 60);
        // Bowl target area
        ctx.fillStyle = 'rgba(224,80,80,0.15)';
        ctx.beginPath();
        ctx.arc(W/2, H - 60, 50, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(224,80,80,0.4)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        // Bowl
        drawSprite(ctx, ICO_BOWL, W/2-16, H - 72, 4);
        ctx.font = 'bold 10px Quicksand';
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.textAlign = 'center';
        ctx.fillText('Drop food here!', W/2, H - 20);
      } else if (interactionType === 'walk') {
        // Park
        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(0, 0, W, H * 0.5);
        ctx.fillStyle = '#6BBF6B';
        ctx.fillRect(0, H * 0.5, W, H * 0.5);
        // Path
        ctx.fillStyle = '#D4B896';
        ctx.fillRect(0, H * 0.5 - 10, W, 30);
      } else if (interactionType === 'pet') {
        // Cozy room
        ctx.fillStyle = '#FFF0DD';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#F0DFC0';
        ctx.fillRect(0, H - 50, W, 50);
        // Cushion
        ctx.fillStyle = '#E8A0A0';
        ctx.beginPath();
        ctx.ellipse(200, H - 80, 60, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#D08888';
        ctx.beginPath();
        ctx.ellipse(200, H - 80, 55, 16, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (interactionType === 'heal') {
        ctx.fillStyle = '#F0F8FF';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#E0EEF8';
        ctx.fillRect(0, H - 50, W, 50);
        // Red cross
        ctx.fillStyle = '#E05050';
        ctx.fillRect(350, 20, 8, 24);
        ctx.fillRect(342, 28, 24, 8);
      } else if (interactionType === 'train') {
        ctx.fillStyle = '#FFF8EE';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#F0E4D0';
        ctx.fillRect(0, H - 50, W, 50);
        // Cones
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = i % 2 ? '#FF8C00' : '#FF4444';
          ctx.beginPath();
          ctx.moveTo(80 + i * 100, H - 50);
          ctx.lineTo(95 + i * 100, H - 50);
          ctx.lineTo(87 + i * 100, H - 80);
          ctx.fill();
        }
      }

      // ── ANIMAL (centered, large) ──
      const ax = 380, ay = H - 220;
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.1)';
      ctx.beginPath();
      ctx.ellipse(ax + 40, ay + 70, 40, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      // Draw animal at 4x scale (24*4=96px)
      drawSprite(ctx, sprite, ax, ay, 4);

      // ── INTERACTION-SPECIFIC RENDERING ──

      if (interactionType === 'clean') {
        // Scrub trail with bubbles
        s.scrubTrail.forEach((p, i) => {
          const alpha = 1 - i / s.scrubTrail.length;
          ctx.globalAlpha = alpha * 0.7;
          drawSprite(ctx, ICO_BUBBLE, p.x - 10, p.y - 10, 2.5);
          ctx.globalAlpha = 1;
        });
        // Water drops from mouse
        if (s.mouseDown) {
          for (let i = 0; i < 3; i++) {
            ctx.fillStyle = `rgba(100,180,240,${0.3 + Math.random() * 0.3})`;
            ctx.beginPath();
            ctx.arc(s.mx + (Math.random() - 0.5) * 30, s.my + (Math.random() - 0.5) * 30, 2 + Math.random() * 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Sponge cursor
        ctx.fillStyle = '#FFE066';
        ctx.fillRect(s.mx - 12, s.my - 8, 24, 16);
        ctx.fillStyle = '#FFCC00';
        ctx.fillRect(s.mx - 10, s.my - 6, 20, 12);
        ctx.fillStyle = '#FFF';
        ctx.fillRect(s.mx - 6, s.my - 3, 4, 4);
        ctx.fillRect(s.mx + 2, s.my - 3, 4, 4);
        // Sparkles at milestones
        if (s.progress > 30) drawSprite(ctx, ICO_SPARKLE, ax - 10, ay - 10, 2.5);
        if (s.progress > 60) drawSprite(ctx, ICO_SPARKLE, ax + 50, ay - 5, 2);
        if (s.progress > 85) drawSprite(ctx, ICO_STAR, ax + 20, ay - 25, 3);

        ctx.font = 'bold 16px Quicksand';
        ctx.fillStyle = '#0277BD';
        ctx.textAlign = 'center';
        ctx.fillText('Scrub the animal with the sponge!', W / 2, 22);
      }

      if (interactionType === 'feed') {
        // Draggable food items
        s.foodItems.forEach(fi => {
          if (fi.done) return;
          const icon = fi.type === 'bone' ? ICO_BONE : ICO_BOWL;
          const fx = fi.grabbed ? s.mx - 12 : fi.x;
          const fy = fi.grabbed ? s.my - 12 : fi.y;
          drawSprite(ctx, icon, fx, fy, 3);
          if (!fi.grabbed) {
            ctx.strokeStyle = 'rgba(245,197,66,0.5)';
            ctx.lineWidth = 1;
            ctx.strokeRect(fx - 3, fy - 3, 30, 30);
          }
        });
        // Yum effects
        if (s.progress > 20) drawSprite(ctx, ICO_STAR, ax + 60, ay - 20, 2);
        if (s.progress > 50) drawSprite(ctx, ICO_MUSIC, ax + 65, ay - 5, 2);

        ctx.font = 'bold 16px Quicksand';
        ctx.fillStyle = '#D84315';
        ctx.textAlign = 'center';
        ctx.fillText('Drag food to the bowl!', W / 2, 22);
      }

      if (interactionType === 'pet') {
        // Hand cursor
        ctx.fillStyle = '#F0C8A0';
        ctx.beginPath();
        ctx.ellipse(s.mx, s.my, 14, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        // Fingers
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.ellipse(s.mx - 9 + i * 6, s.my - 12, 3, 7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#E0B890';
        ctx.beginPath();
        ctx.ellipse(s.mx - 14, s.my - 4, 3, 7, -0.5, 0, Math.PI * 2);
        ctx.fill();

        // Hearts floating up
        s.petHearts = s.petHearts.filter(h => h.life > 0);
        s.petHearts.forEach(h => {
          h.y -= 0.8;
          h.life -= dt / 1500;
          h.x += Math.sin(h.t * 0.01 + h.seed) * 0.3;
          h.t += dt;
          ctx.globalAlpha = Math.max(0, h.life);
          drawSprite(ctx, ICO_HEART, h.x - 6, h.y, 2 + h.life);
          ctx.globalAlpha = 1;
        });

        // Happy indicators
        if (s.progress > 40) drawSprite(ctx, ICO_MUSIC, ax + 60, ay - 10 + Math.sin(ts / 400) * 3, 2);
        if (s.progress > 70) drawSprite(ctx, ICO_STAR, ax - 15, ay - 5 + Math.sin(ts / 500) * 2, 2);

        ctx.font = 'bold 16px Quicksand';
        ctx.fillStyle = '#E8668A';
        ctx.textAlign = 'center';
        ctx.fillText('Pet the animal gently!', W / 2, 22);
      }

      if (interactionType === 'heal') {
        // Wound spots to click
        if(!s.healSpots) s.healSpots=[
          {x:ax+20,y:ay+25,r:22,healed:false},
          {x:ax+65,y:ay+45,r:20,healed:false},
          {x:ax+40,y:ay+70,r:18,healed:false},
        ];
        s.healSpots.forEach((spot,i)=>{
          if(!spot.healed){
            // Glowing wound
            ctx.fillStyle=`rgba(229,77,66,${0.3+Math.sin(ts/300+i)*0.15})`;
            ctx.beginPath();ctx.arc(spot.x,spot.y,spot.r,0,Math.PI*2);ctx.fill();
            ctx.strokeStyle='rgba(229,77,66,0.5)';ctx.lineWidth=2;ctx.stroke();
            // Cross icon
            ctx.fillStyle='#E05050';
            ctx.fillRect(spot.x-5,spot.y-1,10,2);
            ctx.fillRect(spot.x-1,spot.y-5,2,10);
          }else{
            // Healed sparkle
            drawSprite(ctx,ICO_SPARKLE,spot.x-8,spot.y-8,2.5);
          }
        });
        // Sparkles orbit
        const sp=s.progress/100;
        for(let i=0;i<Math.ceil(sp*4);i++){
          const ang=ts/600+i*Math.PI*2/4;const r=60+Math.sin(ts/400)*8;
          drawSprite(ctx,ICO_SPARKLE,ax+30+Math.cos(ang)*r-8,ay+30+Math.sin(ang)*r*0.5-8,2);
        }
        // Medicine bottle cursor
        ctx.fillStyle='#CE93D8';
        ctx.fillRect(s.mx-6,s.my-14,12,20);
        ctx.fillStyle='#A870B8';
        ctx.fillRect(s.mx-4,s.my-18,8,6);
        ctx.fillStyle='#FFF';
        ctx.fillRect(s.mx-2,s.my-6,4,2);

        ctx.font='bold 13px Quicksand';ctx.fillStyle='#6A1B9A';ctx.textAlign='center';
        ctx.fillText('Click the wounds to apply medicine!',W/2,26);
      }

      if (interactionType === 'train') {
        if(!s.trainTargets) s.trainTargets=[
          {x:150,y:H-110,hit:false,label:'1'},
          {x:350,y:H-120,hit:false,label:'2'},
          {x:550,y:H-105,hit:false,label:'3'},
          {x:750,y:H-115,hit:false,label:'4'},
        ];
        s.trainTargets.forEach((t,i)=>{
          if(!t.hit){
            // Cone
            ctx.fillStyle=i%2?'#FF8C00':'#FF4444';
            ctx.beginPath();ctx.moveTo(t.x-12,t.y+15);ctx.lineTo(t.x+12,t.y+15);ctx.lineTo(t.x,t.y-20);ctx.fill();
            // Number
            ctx.font='bold 14px Baloo 2';ctx.fillStyle='#FFF';ctx.textAlign='center';
            ctx.fillText(t.label,t.x,t.y+10);
            // Glow if next
            const nextIdx=s.trainTargets.findIndex(tt=>!tt.hit);
            if(i===nextIdx){
              ctx.strokeStyle=`rgba(255,213,77,${0.5+Math.sin(ts/200)*0.3})`;
              ctx.lineWidth=3;ctx.beginPath();ctx.arc(t.x,t.y,22,0,Math.PI*2);ctx.stroke();
            }
          }else{
            drawSprite(ctx,ICO_STAR,t.x-8,t.y-8,2.5);
          }
        });
        ctx.font='bold 13px Quicksand';ctx.fillStyle='#F57F17';ctx.textAlign='center';
        ctx.fillText('Click the cones in order!',W/2,26);
      }

      if (interactionType === 'walk') {
        // Auto walk with footprints
        const walkX = 80 + (s.progress / 100) * (W - 200);
        // Footprints
        for (let i = 0; i < Math.floor(s.progress / 6); i++) {
          ctx.globalAlpha = 0.3;
          drawSprite(ctx, ICO_PAW, 80 + i * 35, H * 0.5 + 5 + (i % 2) * 10, 2);
          ctx.globalAlpha = 1;
        }
        // Moving animal
        drawSprite(ctx, sprite, walkX - 40, H * 0.5 - 70, 3);
        // Auto progress
        s.progress = Math.min(100, s.progress + dt / 30);
        onProgress?.(s.progress);

        drawSprite(ctx, ICO_LEAF, walkX + 30, H * 0.5 - 70 + Math.sin(ts / 300) * 5, 2.5);

        ctx.font = 'bold 16px Quicksand';
        ctx.fillStyle = '#2E7D32';
        ctx.textAlign = 'center';
        ctx.fillText('Enjoying the walk!', W / 2, 22);
      }

      // ── PROGRESS BAR ──
      const barW = W - 80;
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(30, H - 18, barW, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(31, H - 17, barW - 2, 8);
      const colors = { clean: '#4FC3F7', feed: '#FF8A65', pet: '#E8668A', heal: '#CE93D8', train: '#FFD54F', walk: '#81C784' };
      ctx.fillStyle = colors[interactionType] || '#F5C542';
      ctx.fillRect(31, H - 17, (barW - 2) * (s.progress / 100), 8);

      // Complete check
      if (s.progress >= 100) {
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillRect(0, 0, W, H);
        ctx.font = 'bold 20px Baloo 2, sans-serif';
        ctx.fillStyle = '#2D1810';
        ctx.textAlign = 'center';
        ctx.fillText('Done!', W / 2, H / 2);
        drawSprite(ctx, ICO_STAR, W / 2 - 30, H / 2 + 10, 3);
        drawSprite(ctx, ICO_STAR, W / 2 + 10, H / 2 + 10, 3);

        setTimeout(() => onComplete?.(), 800);
        return; // stop loop
      }

      // Particles
      s.particles = s.particles.filter(p => p.life > 0);
      s.particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= dt / 1000;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
        ctx.globalAlpha = 1;
      });

      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [animal, interactionType, onComplete, onProgress]);

  // ── MOUSE HANDLERS ──
  const onDown = useCallback(e => {
    const r = ref.current.getBoundingClientRect();
    const mx = (e.clientX - r.left) * (W / r.width);
    const my = (e.clientY - r.top) * (H / r.height);
    const s = stateRef.current;
    s.mouseDown = true;
    s.mx = mx;
    s.my = my;

    if (interactionType === 'feed') {
      s.foodItems.forEach(fi => {
        if (!fi.done && !fi.grabbed && mx >= fi.x - 5 && mx <= fi.x + fi.w + 5 && my >= fi.y - 5 && my <= fi.y + fi.h + 5) {
          fi.grabbed = true;
          sfxClick();
        }
      });
    }
    if (interactionType === 'pet') {
      if (mx > 280 && mx < 560 && my > 100 && my < 420) {
        s.progress = Math.min(100, s.progress + 8);
        s.petHearts.push({ x: mx, y: my, life: 1, seed: Math.random() * 10, t: 0 });
        sfxPet();
        for (let i = 0; i < 3; i++) {
          s.particles.push({ x: mx, y: my, vx: (Math.random() - 0.5) * 2, vy: -1 - Math.random(), life: 1, color: '#E88888' });
        }
      }
    }
    if (interactionType === 'heal') {
      if (s.healSpots) {
        s.healSpots.forEach(spot => {
          if (!spot.healed && Math.hypot(mx - spot.x, my - spot.y) < spot.r + 8) {
            spot.healed = true;
            s.progress = Math.min(100, s.progress + 34);
            sfxClick();
            for (let i = 0; i < 5; i++) {
              s.particles.push({ x: spot.x, y: spot.y, vx: (Math.random() - 0.5) * 3, vy: -1.5 - Math.random(), life: 1, color: '#CE93D8' });
            }
          }
        });
      }
    }
    if (interactionType === 'train') {
      if (s.trainTargets) {
        const nextIdx = s.trainTargets.findIndex(t => !t.hit);
        if (nextIdx >= 0) {
          const t = s.trainTargets[nextIdx];
          if (Math.hypot(mx - t.x, my - t.y) < 30) {
            t.hit = true;
            s.progress = Math.min(100, s.progress + 25);
            sfxClick();
            for (let i = 0; i < 4; i++) {
              s.particles.push({ x: t.x, y: t.y, vx: (Math.random() - 0.5) * 3, vy: -2 - Math.random(), life: 1, color: '#FFD54F' });
            }
          }
        }
      }
    }
  }, [interactionType]);

  const onMove = useCallback(e => {
    const r = ref.current.getBoundingClientRect();
    const mx = (e.clientX - r.left) * (W / r.width);
    const my = (e.clientY - r.top) * (H / r.height);
    const s = stateRef.current;
    s.mx = mx;
    s.my = my;

    if (interactionType === 'clean' && s.mouseDown) {
      if (mx > 250 && mx < 600 && my > 80 && my < 440) {
        s.scrubTrail.push({ x: mx, y: my });
        if (s.scrubTrail.length > 15) s.scrubTrail.shift();
        s.progress = Math.min(100, s.progress + 0.6);
        if (Math.random() < 0.2) {
          s.particles.push({ x: mx, y: my, vx: (Math.random() - 0.5) * 2, vy: -1.5 - Math.random(), life: 1, color: '#88C8E8' });
        }
      }
    }

    if (interactionType === 'feed') {
      s.foodItems.forEach(fi => {
        if (fi.grabbed) {
          fi.x = mx - 12;
          fi.y = my - 12;
        }
      });
    }
  }, [interactionType]);

  const onUp = useCallback(e => {
    const s = stateRef.current;
    s.mouseDown = false;

    if (interactionType === 'feed') {
      s.foodItems.forEach(fi => {
        if (fi.grabbed) {
          fi.grabbed = false;
          // Check if dropped near bowl (center bottom)
          if (fi.x > W/2-80 && fi.x < W/2+80 && fi.y > H - 120) {
            fi.done = true;
            s.progress = Math.min(100, s.progress + 34);
            sfxAction('feed');
            for (let i = 0; i < 5; i++) {
              s.particles.push({ x: 200, y: H - 50, vx: (Math.random() - 0.5) * 3, vy: -2 - Math.random(), life: 1, color: '#D4943C' });
            }
          }
        }
      });
    }

    if (interactionType === 'clean') {
      s.scrubTrail = [];
    }
  }, [interactionType]);

  return (
    <canvas
      ref={ref}
      width={W}
      height={H}
      onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp}
      onTouchStart={e=>{e.preventDefault();onDown(e);}} onTouchMove={e=>{e.preventDefault();onMove(e);}} onTouchEnd={e=>{e.preventDefault();onUp(e);}}
      className="mini-canvas"
      style={{touchAction:"none", cursor: interactionType === 'clean' ? 'none' : interactionType === 'pet' ? 'none' : interactionType === 'feed' ? 'grab' : 'default' }}
    />
  );
}

// ═══ MAIN INTERACTION PANEL ═══
export default function InteractionPanel({ animal, state, onAction, onAdopt, onClose, busy, onOpenScene }) {
  const [activeGame, setActiveGame] = useState(null); // 'clean','feed','pet','walk','heal','train'
  const [gameProgress, setGameProgress] = useState(0);

  if (!animal) return null;

  const traits = getAnimalTraits(animal.id);
  const cc = hasItem('groom_tub') ? 6 : 12;
  const wc = hasItem('garden_bed') ? 0 : 8;
  const fc = hasItem('kit_bowl') ? 5 : 10;
  const urg = animal.health < 25 || animal.hygiene < 15 || animal.hunger < 15;

  const portrait = (() => {
    const fr = getFrames(animal.species);
    return spriteToURL(recolor(fr.d[0], animal.coat || 'brown'), 4);
  })();

  const startGame = (type) => {
    if (busy) return;
    sfxClick();
    setActiveGame(type);
    setGameProgress(0);
  };

  const completeGame = () => {
    if (activeGame && activeGame !== 'pet') {
      onAction?.(animal.id, activeGame, true); // true = free (manual interaction)
    }
    sfxAction(activeGame);
    setActiveGame(null);
  };

  // Status items with visual bars
  const stats = [
    { key: 'hygiene', label: 'Hygiene', val: animal.hygiene, icon: ICO_DROP, color: '#4FC3F7', action: 'clean', cost: cc, actionLabel: 'Give Bath', actionLabelFree: 'Hand Wash (Free)', locked: false },
    { key: 'happiness', label: 'Happiness', val: animal.happiness, icon: ICO_HEART, color: '#FFD54F', action: 'pet', cost: 0, actionLabel: 'Pet & Play', locked: false },
    { key: 'health', label: 'Health', val: animal.health, icon: ICO_SPARKLE, color: '#81C784', action: 'heal', cost: 25, actionLabel: 'Heal', actionLabelFree: 'First Aid (Free)', locked: false },
    { key: 'hunger', label: 'Hunger', val: animal.hunger, icon: ICO_BOWL, color: '#FF8A65', action: 'feed', cost: fc, actionLabel: 'Feed', actionLabelFree: 'Hand Feed (Free)', locked: false },
    { key: 'adoptability', label: 'Adoptability', val: animal.adoptability, icon: ICO_HOME, color: '#CE93D8', action: 'train', cost: 15, actionLabel: 'Train', actionLabelFree: 'Practice (Free)', locked: false },
  ];

  return (
    <div className="ip-overlay" onClick={onClose}>
      <div className="ip" onClick={e => e.stopPropagation()}>
        <button className="ip-close" onClick={onClose}>x</button>

        {/* ── MINI-GAME ACTIVE ── */}
        {activeGame && (
          <div className="ip-game">
            <div className="ip-game-head">
              <span className="ip-game-title">
                {activeGame === 'clean' && 'Bath Time!'}
                {activeGame === 'feed' && 'Feeding Time!'}
                {activeGame === 'pet' && 'Cuddle Time!'}
                {activeGame === 'heal' && 'Treatment'}
                {activeGame === 'train' && 'Training'}
                {activeGame === 'walk' && 'Walk Time!'}
              </span>
              <button className="ip-game-cancel" onClick={() => setActiveGame(null)}>Cancel</button>
            </div>
            <MiniGameCanvas
              animal={animal}
              interactionType={activeGame}
              onComplete={completeGame}
              onProgress={setGameProgress}
            />
          </div>
        )}

        {/* ── NORMAL VIEW ── */}
        {!activeGame && (
          <>
            {/* Portrait + Info header */}
            <div className="ip-header">
              <div className={`ip-portrait${urg ? ' urg' : ''}`}>
                <img src={portrait} alt={animal.name} className="ip-img" />
              </div>
              <div className="ip-info">
                <h2 className="ip-name">{animal.name}</h2>
                <div className="ip-breed">{animal.breed}</div>
                <div className="ip-tags">
                  <span className={`ip-tag ${animal.species}`}>{animal.species}</span>
                  <span className="ip-tag age">{animal.age}</span>
                  <span className="ip-tag pers">{animal.personality}</span>
                  <span className={`ip-tag ${animal.rarity}`}>{animal.rarity}</span>
                </div>
                {animal.days_in_shelter > 0 && <div className="ip-days">Day {animal.days_in_shelter} in shelter</div>}
              </div>
            </div>

            {/* Traits */}
            <div className="ip-traits">
              {traits.map((t, i) => (
                <div key={i} className="ip-trait">
                  <img src={spriteToURL(ICO_STAR, 2)} className="ip-trait-i" alt="" />
                  <span className="ip-trait-n">{t.name}</span>
                  <span className="ip-trait-d">{t.desc}</span>
                </div>
              ))}
            </div>

            {/* ── INTERACTIVE STATUS BARS ── */}
            <div className="ip-stats">
              {stats.map(s => (
                <div key={s.key} className={`ip-srow${s.val < 25 ? ' low' : ''}`}>
                  <div className="ip-sbar-wrap">
                    <img src={spriteToURL(s.icon, 2.5)} className="ip-sico" alt="" />
                    <span className="ip-slabel">{s.label}</span>
                    <div className="ip-sbar">
                      <div className="ip-sfill" style={{ width: `${s.val}%`, background: s.val < 25 ? '#E54D42' : s.color }} />
                    </div>
                    <span className={`ip-sval${s.val < 25 ? ' crit' : ''}`}>{s.val}%</span>
                  </div>
                  {/* ACTION BUTTON for this stat */}
                  <button
                    className={`ip-action-btn${s.val < 30 ? ' urgent' : ''}`}
                    style={{ '--ac': s.color }}
                    disabled={busy || s.locked || (s.key !== 'adoptability' && s.val >= 95)}
                    onClick={() => {
                      if (s.action === 'walk') {
                        onAction?.(animal.id, 'walk');
                        sfxAction('walk');
                      } else {
                        startGame(s.action);
                      }
                    }}
                  >
                    {s.locked ? 'Locked' : (s.actionLabelFree || s.actionLabel)}
                    {s.actionLabelFree && <span className="ip-cost">60% boost</span>}
                    {!s.actionLabelFree && s.cost > 0 && !s.locked && <span className="ip-cost">{s.cost}c</span>}
                    {!s.actionLabelFree && s.cost === 0 && !s.locked && <span className="ip-cost">Free</span>}
                  </button>
                </div>
              ))}
            </div>

            {/* SPECIAL ACTIVITIES — scene interactions for purchased items */}
            {onOpenScene && (
              <div className="ip-scenes">
                <div className="ip-scenes-title">Special Activities</div>
                <div className="ip-scenes-grid">
                  {[
                    ['exam_table','clinic_table','Examination',ICO_PILL,25],
                    ['xray','clinic_xray','X-Ray Scan',ICO_SPARKLE,40],
                    ['recovery_beds','clinic_recovery','Recovery',ICO_HEART,15],
                    ['spa_pool','groom_spa','Luxury Spa',ICO_BUBBLE,30],
                    ['shower','groom_shower','Warm Shower',ICO_DROP,15],
                    ['tunnel','play_tunnel','Play Tunnel',ICO_PAW,10],
                    ['cat_tower','play_tower','Cat Tower',ICO_STAR,15],
                    ['swing','play_swing','Swing',ICO_MUSIC,8],
                    ['hoop','train_hoop','Hoop Jump',ICO_CAP,25],
                    ['ramp','train_ramp','Ramp Balance',ICO_STAR,18],
                    ['stage','train_stage','Show Stage',ICO_SPARKLE,35],
                    ['fountain','kit_fountain','Fountain',ICO_DROP,5],
                    ['chef_station','kit_chef','Chef Meal',ICO_BOWL,30],
                    ['koi_pond','garden_pond','Koi Pond',ICO_DROP,8],
                    ['gazebo','garden_gazebo','Meet & Greet',ICO_HOME,12],
                  ].filter(([_,itemId])=>hasItem(itemId)).map(([sceneId,_,label,icon,cost])=>(
                    <button key={sceneId} className="ip-scene-btn" onClick={()=>onOpenScene(sceneId)}>
                      <img src={spriteToURL(icon,2.5)} alt="" />
                      <span>{label}</span>
                      <span className="ip-cost">{cost}c</span>
                    </button>
                  ))}
                </div>
                {[['exam_table','clinic_table'],['spa_pool','groom_spa'],['tunnel','play_tunnel']].every(([_,id])=>!hasItem(id)) && (
                  <div className="ip-scenes-empty">Build items in the Build tab to unlock activities!</div>
                )}
              </div>
            )}

            {/* Bottom action buttons */}
            <div className="ip-bottom-btns">
              <button className="ip-walk-btn" disabled={busy || animal.happiness >= 95} onClick={() => startGame('walk')}>
                <img src={spriteToURL(ICO_LEAF, 3)} alt="" className="ip-walk-i" />
                Go for a Walk!
                <span className="ip-cost">{wc === 0 ? 'Free' : `${wc}c`}</span>
              </button>

              <button className="ip-adopt-btn" disabled={busy || animal.adoptability < 25} onClick={() => { sfxAdopt(); onAdopt?.(animal); }}>
                <img src={spriteToURL(ICO_HOME, 3)} alt="" className="ip-adopt-i" />
                Find Forever Home
                {animal.adoptability < 25 && <span className="ip-cost">Need 25%+</span>}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
