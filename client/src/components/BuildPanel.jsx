import React, { useState, useRef, useEffect } from 'react';
import {
  spriteToURL, drawSprite,
  ICO_COIN, ICO_STAR, ICO_DROP, ICO_LEAF, ICO_PILL, ICO_HEART,
  ICO_SPARKLE, ICO_CAP, ICO_BOWL, ICO_BONE, ICO_BUBBLE,
  ICO_HAMMER, ICO_PAW, ICO_MUSIC, ICO_HOME, ICO_QUESTION,
  FURN_BED, FURN_BOWL_F, FURN_BOWL_W, FURN_BALL, FURN_CONE,
} from './sprites.js';
import { sfxCoin, sfxClick } from '../utils/sound.js';

// ═══ PREVIEW RENDERER — draws a mini pixel scene for each item ═══
function ItemPreview({ item, owned, size = 120 }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);

    // Background based on category
    const bgs = {
      tub: '#D0E0F0', shower: '#D0E0F0', dryer: '#D0E0F0', shampoo_rack: '#D0E0F0', spa_pool: '#C0D8E8',
      bowls: '#FFF5E6', fridge: '#FFF5E6', treat_machine: '#FFF5E6', fountain: '#FFF5E6', chef_station: '#FFF5E6',
      firstaid: '#F0F8FF', exam_table: '#F0F8FF', xray: '#E8F0F8', surgery: '#E8F0F8', recovery_beds: '#F0F8FF',
      ball_pit: '#E8F5E9', swing: '#E8F5E9', tunnel: '#E8F5E9', cat_tower: '#E8F5E9', agility: '#E8F5E9',
      cones: '#FFF8EE', ramp: '#FFF8EE', hoop: '#FFF8EE', reward_station: '#FFF8EE', stage: '#FFF8EE',
      flower_bed: '#E8F5E9', shade_tree: '#E8F5E9', butterfly_area: '#E8F5E9', koi_pond: '#D8EEF8', gazebo: '#FFF5E6',
    };
    ctx.fillStyle = bgs[item.worldItem] || '#2A1D38';
    ctx.fillRect(0, 0, size, size);

    // Floor
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, size * 0.7, size, size * 0.3);

    const cx = size / 2, cy = size * 0.5;
    const s = size / 80; // scale factor

    // Draw item-specific pixel art preview
    switch (item.worldItem) {
      case 'tub':
        ctx.fillStyle = '#E0E8F0';
        ctx.beginPath(); ctx.ellipse(cx, cy + 10 * s, 30 * s, 14 * s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#B0C0D0'; ctx.lineWidth = 2 * s; ctx.stroke();
        ctx.fillStyle = 'rgba(100,180,240,0.3)';
        ctx.beginPath(); ctx.ellipse(cx, cy + 10 * s, 24 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
        drawSprite(ctx, ICO_BUBBLE, cx - 12 * s, cy - 16 * s, 3 * s);
        drawSprite(ctx, ICO_BUBBLE, cx + 6 * s, cy - 10 * s, 2.5 * s);
        break;
      case 'shower':
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(cx - 4 * s, cy - 25 * s, 8 * s, 40 * s);
        ctx.fillStyle = '#D8D8D8';
        ctx.fillRect(cx - 10 * s, cy - 28 * s, 20 * s, 8 * s);
        // Water drops
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = 'rgba(100,180,240,0.5)';
          ctx.fillRect(cx - 8 * s + i * 4 * s, cy + 8 * s + i * 3 * s, 3 * s, 5 * s);
        }
        break;
      case 'dryer':
        ctx.fillStyle = '#E0D0C0';
        ctx.fillRect(cx - 10 * s, cy - 5 * s, 20 * s, 25 * s);
        ctx.fillStyle = '#C0B0A0';
        ctx.fillRect(cx - 8 * s, cy - 2 * s, 16 * s, 6 * s);
        drawSprite(ctx, ICO_SPARKLE, cx - 6 * s, cy - 18 * s, 3 * s);
        drawSprite(ctx, ICO_SPARKLE, cx + 4 * s, cy - 14 * s, 2 * s);
        break;
      case 'shampoo_rack':
        // Three bottles
        const colors = ['#FF8ED4', '#5BA4E5', '#5CB85C'];
        colors.forEach((c, i) => {
          ctx.fillStyle = c;
          ctx.fillRect(cx - 18 * s + i * 14 * s, cy - 5 * s, 10 * s, 20 * s);
          ctx.fillStyle = c === '#FF8ED4' ? '#E070B8' : c === '#5BA4E5' ? '#4080D0' : '#44A044';
          ctx.fillRect(cx - 16 * s + i * 14 * s, cy - 10 * s, 6 * s, 8 * s);
        });
        break;
      case 'spa_pool':
        ctx.fillStyle = '#80B8E0';
        ctx.beginPath(); ctx.ellipse(cx, cy + 5 * s, 32 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#A0D0F0';
        ctx.beginPath(); ctx.ellipse(cx, cy + 5 * s, 26 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill();
        // Bubbles
        for (let i = 0; i < 6; i++) {
          drawSprite(ctx, ICO_BUBBLE, cx - 20 * s + i * 8 * s, cy - 8 * s + Math.sin(i) * 5 * s, 2 * s);
        }
        drawSprite(ctx, ICO_HEART, cx - 4 * s, cy - 22 * s, 2.5 * s);
        break;
      case 'bowls':
        drawSprite(ctx, FURN_BOWL_F, cx - 20 * s, cy - 2 * s, 3.5 * s);
        drawSprite(ctx, FURN_BOWL_W, cx + 4 * s, cy - 2 * s, 3.5 * s);
        break;
      case 'fridge':
        ctx.fillStyle = '#E8E8F0';
        ctx.fillRect(cx - 12 * s, cy - 20 * s, 24 * s, 40 * s);
        ctx.strokeStyle = '#C0C0C8'; ctx.lineWidth = s; ctx.strokeRect(cx - 12 * s, cy - 20 * s, 24 * s, 40 * s);
        ctx.fillStyle = '#B0B0B8';
        ctx.fillRect(cx - 10 * s, cy - 2 * s, 20 * s, 2 * s);
        ctx.fillStyle = '#D0D0D8';
        ctx.fillRect(cx + 8 * s, cy - 14 * s, 3 * s, 10 * s);
        break;
      case 'treat_machine':
        ctx.fillStyle = '#D4A060';
        ctx.fillRect(cx - 10 * s, cy - 15 * s, 20 * s, 30 * s);
        ctx.fillStyle = '#B88840';
        ctx.fillRect(cx - 8 * s, cy - 12 * s, 16 * s, 8 * s);
        ctx.fillStyle = '#F0DFC0';
        ctx.fillRect(cx - 8 * s, cy - 12 * s, 16 * s, 8 * s);
        drawSprite(ctx, ICO_BONE, cx - 6 * s, cy - 10 * s, 2 * s);
        drawSprite(ctx, ICO_STAR, cx - 4 * s, cy - 22 * s, 2.5 * s);
        break;
      case 'fountain':
        ctx.fillStyle = '#5BA4E5';
        ctx.beginPath(); ctx.ellipse(cx, cy + 8 * s, 18 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(cx - 3 * s, cy - 20 * s, 6 * s, 28 * s);
        ctx.fillStyle = '#80C0E0';
        // Water arcs
        ctx.beginPath(); ctx.arc(cx, cy - 18 * s, 8 * s, Math.PI, 0); ctx.stroke();
        drawSprite(ctx, ICO_DROP, cx - 4 * s, cy - 6 * s, 2 * s);
        break;
      case 'chef_station':
        ctx.fillStyle = '#8B6F47';
        ctx.fillRect(cx - 25 * s, cy - 8 * s, 50 * s, 4 * s);
        drawSprite(ctx, ICO_BOWL, cx - 18 * s, cy - 18 * s, 2.5 * s);
        drawSprite(ctx, ICO_BONE, cx - 4 * s, cy - 18 * s, 2.5 * s);
        drawSprite(ctx, ICO_BOWL, cx + 10 * s, cy - 18 * s, 2.5 * s);
        drawSprite(ctx, ICO_STAR, cx - 4 * s, cy - 28 * s, 3 * s);
        break;
      case 'firstaid':
        ctx.fillStyle = '#FFF';
        ctx.fillRect(cx - 14 * s, cy - 14 * s, 28 * s, 28 * s);
        ctx.fillStyle = '#E05050';
        ctx.fillRect(cx - 3 * s, cy - 12 * s, 6 * s, 24 * s);
        ctx.fillRect(cx - 12 * s, cy - 3 * s, 24 * s, 6 * s);
        break;
      case 'exam_table':
        ctx.fillStyle = '#D0D8E0';
        ctx.fillRect(cx - 22 * s, cy - 2 * s, 44 * s, 6 * s);
        ctx.fillStyle = '#B0B8C0';
        ctx.fillRect(cx - 18 * s, cy + 4 * s, 4 * s, 16 * s);
        ctx.fillRect(cx + 14 * s, cy + 4 * s, 4 * s, 16 * s);
        break;
      case 'xray':
        ctx.fillStyle = '#404050';
        ctx.fillRect(cx - 16 * s, cy - 18 * s, 32 * s, 36 * s);
        ctx.fillStyle = '#6080A0';
        ctx.fillRect(cx - 12 * s, cy - 14 * s, 24 * s, 24 * s);
        drawSprite(ctx, ICO_SPARKLE, cx - 6 * s, cy - 6 * s, 3 * s);
        break;
      case 'surgery':
        ctx.fillStyle = '#B0B8C0';
        ctx.fillRect(cx - 3 * s, cy - 25 * s, 6 * s, 20 * s);
        ctx.fillStyle = '#D0D8E0';
        ctx.beginPath(); ctx.arc(cx, cy - 25 * s, 10 * s, 0, Math.PI * 2); ctx.fill();
        drawSprite(ctx, ICO_PILL, cx - 16 * s, cy + 4 * s, 3 * s);
        drawSprite(ctx, ICO_SPARKLE, cx + 6 * s, cy + 4 * s, 3 * s);
        break;
      case 'recovery_beds':
        drawSprite(ctx, FURN_BED, cx - 24 * s, cy - 2 * s, 3 * s);
        drawSprite(ctx, FURN_BED, cx + 4 * s, cy - 2 * s, 3 * s);
        drawSprite(ctx, ICO_HEART, cx - 4 * s, cy - 18 * s, 3 * s);
        break;
      case 'ball_pit':
        const ballColors = ['#E05050','#5BA4E5','#5CB85C','#FFD93D','#FF8ED4','#9B72CF'];
        for (let i = 0; i < 12; i++) {
          ctx.fillStyle = ballColors[i % 6];
          ctx.beginPath(); ctx.arc(cx - 20 * s + (i % 4) * 14 * s, cy - 4 * s + Math.floor(i / 4) * 10 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
        }
        break;
      case 'swing':
        ctx.strokeStyle = '#8B6F47'; ctx.lineWidth = 3 * s;
        ctx.beginPath(); ctx.moveTo(cx - 20 * s, cy - 25 * s); ctx.lineTo(cx - 20 * s, cy + 10 * s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + 20 * s, cy - 25 * s); ctx.lineTo(cx + 20 * s, cy + 10 * s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - 24 * s, cy - 25 * s); ctx.lineTo(cx + 24 * s, cy - 25 * s); ctx.stroke();
        ctx.strokeStyle = '#6B5030'; ctx.lineWidth = 1.5 * s;
        ctx.beginPath(); ctx.moveTo(cx, cy - 25 * s); ctx.lineTo(cx + 6 * s, cy + 5 * s); ctx.stroke();
        ctx.fillStyle = '#A07848'; ctx.fillRect(cx, cy + 5 * s, 14 * s, 4 * s);
        break;
      case 'tunnel':
        ctx.fillStyle = '#E85050';
        ctx.beginPath(); ctx.ellipse(cx, cy + 5 * s, 28 * s, 18 * s, 0, 0, Math.PI, true); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath(); ctx.ellipse(cx, cy + 5 * s, 20 * s, 12 * s, 0, 0, Math.PI, true); ctx.fill();
        break;
      case 'cat_tower':
        ctx.fillStyle = '#C09060';
        ctx.fillRect(cx - 4 * s, cy - 25 * s, 8 * s, 45 * s);
        ctx.fillRect(cx - 16 * s, cy - 28 * s, 32 * s, 6 * s);
        ctx.fillRect(cx - 20 * s, cy - 10 * s, 40 * s, 6 * s);
        ctx.fillRect(cx - 24 * s, cy + 10 * s, 48 * s, 6 * s);
        drawSprite(ctx, ICO_PAW, cx - 6 * s, cy - 36 * s, 2 * s);
        break;
      case 'agility':
        for (let i = 0; i < 3; i++) {
          ctx.strokeStyle = '#FFD93D'; ctx.lineWidth = 3 * s;
          ctx.beginPath(); ctx.arc(cx - 22 * s + i * 22 * s, cy, 10 * s, 0, Math.PI * 2); ctx.stroke();
        }
        break;
      case 'cones':
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = i % 2 ? '#FF8C00' : '#FF4444';
          ctx.beginPath();
          ctx.moveTo(cx - 20 * s + i * 20 * s - 8 * s, cy + 10 * s);
          ctx.lineTo(cx - 20 * s + i * 20 * s + 8 * s, cy + 10 * s);
          ctx.lineTo(cx - 20 * s + i * 20 * s, cy - 15 * s);
          ctx.fill();
        }
        break;
      case 'ramp':
        ctx.fillStyle = '#8B6F47';
        ctx.beginPath();
        ctx.moveTo(cx - 20 * s, cy + 15 * s);
        ctx.lineTo(cx + 20 * s, cy - 15 * s);
        ctx.lineTo(cx + 20 * s, cy + 15 * s);
        ctx.fill();
        ctx.fillStyle = '#A08858'; ctx.fillRect(cx - 20 * s, cy + 13 * s, 40 * s, 3 * s);
        break;
      case 'hoop':
        ctx.strokeStyle = '#FFD93D'; ctx.lineWidth = 4 * s;
        ctx.beginPath(); ctx.arc(cx, cy, 18 * s, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#8B6F47';
        ctx.fillRect(cx - 3 * s, cy + 15 * s, 6 * s, 12 * s);
        break;
      case 'reward_station':
        ctx.fillStyle = '#D4A060';
        ctx.fillRect(cx - 12 * s, cy - 10 * s, 24 * s, 25 * s);
        drawSprite(ctx, ICO_BONE, cx - 8 * s, cy - 4 * s, 2.5 * s);
        drawSprite(ctx, ICO_STAR, cx + 2 * s, cy - 4 * s, 2.5 * s);
        drawSprite(ctx, ICO_STAR, cx - 4 * s, cy - 20 * s, 3 * s);
        break;
      case 'stage':
        ctx.fillStyle = '#C09060';
        ctx.fillRect(cx - 28 * s, cy + 2 * s, 56 * s, 8 * s);
        ctx.fillStyle = '#A07840';
        ctx.fillRect(cx - 28 * s, cy + 10 * s, 56 * s, 4 * s);
        drawSprite(ctx, ICO_SPARKLE, cx - 12 * s, cy - 12 * s, 3 * s);
        drawSprite(ctx, ICO_SPARKLE, cx + 6 * s, cy - 10 * s, 2.5 * s);
        drawSprite(ctx, ICO_STAR, cx - 4 * s, cy - 24 * s, 3.5 * s);
        break;
      case 'flower_bed':
        const fColors = ['#FF6B6B','#FFD93D','#FF8ED4','#5BA4E5','#9B72CF'];
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = '#4A8B3A';
          ctx.fillRect(cx - 24 * s + i * 12 * s, cy + 2 * s, 2 * s, 14 * s);
          ctx.fillStyle = fColors[i];
          ctx.beginPath(); ctx.arc(cx - 23 * s + i * 12 * s, cy - 2 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFE066';
          ctx.beginPath(); ctx.arc(cx - 23 * s + i * 12 * s, cy - 2 * s, 2 * s, 0, Math.PI * 2); ctx.fill();
        }
        break;
      case 'shade_tree':
        ctx.fillStyle = '#8B6F47';
        ctx.fillRect(cx - 4 * s, cy - 5 * s, 8 * s, 25 * s);
        ctx.fillStyle = '#4A8B3A';
        ctx.beginPath(); ctx.arc(cx, cy - 14 * s, 20 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3A7A2A';
        ctx.beginPath(); ctx.arc(cx + 8 * s, cy - 8 * s, 14 * s, 0, Math.PI * 2); ctx.fill();
        break;
      case 'butterfly_area':
        // Two butterflies
        for (let b = 0; b < 2; b++) {
          const bx = cx - 15 * s + b * 30 * s, by = cy - 5 * s + b * 8 * s;
          ctx.fillStyle = b === 0 ? '#FF8ED4' : '#5BA4E5';
          ctx.beginPath(); ctx.ellipse(bx - 5 * s, by, 5 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(bx + 5 * s, by, 5 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#333';
          ctx.fillRect(bx - s, by - 3 * s, 2 * s, 6 * s);
        }
        drawSprite(ctx, ICO_LEAF, cx - 20 * s, cy + 10 * s, 2.5 * s);
        drawSprite(ctx, ICO_LEAF, cx + 10 * s, cy + 12 * s, 2 * s);
        break;
      case 'koi_pond':
        ctx.fillStyle = '#4888C0';
        ctx.beginPath(); ctx.ellipse(cx, cy + 2 * s, 28 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#60A8D0';
        ctx.beginPath(); ctx.ellipse(cx, cy + 2 * s, 22 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill();
        // Fish
        ctx.fillStyle = '#FF8A65';
        ctx.beginPath(); ctx.ellipse(cx - 6 * s, cy, 5 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFD93D';
        ctx.beginPath(); ctx.ellipse(cx + 8 * s, cy + 4 * s, 4 * s, 2.5 * s, 0, 0, Math.PI * 2); ctx.fill();
        break;
      case 'gazebo':
        ctx.fillStyle = '#C84A3A';
        ctx.beginPath(); ctx.moveTo(cx - 26 * s, cy - 5 * s); ctx.lineTo(cx, cy - 25 * s); ctx.lineTo(cx + 26 * s, cy - 5 * s); ctx.fill();
        ctx.fillStyle = '#8B6F47';
        ctx.fillRect(cx - 22 * s, cy - 5 * s, 4 * s, 22 * s);
        ctx.fillRect(cx + 18 * s, cy - 5 * s, 4 * s, 22 * s);
        ctx.fillStyle = '#D4C0A0';
        ctx.fillRect(cx - 22 * s, cy + 14 * s, 44 * s, 4 * s);
        break;
      default:
        drawSprite(ctx, ICO_QUESTION, cx - 8 * s, cy - 8 * s, 4 * s);
    }

    // Owned checkmark overlay
    if (owned) {
      ctx.fillStyle = 'rgba(92,184,92,0.15)';
      ctx.fillRect(0, 0, size, size);
      drawSprite(ctx, ICO_STAR, size - 20, 4, 2);
    }
  }, [item, owned, size]);

  return <canvas ref={ref} width={size} height={size} className="ip-cvs" />;
}

// ═══ UPGRADE TREES ═══
const TREES = {
  grooming: {
    name: 'Grooming Station', serverField: 'has_grooming_station', serverId: 'grooming', icon: ICO_DROP,
    items: [
      { id: 'groom_tub', name: 'Bathtub', desc: 'Wash & clean animals', cost: 80, icon: ICO_BUBBLE, worldItem: 'tub', unlocks: true },
      { id: 'groom_shower', name: 'Shower Head', desc: 'Hot water for comfort', cost: 60, icon: ICO_DROP, worldItem: 'shower' },
      { id: 'groom_dryer', name: 'Blow Dryer', desc: 'Quick dry after bath', cost: 50, icon: ICO_SPARKLE, worldItem: 'dryer' },
      { id: 'groom_shampoo', name: 'Shampoo Rack', desc: 'Premium coat care', cost: 40, icon: ICO_STAR, worldItem: 'shampoo_rack' },
      { id: 'groom_spa', name: 'Spa Pool', desc: 'Luxury massage jets', cost: 120, icon: ICO_HEART, worldItem: 'spa_pool' },
    ]
  },
  kitchen: {
    name: 'Kitchen', serverField: 'has_kitchen', serverId: 'kitchen', icon: ICO_BOWL,
    items: [
      { id: 'kit_bowl', name: 'Food Bowls', desc: 'Basic feeding station', cost: 80, icon: ICO_BOWL, worldItem: 'bowls', unlocks: true },
      { id: 'kit_fridge', name: 'Fridge', desc: 'Keep food fresh', cost: 60, icon: ICO_HOME, worldItem: 'fridge' },
      { id: 'kit_treat', name: 'Treat Machine', desc: 'Auto treat rewards', cost: 50, icon: ICO_BONE, worldItem: 'treat_machine' },
      { id: 'kit_fountain', name: 'Water Fountain', desc: 'Running fresh water', cost: 60, icon: ICO_DROP, worldItem: 'fountain' },
      { id: 'kit_chef', name: "Chef's Station", desc: 'Custom premium meals', cost: 120, icon: ICO_STAR, worldItem: 'chef_station' },
    ]
  },
  clinic: {
    name: 'Vet Clinic', serverField: 'has_clinic', serverId: 'clinic', icon: ICO_PILL,
    items: [
      { id: 'clinic_kit', name: 'First Aid', desc: 'Basic medical kit', cost: 100, icon: ICO_PILL, worldItem: 'firstaid', unlocks: true },
      { id: 'clinic_table', name: 'Exam Table', desc: 'Proper checkups', cost: 80, icon: ICO_HOME, worldItem: 'exam_table' },
      { id: 'clinic_xray', name: 'X-Ray Machine', desc: 'Diagnose hidden issues', cost: 140, icon: ICO_SPARKLE, worldItem: 'xray' },
      { id: 'clinic_surgery', name: 'Surgery Lamp', desc: 'Handle operations', cost: 180, icon: ICO_STAR, worldItem: 'surgery' },
      { id: 'clinic_recovery', name: 'Recovery Beds', desc: 'Rest after treatment', cost: 100, icon: ICO_HEART, worldItem: 'recovery_beds' },
    ]
  },
  playground: {
    name: 'Playground', serverField: 'has_playground', serverId: 'playground', icon: ICO_HEART,
    items: [
      { id: 'play_ball', name: 'Ball Pit', desc: 'Hours of colorful fun', cost: 80, icon: ICO_HEART, worldItem: 'ball_pit', unlocks: true },
      { id: 'play_swing', name: 'Swing Set', desc: 'Swinging good times', cost: 60, icon: ICO_MUSIC, worldItem: 'swing' },
      { id: 'play_tunnel', name: 'Play Tunnel', desc: 'Run-through tubes', cost: 50, icon: ICO_PAW, worldItem: 'tunnel' },
      { id: 'play_tower', name: 'Cat Tower', desc: 'Multi-level climbing', cost: 90, icon: ICO_STAR, worldItem: 'cat_tower' },
      { id: 'play_agility', name: 'Agility Hoops', desc: 'Jump through rings', cost: 130, icon: ICO_CAP, worldItem: 'agility' },
    ]
  },
  training: {
    name: 'Training Center', serverField: 'has_training_center', serverId: 'training', icon: ICO_CAP,
    items: [
      { id: 'train_cones', name: 'Cones', desc: 'Basic markers', cost: 90, icon: ICO_CAP, worldItem: 'cones', unlocks: true },
      { id: 'train_ramp', name: 'Ramp', desc: 'Climb & balance', cost: 70, icon: ICO_STAR, worldItem: 'ramp' },
      { id: 'train_hoop', name: 'Jump Hoop', desc: 'Leap through!', cost: 60, icon: ICO_HEART, worldItem: 'hoop' },
      { id: 'train_treat_station', name: 'Reward Station', desc: 'Treat delivery', cost: 80, icon: ICO_BONE, worldItem: 'reward_station' },
      { id: 'train_stage', name: 'Show Stage', desc: 'Impress adopters', cost: 120, icon: ICO_SPARKLE, worldItem: 'stage' },
    ]
  },
  garden: {
    name: 'Garden', serverField: 'has_garden', serverId: 'garden', icon: ICO_LEAF,
    items: [
      { id: 'garden_bed', name: 'Flower Bed', desc: 'Attraction Lv1 +10% adopters', cost: 60, icon: ICO_LEAF, worldItem: 'flower_bed', unlocks: true },
      { id: 'garden_tree', name: 'Shade Trees', desc: 'Attraction Lv2 +15% adopters', cost: 50, icon: ICO_LEAF, worldItem: 'shade_tree' },
      { id: 'garden_butterfly', name: 'Butterflies', desc: 'Attraction Lv3 +20% adopters', cost: 70, icon: ICO_HEART, worldItem: 'butterfly_area' },
      { id: 'garden_pond', name: 'Koi Pond', desc: 'Attraction Lv4 +25% adopters', cost: 110, icon: ICO_DROP, worldItem: 'koi_pond' },
      { id: 'garden_gazebo', name: 'Gazebo', desc: 'Attraction Lv5 +30% adopters', cost: 100, icon: ICO_HOME, worldItem: 'gazebo' },
    ]
  },
};

const SK = 'pet_paradise_upgrades';
export function getUpgradeState() { try { return JSON.parse(localStorage.getItem(SK) || '{}'); } catch { return {}; } }
export function setUpgradeState(s) { localStorage.setItem(SK, JSON.stringify(s)); }
export function hasItem(id) { return !!getUpgradeState()[id]; }
export function getCategoryProgress(k) { const c = TREES[k]; if (!c) return { total: 0, bought: 0 }; const s = getUpgradeState(); return { total: c.items.length, bought: c.items.filter(i => s[i.id]).length }; }

// ═══ PEN UPGRADES ═══
const PEN_UPGRADES = [
  { id: 'pen_cushion', name: 'Cozy Cushion', desc: 'Soft bed for better rest', cost: 40, icon: ICO_HEART, worldItem: 'cushion' },
  { id: 'pen_bowl', name: 'Personal Bowl', desc: 'Own food & water dish', cost: 30, icon: ICO_BOWL, worldItem: 'pen_bowl' },
  { id: 'pen_toy', name: 'Chew Toy', desc: 'Keeps them entertained', cost: 25, icon: ICO_BONE, worldItem: 'pen_toy' },
  { id: 'pen_blanket', name: 'Warm Blanket', desc: 'Extra warmth and comfort', cost: 50, icon: ICO_SPARKLE, worldItem: 'blanket' },
  { id: 'pen_nameplate', name: 'Gold Nameplate', desc: 'Fancy name display', cost: 60, icon: ICO_STAR, worldItem: 'nameplate' },
];

export function getPenUpgrade(penIdx, upgradeId) {
  return hasItem(`pen_${penIdx}_${upgradeId}`);
}

// ═══ COMPONENT ═══
export default function BuildPanel({ gameState, onServerBuild, onSpendCoins, busy }) {
  const [expanded, setExpanded] = useState(null);
  const [us, setUs] = useState(getUpgradeState());
  const refresh = () => setUs(getUpgradeState());

  const buy = async (catKey, item) => {
    if (busy || gameState.coins < item.cost) return;
    sfxCoin();
    const cat = TREES[catKey];
    if (item.unlocks && !gameState[cat.serverField]) await onServerBuild(cat.serverId);
    else await onSpendCoins(item.cost);
    const ns = { ...getUpgradeState(), [item.id]: true };
    setUpgradeState(ns); setUs(ns);
  };

  return (
    <div className="vbp">
      <div className="vbp-hdr">
        <img src={spriteToURL(ICO_HAMMER, 4)} alt="" />
        <div><div className="vbp-title">Build & Upgrade</div><div className="vbp-sub">Lv.{gameState?.shelter_level} | Cap: {gameState?.max_capacity}</div></div>
        <div className="vbp-coins"><img src={spriteToURL(ICO_COIN, 3)} alt="" />{gameState?.coins?.toLocaleString()}</div>
      </div>

      {/* Expand shelter */}
      <div className="vbp-exp" onClick={() => onServerBuild('expand')}>
        <ItemPreview item={{ worldItem: 'expand' }} owned={false} size={100} />
        <div className="vbp-einfo"><div className="vbp-en">Expand Shelter</div><div className="vbp-ed">+4 capacity, +1 pen</div></div>
        <button className="vbp-ebtn" disabled={busy}><img src={spriteToURL(ICO_COIN, 2.5)} alt="" />{150 + ((gameState?.shelter_level || 1) - 1) * 100}</button>
      </div>

      {/* Category grid */}
      <div className="vbp-cats">
        {Object.entries(TREES).map(([key, cat]) => {
          const prog = getCategoryProgress(key);
          const isExp = expanded === key;
          const pct = Math.round((prog.bought / prog.total) * 100);

          return (
            <div key={key} className={`vbp-cat${isExp ? ' open' : ''}`}>
              <div className="vbp-ch" onClick={() => { setExpanded(isExp ? null : key); sfxClick(); }}>
                <img src={spriteToURL(cat.icon, 3.5)} alt="" className="vbp-ci" />
                <div className="vbp-cn">{cat.name}</div>
                <div className="vbp-cp"><div className="vbp-cpb"><div className="vbp-cpf" style={{ width: `${pct}%` }} /></div><span>{prog.bought}/{prog.total}</span></div>
              </div>

              {isExp && (
                <div className="vbp-items">
                  {cat.items.map((item, idx) => {
                    const owned = !!us[item.id];
                    const prevOk = idx === 0 || !!us[cat.items[idx - 1].id];
                    const locked = !prevOk;

                    return (
                      <div key={item.id} className={`vbp-item${owned ? ' owned' : ''}${locked ? ' locked' : ''}`}>
                        <div className="vbp-preview">
                          <ItemPreview item={item} owned={owned} size={130} />
                        </div>
                        <div className="vbp-iinfo">
                          <div className="vbp-iname">{item.name}</div>
                          <div className="vbp-idesc">{item.desc}</div>
                          {owned ? (
                            <div className="vbp-iowned"><img src={spriteToURL(ICO_STAR, 2)} alt="" />Installed</div>
                          ) : locked ? (
                            <div className="vbp-ilocked">Buy previous first</div>
                          ) : (
                            <button className="vbp-ibuy" disabled={busy || gameState?.coins < item.cost} onClick={() => buy(key, item)}>
                              <img src={spriteToURL(ICO_COIN, 2.5)} alt="" />{item.cost}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* PEN UPGRADES */}
      <div className="vbp-cat">
        <div className="vbp-ch" onClick={() => { setExpanded(expanded === 'pens' ? null : 'pens'); sfxClick(); }}>
          <img src={spriteToURL(ICO_HOME, 3.5)} alt="" className="vbp-ci" />
          <div className="vbp-cn">Pen Upgrades</div>
          <span style={{fontSize:11,color:'#8A7A68'}}>Upgrade each animal's pen</span>
        </div>
        {expanded === 'pens' && (
          <div className="vbp-items">
            {Array.from({ length: 3 + (gameState?.shelter_level || 1) - 1 }, (_, penIdx) => (
              <div key={penIdx} className="vbp-pen-card">
                <div className="vbp-pen-title">Pen #{penIdx + 1}</div>
                {PEN_UPGRADES.map(upg => {
                  const key = `pen_${penIdx}_${upg.id}`;
                  const owned = hasItem(key);
                  return (
                    <div key={key} className={`vbp-pen-item${owned ? ' owned' : ''}`}>
                      <img src={spriteToURL(upg.icon, 2)} alt="" />
                      <span className="vbp-pen-name">{upg.name}</span>
                      {owned ? (
                        <span className="vbp-pen-ok">Done</span>
                      ) : (
                        <button className="vbp-pen-buy" disabled={busy || gameState?.coins < upg.cost}
                          onClick={() => { sfxCoin(); onSpendCoins(upg.cost); const ns={...getUpgradeState(),[key]:true}; setUpgradeState(ns); setUs(ns); }}>
                          <img src={spriteToURL(ICO_COIN, 2)} alt="" />{upg.cost}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
