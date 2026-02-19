import React, { useRef, useEffect, useCallback, useState } from 'react';
import { getEventPos, isMobile } from '../utils/touch.js';
import { hasItem } from './BuildPanel.jsx';
import { getWeather, WEATHER_TYPES, getVolunteerState, VOLUNTEERS, getChallengeState, getEmergencyState, getGrowthStage, GROWTH_STAGES, getCommunityEvent, getSeason, SEASONS } from '../utils/gameSystems.js';
import {
  GRASS,GRASS_F,PATH_T,WALL_T,FLOOR_T,ROOF_T,WATER_T,getTile,drawSprite,
  FURN_BED,FURN_BOWL_F,FURN_BOWL_W,FURN_BALL,FURN_CONE,
  ICO_HEART,ICO_STAR,ICO_BONE,ICO_BUBBLE,ICO_SPARKLE,ICO_ZZZ,ICO_MUSIC,
  ICO_EXCLAM,ICO_BOWL,ICO_DROP,ICO_PILL,ICO_PAW,ICO_SUN,ICO_MOON,ICO_RAIN,ICO_LEAF,
  ICO_COIN,ICO_HOME,ICO_CLOCK,ICO_QUESTION,ICO_CAP,
  SPR_BATHTUB,SPR_SHOWER,SPR_FOODBOWL,SPR_FRIDGE,SPR_TREE,SPR_FLOWER,
  SPR_SWING,SPR_TUNNEL,SPR_CONE,SPR_MEDKIT,SPR_POND,SPR_GAZEBO,SPR_SIGN,
  NPC_V0,getFrames,recolor,drawSprite as ds,
} from './sprites.js';

const T=16,SC=3,ST=T*SC,MW=40,MH=18;
const AT=24,AS=2; // Animal sprites: 24x24 at scale 2 = 48px = ST

// ═══════════════════════════
// MAP BUILDER with PEN SYSTEM
// ═══════════════════════════
// Pens: individual fenced areas inside the shelter. Base = 3 pens, can build more.
function getPenCount(s) {
  return Math.min(16, 4 + ((s?.shelter_level || 1) - 1) * 2); // 4 base + 2 per level, max 16
}

// Pens inside main shelter: 2x2, rows of 8
function getPens(s) {
  const count = getPenCount(s);
  const pens = [];
  // Row 1: y=5-6, x from 12 to 26 (inside walls 11-28)
  for (let i = 0; i < Math.min(count, 8); i++) {
    pens.push({ id: i, x: 12 + i * 2, y: 5, w: 2, h: 2 });
  }
  // Row 2: y=8-9
  for (let i = 8; i < Math.min(count, 16); i++) {
    pens.push({ id: i, x: 12 + (i - 8) * 2, y: 8, w: 2, h: 2 });
  }
  return pens;
}

function buildMap(s){
  const m=Array.from({length:MH},()=>Array(MW).fill('g'));
  
  // ═══ MAIN SHELTER BUILDING (center) ═══
  // Roof (y=2)
  for(let x=11;x<=28;x++)m[2][x]='r';
  // Walls + floor (y=3-11)
  for(let y=3;y<=11;y++)for(let x=11;x<=28;x++){
    if(y===3||y===11)m[y][x]='w';
    else if(x===11||x===28)m[y][x]='w';
    else m[y][x]='f';
  }
  // Entrance door
  m[11][19]='p';m[11][20]='p';
  // Interior corridor
  for(let x=12;x<=27;x++){m[7][x]='p';}
  
  // ═══ PATHS ═══
  // Main entrance path (south)
  for(let y=12;y<=MH-1;y++){m[y][19]='p';m[y][20]='p';}
  // East-west path
  for(let x=0;x<MW;x++){m[12][x]='p';m[13][x]='p';}
  // Side paths to wings
  for(let y=3;y<=12;y++){m[y][10]='p';m[y][29]='p';}
  
  // ═══ BATH HOUSE (top-left) ═══
  if(hasItem('groom_tub')){
    for(let x=2;x<=8;x++)m[2][x]='r'; // roof
    for(let y=3;y<=9;y++)for(let x=2;x<=8;x++){
      if(y===3||y===9||x===2||x===8)m[y][x]='w';
      else if(y>=7)m[y][x]='W'; // water/pool
      else m[y][x]='f';
    }
    m[9][5]='f'; // door south
    // Path to main
    for(let x=8;x<=10;x++){m[6][x]='p';}
  }
  
  // ═══ KITCHEN (top-right) ═══
  if(hasItem('kit_bowl')){
    for(let x=31;x<=37;x++)m[2][x]='r'; // roof
    for(let y=3;y<=9;y++)for(let x=31;x<=37;x++){
      if(y===3||y===9||x===31||x===37)m[y][x]='w';
      else m[y][x]='f';
    }
    m[9][34]='f'; // door south
    for(let x=29;x<=31;x++){m[6][x]='p';}
  }
  
  // ═══ TRAINING ROOM (left wing of main) ═══
  if(hasItem('train_cones')){
    for(let x=2;x<=8;x++)m[10][x]='r'; // roof  
    for(let y=11;y<=13;y++)for(let x=2;x<=8;x++){
      if(x===2||x===8)m[y][x]='w';
      else m[y][x]='f';
    }
    m[13][5]='p'; // door to path
    for(let x=2;x<=8;x++)m[14][x]='w'; // south wall
  }
  
  // ═══ CLINIC (right wing) ═══
  if(hasItem('clinic_kit')){
    for(let x=31;x<=37;x++)m[10][x]='r'; // roof
    for(let y=11;y<=13;y++)for(let x=31;x<=37;x++){
      if(x===31||x===37)m[y][x]='w';
      else m[y][x]='f';
    }
    m[13][34]='p'; // door
    for(let x=31;x<=37;x++)m[14][x]='w'; // south wall
  }
  
  // ═══ PLAYGROUND (bottom-left, outdoor fenced) ═══
  if(hasItem('play_ball')){
    for(let y=15;y<=MH-1;y++)for(let x=1;x<=9;x++){
      if(y===15||y===MH-1||x===1||x===9)m[y][x]='p'; // fence line
      else m[y][x]=(y+x)%2===0?'g':'F'; // grass pattern
    }
  }
  
  // ═══ GARDEN (bottom-right, outdoor) ═══
  if(hasItem('garden_bed')){
    for(let y=15;y<=MH-1;y++)for(let x=30;x<=38;x++){
      if(y===15||y===MH-1||x===30||x===38)m[y][x]='p'; // fence
      else m[y][x]='F'; // flower grass
    }
  }
  
  return m;
}

// ═══ DROP ZONES (tile regions for drag targets) ═══
const ZONES=[
  {id:'bath',x1:3,y1:4,x2:7,y2:8,action:'clean',req:'groom_tub',label:'Bath'},
  {id:'kitchen',x1:32,y1:4,x2:36,y2:8,action:'feed',req:'kit_bowl',label:'Kitchen'},
  {id:'clinic',x1:32,y1:11,x2:36,y2:13,action:'heal',req:'clinic_kit',label:'Clinic'},
  {id:'training',x1:3,y1:11,x2:7,y2:13,action:'train',req:'train_cones',label:'Training'},
  {id:'garden',x1:31,y1:15,x2:37,y2:MH-1,action:null,req:'garden_bed',label:'Garden'},
  {id:'playground',x1:2,y1:15,x2:8,y2:MH-1,action:'play',req:'play_ball',label:'Playground'},
];

// ═══════════════════════════
// ANIMAL ENTITY (enhanced with social)
// ═══════════════════════════
class Ent{
  constructor(d, penIdx){
    this.id=d.id;this.name=d.name;this.species=d.species;this.coat=d.coat||'brown';this.data=d;
    const fr=getFrames(d.species);
    this.fr={};for(const dir of['d','l','r','u'])this.fr[dir]=fr[dir[0]].map(f=>recolor(f,this.coat));
    this.penId = penIdx !== undefined ? penIdx : null;
    // Start in pen — positions must match getPens()
    if (this.penId !== null) {
      const p = this._penXY();
      this.x = p.x + 0.3 + Math.random() * (p.w - 0.6);
      this.y = p.y + 0.3 + Math.random() * (p.h - 0.6);
    } else {
      this.x = 15 + Math.random() * 8;
      this.y = 5 + Math.random() * 4;
    }
    this.tx=this.x;this.ty=this.y;this.dir='d';this.fi=0;this.ft=0;
    this.sp=0.008+Math.random()*0.005;
    this.mt=5000+Math.random()*8000;
    this.st='idle';this.actionFx=null;this.petTimer=0;this.clickBounce=0;
    this.outOfPen=false;
    this.friendId=null;this.socialState=null;this.socialTimer=8000+Math.random()*10000;this.socialTarget=null;this.friendships={};
  }
  _penXY(){
    if(this.penId===null)return null;
    // Must match getPens() exactly
    if(this.penId<8) return{x:12+this.penId*2, y:5, w:2, h:2};
    return{x:12+(this.penId-8)*2, y:8, w:2, h:2};
  }
  getPenBounds(){
    const p=this._penXY();if(!p)return null;
    return{x1:p.x+0.15,y1:p.y+0.15,x2:p.x+p.w-0.15,y2:p.y+p.h-0.15};
  }
  getMood(){const d=this.data;if(d.hunger<20)return{t:'food',i:ICO_BOWL};if(d.hygiene<20)return{t:'clean',i:ICO_DROP};if(d.health<25)return{t:'health',i:ICO_PILL};if(d.happiness<20)return{t:'play',i:ICO_LEAF};return null;}

  update(dt,ts,allEnts){
    // Slower frame animation (350ms instead of 220ms)
    this.ft+=dt;if(this.ft>350){this.ft=0;this.fi=(this.fi+1)%2;}
    if(this.petTimer>0)this.petTimer-=dt;
    if(this.clickBounce>0)this.clickBounce-=dt;
    if(this.actionFx){this.actionFx.t+=dt;if(this.actionFx.t>2500){this.actionFx=null;this.returnToPen();}}

    // ═══ SOCIAL AI — ONLY when outOfPen (garden/playground) ═══
    this.socialTimer-=dt;
    if(this.outOfPen&&!this.socialState&&!this.actionFx&&this.st==='idle'&&this.socialTimer<=0){
      const nearby=allEnts.filter(e=>e.id!==this.id&&e.outOfPen&&!e.actionFx&&!e.socialState&&Math.hypot(e.x-this.x,e.y-this.y)<3);
      if(nearby.length>0&&Math.random()<0.06){
        const target=nearby[Math.floor(Math.random()*nearby.length)];
        this.socialTarget=target;const roll=Math.random();
        if(roll<0.6){this.socialState='playing';target.socialState='playing';target.socialTarget=this;}
        else{this.socialState='friendly';target.socialState='friendly';target.socialTarget=this;}
        this.socialTimer=10000+Math.random()*8000;target.socialTimer=10000+Math.random()*8000;
      }else{this.socialTimer=6000+Math.random()*8000;}
    }
    // Cancel social if back in pen
    if(!this.outOfPen&&this.socialState){this.socialState=null;this.socialTarget=null;}

    if(this.socialState&&this.socialTarget){
      const t=this.socialTarget;
      if(!allEnts.includes(t)||t.actionFx||!t.outOfPen){this.socialState=null;this.socialTarget=null;}
      else{
        const dx=t.x-this.x,dy=t.y-this.y,dist=Math.hypot(dx,dy);
        if(this.socialState==='playing'){
          const angle=ts/1200+this.id;const cx=(this.x+t.x)/2,cy=(this.y+t.y)/2;
          this.tx=cx+Math.cos(angle)*1.2;this.ty=cy+Math.sin(angle)*1.2;
        }else if(this.socialState==='friendly'){
          if(dist>1.2){this.tx=t.x;this.ty=t.y;}
        }
        if(this.socialTimer<=0){this.socialState=null;this.socialTarget=null;}
      }
    }

    // ═══ MOVEMENT — STRICTLY PEN-CONSTRAINED ═══
    if(this.st==='idle'&&!this.socialState){
      this.mt-=dt;
      if(this.mt<=0){
        const bounds=this.getPenBounds();
        if(bounds&&!this.outOfPen){
          this.tx=bounds.x1+Math.random()*(bounds.x2-bounds.x1);
          this.ty=bounds.y1+Math.random()*(bounds.y2-bounds.y1);
        }else if(this.outOfPen){
          this.tx=this.x+(Math.random()-0.5)*3;
          this.ty=this.y+(Math.random()-0.5)*2;
        }
        this.st='walk';
        this.mt=6000+Math.random()*10000;
      }
    }
    if(this.st!=='dragged'){
      const dx=this.tx-this.x,dy=this.ty-this.y,dist=Math.hypot(dx,dy);
      if(dist>0.3){
        const sp=(this.st==='action'||this.socialState)?this.sp*1.5:this.sp;
        this.x+=(dx/dist)*sp*dt;this.y+=(dy/dist)*sp*dt;
        if(Math.abs(dx)>Math.abs(dy))this.dir=dx>0?'r':'l';else this.dir=dy>0?'d':'u';
        if(this.st==='idle')this.st='walk';
      }else{
        this.x=this.tx;this.y=this.ty;
        if(this.st==='walk')this.st='idle';
        if(this.st==='action'&&!this.actionFx)this.st='idle';
      }
      // HARD CLAMP to pen when not out
      if(!this.outOfPen){
        const b=this.getPenBounds();
        if(b){
          this.x=Math.max(b.x1,Math.min(b.x2,this.x));
          this.y=Math.max(b.y1,Math.min(b.y2,this.y));
        }
      }
    }
  }

  triggerAction(type){
    this.actionFx={type,t:0};this.st='action';this.socialState=null;this.socialTarget=null;
    this.outOfPen=true; // Leave pen for action
    switch(type){
      case'clean':this.tx=5;this.ty=6;break;case'feed':this.tx=34;this.ty=6;break;
      case'walk':this.tx=5+Math.random()*2;this.ty=16+Math.random();break;
      case'heal':this.tx=34;this.ty=12;break;case'train':this.tx=5;this.ty=12;break;
    }
  }
  returnToPen(){
    this.outOfPen=false;
    const bounds=this.getPenBounds();
    if(bounds){
      this.tx=bounds.x1+Math.random()*(bounds.x2-bounds.x1);
      this.ty=bounds.y1+Math.random()*(bounds.y2-bounds.y1);
      this.st='walk';
    }
  }
}

// ═══ NPC ═══
class NPC{
  constructor(id,data){this.id=id;this.data=data;this.x=20;this.y=MH-1;this.tx=15+Math.random()*8;this.ty=13;this.sp=0.01;this.fi=0;this.ft=0;this.timer=10000;this.done=false;this.matchedAnimal=null;}
  update(dt){this.ft+=dt;if(this.ft>300){this.ft=0;this.fi=(this.fi+1)%2;}this.timer-=dt;if(this.timer<0)this.done=true;const dx=this.tx-this.x,dy=this.ty-this.y,d=Math.hypot(dx,dy);if(d>0.15){this.x+=(dx/d)*this.sp*dt;this.y+=(dy/d)*this.sp*dt;}else if(this.timer<3000){this.tx=13;this.ty=MH-1;}}
}

// ═══ MINI-GAME STATE ═══
// {type:'clean'|'feed'|'walk', animalId, progress:0-100, data:{...}}
// Clean: mouse drag over animal to scrub, progress fills
// Feed: drag food items to bowl position
// Walk: click waypoints to create path, animal follows

// ═══ PARTICLES ═══
class Ptcl{
  constructor(x,y,type,color){this.x=x;this.y=y;this.type=type;this.life=1;this.vx=(Math.random()-.5)*.6;this.vy=-(0.3+Math.random()*.4);this.s=.6+Math.random()*.4;this.color=color;}
  update(dt){this.life-=dt/1800;this.x+=this.vx;this.y+=this.vy;}
}

// ═══ WEATHER ═══
class WDrop{constructor(cw,ch){this.x=Math.random()*cw;this.y=Math.random()*-ch;this.sp=2+Math.random()*3;this.len=4+Math.random()*8;this.cw=cw;this.ch=ch;}update(){this.y+=this.sp;this.x+=.5;if(this.y>this.ch){this.y=-10;this.x=Math.random()*this.cw;}}}

// ═══════════════════════════
// MAIN COMPONENT
// ═══════════════════════════
export default function GameWorld({gameState:gs,animals,adopters,lastAction,selectedTool,onAnimalClick,onAction,onAdoptDrop,onOpenScene}){
  const ref=useRef(null);
  const ents=useRef([]);const npcs=useRef([]);const ptcls=useRef([]);const wtr=useRef([]);
  const lt=useRef(0);const raf=useRef(null);const npcT=useRef(0);
  const [hover,setHover]=useState(null);

  // ═══ DRAG STATE ═══
  const drag=useRef(null); // {entId, startX, startY, curX, curY, isDragging}
  const mousePos=useRef({x:0,y:0});

  const cw=MW*ST,ch=MH*ST;

  useEffect(()=>{wtr.current=[];const w=getWeather(gs?.day||1);if(w==='rainy'||w==='stormy')for(let i=0;i<(w==='stormy'?120:80);i++)wtr.current.push(new WDrop(cw,ch));},[gs?.day,cw,ch]);
  // Sync entities with pen assignments
  useEffect(()=>{
    const old=ents.current;
    const penCount=getPenCount(gs);
    // Find which pens are already occupied
    const usedPens=new Set(old.filter(e=>e.penId!==null).map(e=>e.penId));
    
    ents.current=animals.map((a)=>{
      const e=old.find(o=>o.id===a.id);
      if(e){e.data=a;return e;}
      // New animal - find first empty pen
      let freePen=null;
      for(let p=0;p<penCount;p++){
        if(!usedPens.has(p)){freePen=p;usedPens.add(p);break;}
      }
      return new Ent(a, freePen);
    });
  },[animals,gs]);

  // Spawn NPCs from adopters
  useEffect(()=>{
    if(adopters?.length>0&&npcs.current.length<2){
      const avail=adopters.filter(a=>!npcs.current.some(n=>n.data?.id===a.id));
      if(avail.length>0&&Math.random()<0.3){
        npcs.current.push(new NPC(Date.now(),avail[0]));
      }
    }
  },[adopters,gs?.day]);

  useEffect(()=>{
    if(!lastAction)return;
    const e=ents.current.find(en=>en.id===lastAction.animalId);
    if(e){
      // Only show particles — don't move animal out of pen
      // Animals only leave pen when physically dragged
      for(let i=0;i<8;i++)ptcls.current.push(new Ptcl(e.x*ST+ST/2,e.y*ST+ST/4,lastAction.type));
    }
  },[lastAction]);

  // ═══════════════════════════
  // GAME LOOP
  // ═══════════════════════════
  const loop=useCallback(ts=>{
    const dt=Math.min(ts-(lt.current||ts),50);lt.current=ts;
    const cvs=ref.current;if(!cvs){raf.current=requestAnimationFrame(loop);return;}
    const ctx=cvs.getContext('2d');ctx.imageSmoothingEnabled=false;
    const map=buildMap(gs);
    const weatherId=getWeather(gs?.day||1);const weather=WEATHER_TYPES[weatherId]||{};
    const seasonId=getSeason(gs?.day||1);const season=SEASONS[seasonId]||{};
    const isRain=weatherId==='rainy'||weatherId==='stormy';
    const isSnow=weatherId==='snowy';const isHot=weatherId==='hot';
    const isNight=gs?.day%5===0,isSunset=gs?.day%3===0&&!isNight;
    const emergency=getEmergencyState();
    const communityEvt=getCommunityEvent(gs?.day||1);
    const volunteers=getVolunteerState();
    const challenges=getChallengeState();

    ctx.fillStyle='#82D082';ctx.fillRect(0,0,cw,ch);

    // ── TILES ──
    for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)drawSprite(ctx,getTile(map[y][x]),x*ST,y*ST,SC);

    // ── SHELTER BUILDING DETAILS ──
    // Windows on shelter outer walls (x=11 left wall, x=28 right wall)
    [[11,5],[11,8],[28,5],[28,8]].forEach(([wx,wy])=>{
      ctx.fillStyle='#88C8E8';ctx.fillRect(wx*ST+6,wy*ST+6,ST-12,ST-12);
      ctx.strokeStyle='#6B5030';ctx.lineWidth=1.5;ctx.strokeRect(wx*ST+6,wy*ST+6,ST-12,ST-12);
      ctx.beginPath();ctx.moveTo(wx*ST+ST/2,wy*ST+6);ctx.lineTo(wx*ST+ST/2,wy*ST+ST-6);ctx.stroke();
      ctx.beginPath();ctx.moveTo(wx*ST+6,wy*ST+ST/2);ctx.lineTo(wx*ST+ST-6,wy*ST+ST/2);ctx.stroke();
    });
    // Windows on top wall
    [[15,3],[18,3],[21,3],[24,3]].forEach(([wx,wy])=>{
      ctx.fillStyle='#88C8E8';ctx.fillRect(wx*ST+6,wy*ST+6,ST-12,ST-12);
      ctx.strokeStyle='#6B5030';ctx.lineWidth=1.5;ctx.strokeRect(wx*ST+6,wy*ST+6,ST-12,ST-12);
      ctx.beginPath();ctx.moveTo(wx*ST+ST/2,wy*ST+6);ctx.lineTo(wx*ST+ST/2,wy*ST+ST-6);ctx.stroke();
      ctx.beginPath();ctx.moveTo(wx*ST+6,wy*ST+ST/2);ctx.lineTo(wx*ST+ST-6,wy*ST+ST/2);ctx.stroke();
    });
    // Door detail (entrance at y=11, x=19-20)
    ctx.fillStyle='#6B5030';ctx.fillRect(19*ST+2,10.5*ST,ST*2-4,ST*0.6);
    ctx.fillStyle='#8B6F47';ctx.fillRect(19*ST+4,10.6*ST,ST*2-8,ST*0.45);
    ctx.fillStyle='#FFD93D';ctx.beginPath();ctx.arc(20.3*ST,10.8*ST,2,0,Math.PI*2);ctx.fill();
    // Chimney
    ctx.fillStyle='#A83828';ctx.fillRect(20*ST,1.5*ST,ST*0.5,ST*0.8);
    ctx.fillStyle='#C84A3A';ctx.fillRect(19.9*ST,1.3*ST,ST*0.7,ST*0.3);
    // Bath wing windows (if built)
    if(hasItem('groom_tub')){
      [[2,5],[2,7],[5,3],[7,3]].forEach(([wx,wy])=>{
        ctx.fillStyle='#88C8E8';ctx.fillRect(wx*ST+6,wy*ST+6,ST-12,ST-12);
        ctx.strokeStyle='#6B5030';ctx.lineWidth=1.5;ctx.strokeRect(wx*ST+6,wy*ST+6,ST-12,ST-12);
        ctx.beginPath();ctx.moveTo(wx*ST+ST/2,wy*ST+6);ctx.lineTo(wx*ST+ST/2,wy*ST+ST-6);ctx.stroke();
        ctx.beginPath();ctx.moveTo(wx*ST+6,wy*ST+ST/2);ctx.lineTo(wx*ST+ST-6,wy*ST+ST/2);ctx.stroke();
      });
    }
    // Kitchen wing windows (if built)
    if(hasItem('kit_bowl')){
      [[37,5],[37,7],[33,3],[35,3]].forEach(([wx,wy])=>{
        ctx.fillStyle='#88C8E8';ctx.fillRect(wx*ST+6,wy*ST+6,ST-12,ST-12);
        ctx.strokeStyle='#6B5030';ctx.lineWidth=1.5;ctx.strokeRect(wx*ST+6,wy*ST+6,ST-12,ST-12);
        ctx.beginPath();ctx.moveTo(wx*ST+ST/2,wy*ST+6);ctx.lineTo(wx*ST+ST/2,wy*ST+ST-6);ctx.stroke();
        ctx.beginPath();ctx.moveTo(wx*ST+6,wy*ST+ST/2);ctx.lineTo(wx*ST+ST-6,wy*ST+ST/2);ctx.stroke();
      });
    }

    // ── RENDER PURCHASED ITEMS (pixel sprites) ──
    // Kitchen items
    if(hasItem('kit_bowl')){drawSprite(ctx,SPR_FOODBOWL,32*ST,4*ST,SC);drawSprite(ctx,FURN_BOWL_W,33.5*ST,5*ST,SC);}
    if(hasItem('kit_fridge')){drawSprite(ctx,SPR_FRIDGE,35*ST,4*ST,SC);}
    if(hasItem('kit_treat')){drawSprite(ctx,ICO_BONE,34*ST,7*ST,SC);drawSprite(ctx,ICO_STAR,35*ST,6.5*ST,2);}
    if(hasItem('kit_fountain')){ctx.fillStyle='#5BA4E5';ctx.beginPath();ctx.ellipse(33*ST,7*ST,ST*0.4,ST*0.25,0,0,Math.PI*2);ctx.fill();const wy=Math.sin(ts/300)*2;ctx.fillStyle='rgba(120,190,240,0.4)';ctx.fillRect(33*ST-2,6.5*ST+wy,4,ST*0.3);}
    if(hasItem('kit_chef')){drawSprite(ctx,SPR_FOODBOWL,33*ST,4.5*ST,2);drawSprite(ctx,ICO_BONE,34*ST,4.5*ST,2);drawSprite(ctx,ICO_STAR,35*ST,4.5*ST,2.5);}

    // Grooming items
    if(hasItem('groom_tub')){drawSprite(ctx,SPR_BATHTUB,3*ST,4*ST,SC);}
    if(hasItem('groom_shower')){drawSprite(ctx,SPR_SHOWER,6*ST,4*ST,SC);}
    if(hasItem('groom_dryer')){drawSprite(ctx,ICO_SPARKLE,5*ST,5*ST,SC);drawSprite(ctx,ICO_SPARKLE,6.5*ST,5.5*ST,2);}
    if(hasItem('groom_shampoo')){ctx.fillStyle='#FF8ED4';ctx.fillRect(4*ST,4*ST,10,16);ctx.fillStyle='#5BA4E5';ctx.fillRect(4.8*ST,4*ST,10,16);ctx.fillStyle='#6BBF6B';ctx.fillRect(5.6*ST,4*ST,10,16);}
    if(hasItem('groom_spa')){const bob=Math.sin(ts/500)*2;drawSprite(ctx,ICO_BUBBLE,3*ST,6*ST+bob,SC);drawSprite(ctx,ICO_BUBBLE,5*ST,6.3*ST-bob,2.5);drawSprite(ctx,ICO_BUBBLE,7*ST,6.2*ST+bob,2);ctx.fillStyle='rgba(100,180,240,0.15)';ctx.beginPath();ctx.ellipse(5*ST,7.5*ST,ST*1.5,ST*0.6,0,0,Math.PI*2);ctx.fill();}

    // Playground items
    if(hasItem('play_ball')){drawSprite(ctx,FURN_BALL,3*ST,15.5*ST,SC);drawSprite(ctx,FURN_BALL,5*ST,16.5*ST,2.5);drawSprite(ctx,FURN_BALL,7*ST,16*ST,2);}
    if(hasItem('play_swing')){drawSprite(ctx,SPR_SWING,2*ST,15*ST,SC);}
    if(hasItem('play_tunnel')){drawSprite(ctx,SPR_TUNNEL,5*ST,16*ST,SC);}
    if(hasItem('play_tower')){ctx.fillStyle='#C09060';ctx.fillRect(3*ST,15.5*ST,ST*0.6,ST*2.5);ctx.fillRect(2.5*ST,15*ST,ST*1.2,ST*0.4);ctx.fillRect(2.5*ST,16*ST,ST*1.2,ST*0.4);ctx.fillRect(2.5*ST,16.8*ST,ST*1.4,ST*0.4);drawSprite(ctx,ICO_PAW,3*ST,15*ST,2);}
    if(hasItem('play_agility')){for(let i=0;i<2;i++){ctx.strokeStyle='#FFD93D';ctx.lineWidth=3;ctx.beginPath();ctx.arc(4*ST+i*ST*1.5,16*ST,ST*0.35,0,Math.PI*2);ctx.stroke();}}
    if(hasItem('play_ball')){ctx.strokeStyle='rgba(139,120,80,0.3)';ctx.lineWidth=2;ctx.strokeRect(2*ST,15*ST,7*ST,3*ST);}

    // Clinic items
    if(hasItem('clinic_kit')){drawSprite(ctx,SPR_MEDKIT,32*ST,11.5*ST,SC);}
    if(hasItem('clinic_table')){ctx.fillStyle='#D0D8E0';ctx.fillRect(33*ST,12*ST,2*ST,ST*0.3);ctx.fillStyle='#B0B8C0';ctx.fillRect(33.2*ST,12.3*ST,4,ST*0.5);ctx.fillRect(35*ST,12.3*ST,4,ST*0.5);}
    if(hasItem('clinic_xray')){ctx.fillStyle='#404050';ctx.fillRect(36*ST,11.5*ST,ST*0.6,ST);ctx.fillStyle='#6080A0';ctx.fillRect(36*ST+2,11.7*ST,ST*0.7-6,ST*0.8);drawSprite(ctx,ICO_SPARKLE,36*ST,11.5*ST,2);}
    if(hasItem('clinic_surgery')){drawSprite(ctx,ICO_PILL,35*ST,11.5*ST,2);}
    if(hasItem('clinic_recovery')){drawSprite(ctx,FURN_BED,33*ST,12.5*ST,2);drawSprite(ctx,FURN_BED,35*ST,12.5*ST,2);drawSprite(ctx,ICO_HEART,34*ST,12*ST,2);}

    // Training items
    if(hasItem('train_cones')){for(let i=0;i<4;i++)drawSprite(ctx,SPR_CONE,(3+i*1.2)*ST,11.5*ST,2.5);}
    if(hasItem('train_ramp')){ctx.fillStyle='#8B6F47';ctx.beginPath();ctx.moveTo(3*ST,12.5*ST);ctx.lineTo(3*ST+ST,11.5*ST);ctx.lineTo(3*ST+ST,12.5*ST);ctx.fill();}
    if(hasItem('train_hoop')){ctx.strokeStyle='#FFD93D';ctx.lineWidth=3;ctx.beginPath();ctx.arc(6*ST,12*ST,ST*0.4,0,Math.PI*2);ctx.stroke();}
    if(hasItem('train_treat_station')){drawSprite(ctx,ICO_BONE,7*ST,12*ST,2.5);drawSprite(ctx,ICO_STAR,7.5*ST,11.5*ST,2.5);}
    if(hasItem('train_stage')){ctx.fillStyle='#C09060';ctx.fillRect(4*ST,11*ST,2.5*ST,ST*0.3);drawSprite(ctx,ICO_SPARKLE,5*ST,11*ST,2.5);}

    // Garden items
    if(hasItem('garden_bed')){for(let x=31;x<=37;x++)for(let y=15;y<=17;y+=2){drawSprite(ctx,SPR_FLOWER,x*ST,y*ST-4+Math.sin(ts/800+x+y)*2,2.5);}}
    if(hasItem('garden_tree')){drawSprite(ctx,SPR_TREE,36*ST,15*ST,SC);}
    if(hasItem('garden_butterfly')){const bfx=33*ST+Math.sin(ts/500)*ST,bfy=16*ST+Math.cos(ts/400)*8;ctx.fillStyle='#FF8ED4';ctx.beginPath();ctx.ellipse(bfx-4,bfy,3+Math.sin(ts/150),3,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(bfx+4,bfy,3+Math.sin(ts/150),3,0,0,Math.PI*2);ctx.fill();}
    if(hasItem('garden_pond')){drawSprite(ctx,SPR_POND,32*ST,16*ST,SC);const ripple=Math.sin(ts/400)*2;ctx.strokeStyle='rgba(255,255,255,0.2)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(33*ST,17*ST+ripple,ST*0.4,ST*0.15,0,0,Math.PI*2);ctx.stroke();}
    if(hasItem('garden_gazebo')){drawSprite(ctx,SPR_GAZEBO,35*ST,16*ST,SC);}
    if(hasItem('garden_bed')){ctx.strokeStyle='rgba(139,120,80,0.35)';ctx.lineWidth=2;ctx.strokeRect(31*ST,15*ST,7*ST,3*ST);
      // Garden attraction stars
      const gLvl=['garden_bed','garden_tree','garden_butterfly','garden_pond','garden_gazebo'].filter(k=>hasItem(k)).length;
      for(let i=0;i<gLvl;i++)drawSprite(ctx,ICO_STAR,31*ST+i*12,MH*ST-8,1.5);
    }

    // ── ROOM LABELS (pixel signs with icons instead of text) ──
    // Main shelter sign
    drawSprite(ctx,SPR_SIGN,13*ST,2.5*ST,SC);drawSprite(ctx,ICO_HOME,13.5*ST,2.7*ST,2);
    // Building signs (icon-only, no text)
    if(hasItem('groom_tub')){drawSprite(ctx,SPR_SIGN,4*ST,3.2*ST,2);drawSprite(ctx,ICO_DROP,4.3*ST,3.4*ST,1.5);}
    if(hasItem('kit_bowl')){drawSprite(ctx,SPR_SIGN,33*ST,3.2*ST,2);drawSprite(ctx,ICO_BOWL,33.3*ST,3.4*ST,1.5);}
    if(hasItem('clinic_kit')){drawSprite(ctx,SPR_SIGN,33*ST,10.5*ST,2);drawSprite(ctx,ICO_PILL,33.3*ST,10.7*ST,1.5);}
    if(hasItem('train_cones')){drawSprite(ctx,SPR_SIGN,4*ST,10.5*ST,2);drawSprite(ctx,ICO_CAP,4.3*ST,10.7*ST,1.5);}
    if(hasItem('garden_bed')){drawSprite(ctx,SPR_SIGN,33*ST,14.5*ST,2);drawSprite(ctx,ICO_LEAF,33.3*ST,14.7*ST,1.5);}
    if(hasItem('play_ball')){drawSprite(ctx,SPR_SIGN,4*ST,14.5*ST,2);drawSprite(ctx,ICO_HEART,4.3*ST,14.7*ST,1.5);}

    // ── WORLD DECORATIONS ──
    // Welcome sign at entrance (pixel art sign with paw icon)
    drawSprite(ctx,SPR_SIGN,18.5*ST,11.5*ST,SC);
    drawSprite(ctx,ICO_PAW,19*ST,11.7*ST,2);
    drawSprite(ctx,ICO_HOME,20*ST,11.7*ST,2);
    drawSprite(ctx,ICO_HEART,19.5*ST,11.5*ST,1.5);

    // Lamp posts along path
    [15*ST, 24*ST].forEach(lx=>{
      ctx.fillStyle='#6B6B6B';ctx.fillRect(lx+ST/2-2,12.5*ST,4,ST*1.5);
      ctx.fillStyle='#FFE066';
      const glow=0.3+Math.sin(ts/800)*0.1;
      ctx.globalAlpha=glow;
      ctx.beginPath();ctx.arc(lx+ST/2,12.5*ST-2,8,0,Math.PI*2);ctx.fill();
      ctx.globalAlpha=1;
      ctx.fillStyle='#FFD93D';
      ctx.beginPath();ctx.arc(lx+ST/2,12.5*ST,4,0,Math.PI*2);ctx.fill();
    });

    // Small bushes (pixel leaf sprites)
    [[10,3],[29,3],[10,11],[29,11]].forEach(([bx,by])=>{
      drawSprite(ctx,ICO_LEAF,bx*ST-6,by*ST-6,2.5);
    });
    // Ambient flowers in grass
    [[0,0],[39,0],[0,17],[39,17],[0,8],[39,8]].forEach(([fx,fy],i)=>{
      drawSprite(ctx,SPR_FLOWER,fx*ST,(fy+Math.sin(ts/900+i)*0.1)*ST,2);
    });
    // Stepping stones
    for(let i=0;i<8;i++){ctx.fillStyle='rgba(180,160,140,0.5)';ctx.beginPath();ctx.ellipse((14+i*1.5)*ST+ST/2,12.5*ST,8,5,0,0,Math.PI*2);ctx.fill();}
    // Corner trees
    // no corner trees - all inside
    

    // Smoke from chimney (if any building exists)
    if(gs?.shelter_level>0){
      const smokeY=2.5*ST+Math.sin(ts/1000)*5;
      ctx.fillStyle='rgba(200,200,200,0.15)';
      ctx.beginPath();ctx.arc(20*ST,smokeY,6+Math.sin(ts/500)*2,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.arc(20*ST+4,smokeY-8,5+Math.sin(ts/600)*2,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.arc(20*ST+2,smokeY-16,4+Math.sin(ts/700)*1.5,0,Math.PI*2);ctx.fill();
    }

    // ── DRAW PENS (fenced enclosures — pixel wood style) ──
    const pens = getPens(gs);
    pens.forEach((pen, idx) => {
      const px = pen.x * ST, py = pen.y * ST;
      const pw = pen.w * ST, ph = pen.h * ST;

      // Grass floor with subtle pattern
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(130,208,130,0.12)' : 'rgba(150,224,150,0.08)';
      ctx.fillRect(px+2, py+2, pw-4, ph-4);
      // Tiny grass tufts
      for(let gx=0;gx<3;gx++){
        const tx=px+8+gx*(pw/3),ty=py+ph-10+Math.sin(idx+gx)*3;
        ctx.fillStyle='rgba(104,168,104,0.25)';ctx.fillRect(tx,ty,2,4);ctx.fillRect(tx+3,ty+1,2,3);
      }

      // Wood fence posts (thick with grain)
      for (let i = 0; i <= pen.w; i++) {
        const fpx=px + i * ST;
        ctx.fillStyle='#7A5830';ctx.fillRect(fpx-3, py-6, 6, ph+12); // main post
        ctx.fillStyle='#8B6840';ctx.fillRect(fpx-2, py-5, 4, ph+10); // lighter center
        ctx.fillStyle='#6A4820';ctx.fillRect(fpx-1, py-3, 1, ph+6); // grain line
        // Post cap
        ctx.fillStyle='#8B6F47';ctx.fillRect(fpx-4, py-8, 8, 4);
      }
      // Horizontal rails (double with wood color)
      ctx.fillStyle='#8B6F47';
      ctx.fillRect(px, py+6, pw, 3);
      ctx.fillRect(px, py+ph-8, pw, 3);
      ctx.fillStyle='#A08058';
      ctx.fillRect(px, py+7, pw, 1); // highlight
      ctx.fillRect(px, py+ph-7, pw, 1);

      // Gate opening
      const assignedAnimal = ents.current.find(e => e.penId === idx);
      if (assignedAnimal) {
        ctx.fillStyle='#E4CCA8';ctx.fillRect(px+pw/2-8, py+ph-3, 16, 6);
      }

      // Bed with pillow detail
      drawSprite(ctx, FURN_BED, px + 4, py + 8, SC * 0.55);

      // Water dish (AC blue)
      ctx.fillStyle='#88B8D8';ctx.beginPath();ctx.ellipse(px+pw-16, py+ph-16, 6, 3, 0, 0, Math.PI*2);ctx.fill();
      ctx.fillStyle='#A8D0E8';ctx.beginPath();ctx.ellipse(px+pw-16, py+ph-17, 4, 2, 0, 0, Math.PI*2);ctx.fill();

      // Small food bowl
      ctx.fillStyle='#D08060';ctx.beginPath();ctx.ellipse(px+pw-30, py+ph-14, 5, 3, 0, 0, Math.PI*2);ctx.fill();
      ctx.fillStyle='#E8C870';ctx.beginPath();ctx.ellipse(px+pw-30, py+ph-15, 3, 2, 0, 0, Math.PI*2);ctx.fill();

      // Pen number
      ctx.font = 'bold 8px Quicksand';
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.textAlign = 'center';
      ctx.fillText(`#${idx + 1}`, px + pw / 2, py - 6);

      // Occupied indicator
      if (assignedAnimal) {
        // Nameplate
        ctx.fillStyle = 'rgba(45,33,55,0.7)';
        ctx.fillRect(px + pw / 2 - 20, py - 18, 40, 12);
        ctx.fillStyle = '#F5C542';
        ctx.font = 'bold 7px Quicksand';
        ctx.fillText(assignedAnimal.name, px + pw / 2, py - 9);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.font = 'bold 7px Quicksand';
        drawSprite(ctx,ICO_PAW, px + pw / 2 - 8, py - 14, 1.5);
      }
    });

    // ── DROP ZONE HIGHLIGHTS (when dragging) ──
    if(drag.current?.isDragging){
      ctx.globalAlpha=0.15+Math.sin(ts/300)*0.05;
      ZONES.forEach(z=>{
        if(!z.req||hasItem(z.req)){
          ctx.fillStyle='#5BA4E5';
          ctx.fillRect(z.x1*ST,z.y1*ST,(z.x2-z.x1+1)*ST,(z.y2-z.y1+1)*ST);
          ctx.globalAlpha=0.8;ctx.font='bold 11px Quicksand';ctx.fillStyle='#FFF';
          drawSprite(ctx,z.action==='clean'?ICO_DROP:z.action==='feed'?ICO_BOWL:z.action==='heal'?ICO_PILL:z.action==='train'?ICO_CAP:z.action==='play'?ICO_HEART:ICO_LEAF,(z.x1+z.x2)/2*ST,(z.y1+z.y2)/2*ST,2);
          ctx.globalAlpha=0.15+Math.sin(ts/300)*0.05;
        }
      });
      // NPC drop zones
      npcs.current.forEach(n=>{
        ctx.fillStyle='#E8668A';
        ctx.fillRect((n.x-0.5)*ST,(n.y-0.5)*ST,2*ST,2*ST);
        ctx.globalAlpha=0.8;ctx.fillStyle='#FFF';ctx.font='bold 9px Quicksand';
        drawSprite(ctx,ICO_HEART,(n.x+0.2)*ST,(n.y-1)*ST,2);
        ctx.globalAlpha=0.15;
      });
      ctx.globalAlpha=1;
    }

    // ── NPCs ──
    npcT.current-=dt;
    if(npcT.current<=0&&npcs.current.length<2&&gs?.reputation>20&&adopters?.length>0){
      const avail=adopters.filter(a=>!npcs.current.some(n=>n.data?.id===a.id));
      if(avail.length>0){npcs.current.push(new NPC(Date.now(),avail[0]));npcT.current=12000+Math.random()*8000;}
    }
    npcs.current=npcs.current.filter(n=>!n.done);
    npcs.current.forEach(n=>{
      n.update(dt);
      drawSprite(ctx,NPC_V0,Math.round(n.x*ST),Math.round(n.y*ST)-4,SC);
      const bob=Math.sin(ts/500)*2;
      drawSprite(ctx,n.matchedAnimal?ICO_HEART:ICO_QUESTION,n.x*ST+ST/2-6,n.y*ST-20+bob,2);
      // Name
      if(n.data){ctx.font='bold 8px Quicksand';ctx.fillStyle='rgba(255,255,255,0.6)';ctx.textAlign='center';ctx.fillText(n.data.name,n.x*ST+ST/2,n.y*ST+ST+8);}
    });

    // ── ANIMALS (Y-sorted) ──
    const sorted=[...ents.current].sort((a,b)=>a.y-b.y);
    sorted.forEach(ent=>{
      if(drag.current?.entId===ent.id&&drag.current.isDragging)return; // skip dragged (drawn later)
      ent.update(dt,ts,ents.current);
      drawAnimal(ctx,ent,ts,dt);
    });

    // ── DRAW DRAGGED ANIMAL ON TOP ──
    if(drag.current?.isDragging){
      const ent=ents.current.find(e=>e.id===drag.current.entId);
      if(ent){
        const px=drag.current.curX-ST/2,py=drag.current.curY-ST/2;
        // Lift shadow
        ctx.fillStyle='rgba(0,0,0,0.15)';ctx.beginPath();ctx.ellipse(px+ST/2,py+ST+8,16,6,0,0,Math.PI*2);ctx.fill();
        const frames=ent.fr.d;
        drawSprite(ctx,frames[0],px,py-8,SC);
        // Glow around carried animal
        ctx.strokeStyle='rgba(245,197,66,0.5)';ctx.lineWidth=2;
        ctx.strokeRect(px-3,py-10,ST+6,ST+12);
      }
    }

    // ── PARTICLES ──
    ptcls.current=ptcls.current.filter(p=>p.life>0);
    ptcls.current.forEach(p=>{p.update(dt);ctx.globalAlpha=Math.max(0,p.life);
      const colors={clean:'#64B4F0',feed:'#D4943C',walk:'#5AAF5E',heal:'#9B72CF',train:'#FFB300',pet:'#E88888',social:'#FFD93D',fight:'#E54D42'};
      ctx.fillStyle=p.color||colors[p.type]||'#F5C542';ctx.fillRect(p.x-2*p.s,p.y-2*p.s,4*p.s,4*p.s);ctx.globalAlpha=1;});

    // ── WEATHER VISUALS ──
    if(isRain||weatherId==='stormy'){
      ctx.strokeStyle=weatherId==='stormy'?'rgba(80,120,180,0.4)':'rgba(120,170,220,0.3)';ctx.lineWidth=weatherId==='stormy'?1.5:1;
      wtr.current.forEach(d=>{d.update();ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(d.x+2,d.y+d.len);ctx.stroke();});
      // Puddles
      if(weatherId==='stormy'){for(let i=0;i<5;i++){ctx.fillStyle='rgba(100,160,220,0.12)';ctx.beginPath();ctx.ellipse((3+i*5)*ST,12.8*ST,ST*0.6,ST*0.2,0,0,Math.PI*2);ctx.fill();}}
    }
    if(isSnow){
      // Snowflakes
      for(let i=0;i<40;i++){
        const sx=(Math.sin(ts/2000+i*7)*0.5+0.5)*cw;
        const sy=((ts/3000+i*0.03)%1)*ch;
        ctx.fillStyle='rgba(255,255,255,0.7)';ctx.beginPath();ctx.arc(sx,sy,2+Math.sin(i)*1,0,Math.PI*2);ctx.fill();
      }
      // Snow cover on ground
      ctx.fillStyle='rgba(240,245,255,0.25)';ctx.fillRect(0,ch*0.55,cw,ch*0.45);
    }
    if(isHot){
      // Heat shimmer
      ctx.fillStyle=`rgba(255,140,60,${0.04+Math.sin(ts/1000)*0.02})`;ctx.fillRect(0,0,cw,ch);
      // Heat waves
      for(let i=0;i<3;i++){
        const hy=ch*0.4+i*ch*0.15+Math.sin(ts/500+i)*5;
        ctx.strokeStyle='rgba(255,180,100,0.08)';ctx.lineWidth=3;
        ctx.beginPath();for(let x=0;x<cw;x+=10)ctx.lineTo(x,hy+Math.sin(x/30+ts/300)*4);ctx.stroke();
      }
    }
    if(isNight){ctx.fillStyle='rgba(15,15,45,0.32)';ctx.fillRect(0,0,cw,ch);
      // Lit windows
      [[11,5],[11,8],[28,5],[28,8],[15,3],[21,3]].forEach(([wx,wy])=>{ctx.fillStyle='rgba(255,220,120,0.18)';ctx.fillRect(wx*ST+4,wy*ST+4,ST-8,ST-8);});
      // Stars
      for(let i=0;i<15;i++){const sx=(i*137%MW)*ST,sy=(i*79%6)*ST;ctx.fillStyle=`rgba(255,255,200,${0.3+Math.sin(ts/800+i)*0.2})`;ctx.fillRect(sx+8,sy+8,2,2);}
    }
    else if(isSunset){ctx.fillStyle='rgba(255,140,60,0.07)';ctx.fillRect(0,0,cw,ch);}

    // Weather icon top-left
    drawSprite(ctx,isRain||weatherId==='stormy'?ICO_RAIN:isSnow?ICO_MOON:isNight?ICO_MOON:ICO_SUN,6,6,2.5);
    
    

    // ── SEASON PARTICLES ──
    if(season.bg){ctx.fillStyle=season.bg;ctx.fillRect(0,0,cw,ch);}
    // Season particles
    if(seasonId==='spring'){for(let i=0;i<12;i++){const px=(Math.sin(ts/3000+i*5)*0.5+0.5)*cw,py=((ts/4000+i*0.08)%1)*ch;ctx.fillStyle='rgba(255,183,197,0.5)';ctx.beginPath();ctx.ellipse(px,py,3,2,ts/500+i,0,Math.PI*2);ctx.fill();}}
    if(seasonId==='autumn'){for(let i=0;i<10;i++){const px=(Math.sin(ts/2500+i*7)*0.5+0.5)*cw,py=((ts/3500+i*0.09)%1)*ch;ctx.fillStyle=['#E87040','#D4943C','#C06030'][i%3];ctx.beginPath();ctx.ellipse(px,py,4,2,ts/400+i*2,0,Math.PI*2);ctx.fill();}}
    if(seasonId==='winter'){for(let i=0;i<20;i++){const px=(Math.sin(ts/4000+i*3)*0.5+0.5)*cw,py=((ts/5000+i*0.05)%1)*ch;ctx.fillStyle='rgba(255,255,255,0.6)';ctx.beginPath();ctx.arc(px,py,1.5+Math.sin(i)*0.5,0,Math.PI*2);ctx.fill();}}
    if(seasonId==='spring'){for(let i=0;i<12;i++){const px=(Math.sin(ts/3000+i*5)*0.5+0.5)*cw,py=((ts/8000+i*0.07)%1.2)*ch;ctx.fillStyle=i%3===0?'#FFB0C0':'#FFC0D0';ctx.beginPath();ctx.ellipse(px,py,3,2,ts/1000+i,0,Math.PI*2);ctx.fill();}}
    if(seasonId==='autumn'){for(let i=0;i<8;i++){const px=(Math.sin(ts/4000+i*4)*0.5+0.5)*cw,py=((ts/6000+i*0.08)%1.2)*ch;ctx.fillStyle=i%2===0?'#D07030':'#E09040';ctx.beginPath();ctx.ellipse(px,py,4,2,ts/800+i*2,0,Math.PI*2);ctx.fill();}}

    // ── VOLUNTEER NPCs (small pixel people on path) ──
    const volColors={feeder:'#E8734A',cleaner:'#6AAED6',walker:'#6BBF6B',medic:'#A080C8'};
    volunteers.forEach((vId,vi)=>{
      const vol=VOLUNTEERS.find(v=>v.id===vId);if(!vol)return;
      // Stay on main path, gentle walk
      const vx=(14+vi*3+Math.sin(ts/3000+vi*5)*1)*ST;
      const vy=13*ST;
      const legOff=Math.sin(ts/250+vi)*2;
      // Tiny person: 6px wide
      ctx.fillStyle='#F0C8A0';ctx.fillRect(vx+2,vy,6,6); // head
      ctx.fillStyle=volColors[vId];ctx.fillRect(vx+1,vy+6,8,8); // shirt
      ctx.fillStyle='#5A5060';ctx.fillRect(vx+2,vy+14,3,4+legOff);ctx.fillRect(vx+6,vy+14,3,4-legOff); // legs
      // Tool icon (tiny)
      const toolIcon=vol.action==='feed'?ICO_BOWL:vol.action==='clean'?ICO_DROP:vol.action==='walk'?ICO_LEAF:ICO_PILL;
      drawSprite(ctx,toolIcon,vx,vy-10,1);
    });

    // ── CHALLENGE BOARD (at entrance) ──
    if(challenges?.challenges){
      const bx=16*ST,by=11.5*ST;
      // Board background
      ctx.fillStyle='#8B6F47';ctx.fillRect(bx,by-ST*1.8,ST*2,ST*2.2);
      ctx.fillStyle='#F5ECD8';ctx.fillRect(bx+3,by-ST*1.8+3,ST*2-6,ST*2.2-6);
      // Posts
      ctx.fillStyle='#6B5030';ctx.fillRect(bx+4,by+ST*0.3,4,ST*0.6);ctx.fillRect(bx+ST*2-8,by+ST*0.3,4,ST*0.6);
      // Title
      drawSprite(ctx,ICO_STAR,bx+ST/2-4,by-ST*1.6,2);
      drawSprite(ctx,ICO_STAR,bx+ST+ST/2-4,by-ST*1.6,2);
      // Tasks
      challenges.challenges.forEach((c,i)=>{
        const ty=by-ST*1.2+i*ST*0.55;
        const icon=c.icon==='bowl'?ICO_BOWL:c.icon==='drop'?ICO_DROP:c.icon==='pill'?ICO_PILL:c.icon==='leaf'?ICO_LEAF:c.icon==='cap'?ICO_CAP:c.icon==='heart'?ICO_HEART:c.icon==='home'?ICO_HOME:c.icon==='paw'?ICO_PAW:ICO_STAR;
        drawSprite(ctx,icon,bx+5,ty,1.2);
        // Progress dots
        for(let d=0;d<c.target;d++){
          ctx.fillStyle=d<c.progress?'#6BBF6B':'rgba(0,0,0,0.1)';
          ctx.beginPath();ctx.arc(bx+22+d*6,ty+5,2.5,0,Math.PI*2);ctx.fill();
        }
        // Checkmark if done
        if(c.completed){
          drawSprite(ctx,ICO_STAR,bx+ST*2-16,ty-1,1.5);
        }
      });
    }

    // ── EMERGENCY VISUAL EFFECTS ──
    if(emergency&&(gs?.day||1)<=emergency.deadline){
      // Red pulsing border
      const pulse=0.15+Math.sin(ts/300)*0.08;
      ctx.strokeStyle=`rgba(200,112,96,${pulse})`;ctx.lineWidth=3;
      ctx.strokeRect(2,2,cw-4,ch-4);
      // Warning icon flashing
      if(Math.sin(ts/400)>0){
        drawSprite(ctx,ICO_EXCLAM,cw-30,6,3);
      }
      // Emergency banner at top
      ctx.fillStyle=`rgba(200,112,96,${0.7+Math.sin(ts/200)*0.1})`;
      ctx.fillRect(cw/2-80,2,160,16);
      
      drawSprite(ctx,ICO_EXCLAM,cw/2-10,4,2.5);
    }

    // ── COMMUNITY EVENT BANNER ──
    if(communityEvt){
      ctx.fillStyle='rgba(107,191,107,0.8)';ctx.fillRect(cw/2-90,2,180,16);
      
      drawSprite(ctx,ICO_MUSIC,cw/2-10,4,2.5);
    }

    raf.current=requestAnimationFrame(loop);
  },[cw,ch,gs,hover,selectedTool,adopters]);

  // ── DRAW ANIMAL HELPER ──
  function drawAnimal(ctx,ent,ts,dt){
    // Growth stage scaling
    const stage=getGrowthStage(ent.data.days_in_shelter||0,ent.data.age);
    const scaleMap={baby:0.7,young:0.9,adult:1.0,senior:0.95};
    const growthScale=scaleMap[stage]||1.0;
    const spriteSize=AS*growthScale; // AS=2 for 24x24 sprites

    const px=Math.round(ent.x*ST),py=Math.round(ent.y*ST);
    const offsetY=Math.round((1-growthScale)*AT*AS*0.5); // keep feet on ground
    const frames=ent.fr[ent.dir]||ent.fr.d;
    const fr=ent.st==='idle'&&!ent.socialState?frames[0]:frames[ent.fi];
    const flip=ent.dir==='r';

    // Shadow (scaled)
    ctx.fillStyle='rgba(0,0,0,0.1)';ctx.beginPath();ctx.ellipse(px+ST/2,py+ST-2,14*growthScale,5*growthScale,0,0,Math.PI*2);ctx.fill();
    if(!ent.petTimer||ent.petTimer<=0){const cb=ent.clickBounce>0?Math.sin(ent.clickBounce/600*Math.PI*4)*5*(ent.clickBounce/600):0;drawSprite(ctx,fr,px+(ST-AT*spriteSize)/2,py-6+offsetY-Math.abs(cb),spriteSize,flip);}
    // Baby bow / Senior glasses
    if(stage==='baby'){ctx.fillStyle='#FF8ED4';ctx.beginPath();ctx.arc(px+ST/2+8*growthScale,py-2+offsetY,4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#E070B0';ctx.beginPath();ctx.arc(px+ST/2+8*growthScale,py-2+offsetY,2,0,Math.PI*2);ctx.fill();}
    if(stage==='senior'){ctx.strokeStyle='#6070A0';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(px+ST/2-5,py+4+offsetY,4,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(px+ST/2+7,py+4+offsetY,4,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(px+ST/2-1,py+4+offsetY);ctx.lineTo(px+ST/2+3,py+4+offsetY);ctx.stroke();}

    // ── SOCIAL EFFECTS ──
    if(ent.socialState==='playing'&&ent.socialTarget){
      const bob=Math.sin(ts/300)*3;
      drawSprite(ctx,ICO_MUSIC,px+ST-2,py-16+bob,1.5);
      // Play particles
      if(Math.random()<0.05)ptcls.current.push(new Ptcl(px+ST/2,py,'social','#FFD93D'));
    }
    if(ent.socialState==='fighting'){
      const shake=Math.sin(ts/50)*3;
      drawSprite(ctx,ICO_EXCLAM,px+ST-2+shake,py-18,1.8);
      if(Math.random()<0.08)ptcls.current.push(new Ptcl(px+ST/2,py,'fight','#E54D42'));
      // Impact stars
      ctx.fillStyle='#FFD93D';for(let i=0;i<2;i++){
        const sx=px+ST/2+Math.cos(ts/100+i*3)*10,sy=py+Math.sin(ts/100+i*3)*8;
        ctx.fillRect(sx-1,sy-1,3,3);
      }
    }
    if(ent.socialState==='friendly'){
      const bob=Math.sin(ts/400)*2;
      drawSprite(ctx,ICO_HEART,px+ST/2-6,py-20+bob,1.5);
      // Friendship sparkles
      const fs=ent.friendships[ent.socialTarget?.id]||0;
      if(fs>2)drawSprite(ctx,ICO_STAR,px+ST,py-14,1.2);
    }

    // ── THOUGHT BUBBLE ──
    const mood=ent.getMood();
    if(mood&&!ent.actionFx&&!ent.socialState){
      const bob=Math.sin(ts/400)*3,bx=px+ST/2,by=py-26+bob;
      ctx.fillStyle='rgba(255,255,255,0.92)';ctx.beginPath();ctx.ellipse(bx,by,13,11,0,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='rgba(0,0,0,0.1)';ctx.lineWidth=1;ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,0.8)';ctx.beginPath();ctx.arc(bx-4,by+11,3,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.arc(bx-7,by+15,2,0,Math.PI*2);ctx.fill();
      drawSprite(ctx,mood.i,bx-8,by-8,2);
    }

    // ZZZ / Happy
    if(ent.st==='idle'&&!ent.actionFx&&!ent.socialState&&ent.mt>3000)drawSprite(ctx,ICO_ZZZ,px+ST-2,py-16+Math.sin(ts/600)*3,1.5);
    if(ent.data.happiness>75&&!ent.actionFx&&!ent.socialState&&Math.sin(ts/2000+ent.id)>.7)drawSprite(ctx,ICO_HEART,px+ST-2,py-14,1.5);

    // Pet response
    if(ent.petTimer>0){const p=ent.petTimer/800;
      // Bounce animal
      const bounce=Math.sin(p*Math.PI*3)*4*p;
      // Hearts float up
      for(let i=0;i<3;i++){ctx.globalAlpha=Math.max(0,p);drawSprite(ctx,ICO_HEART,px+ST/2+Math.sin(ts/200+i*1.3)*16-6,py-10-(1-p)*30-i*10,1.5);ctx.globalAlpha=1;}
      // Sparkles
      drawSprite(ctx,ICO_SPARKLE,px+Math.sin(ts/150)*12,py-8-(1-p)*15,1.2*p);
      // Apply bounce offset to sprite
      drawSprite(ctx,fr,px+(ST-AT*spriteSize)/2,py-6+offsetY-bounce,spriteSize,flip);
    } // end pet bounce

    // Action FX
    if(ent.actionFx){
      const prog=ent.actionFx.t/2500,fx=ent.actionFx.type;
      if(fx==='clean')for(let i=0;i<4;i++)drawSprite(ctx,ICO_BUBBLE,px+ST/2+Math.sin(ts/300+i*1.5)*18-8,py-prog*35-i*10,1.8);
      if(fx==='feed'){drawSprite(ctx,ICO_BONE,px+ST/2-8,py-18-Math.abs(Math.sin(ts/200))*12,2);drawSprite(ctx,ICO_MUSIC,px+ST,py-24-prog*15,1.5);}
      if(fx==='walk')for(let i=0;i<5;i++){ctx.globalAlpha=.4-i*.07;drawSprite(ctx,ICO_PAW,px+ST/2-i*14-6,py+ST+2+(i%2)*6-4,1.2);ctx.globalAlpha=1;}
      if(fx==='heal')for(let i=0;i<5;i++){const a=ts/500+i*Math.PI*2/5,r=22+Math.sin(ts/300)*5;drawSprite(ctx,ICO_SPARKLE,px+ST/2+Math.cos(a)*r-6,py+ST/4+Math.sin(a)*r*.6-6,1.5);}
      if(fx==='train')for(let i=0;i<4;i++){const sy=py-20-prog*35-i*10;if(sy>py-60)drawSprite(ctx,ICO_STAR,px+ST/2+Math.sin(ts/200+i*1.5)*20-6,sy,2);}
    }

    // Hover
    if(hover===ent.id&&!drag.current?.isDragging){
      ctx.strokeStyle='#F5C542';ctx.lineWidth=2;ctx.strokeRect(px-2,py-8,ST+4,ST+10);
      ctx.font='bold 10px Quicksand';const tw=ctx.measureText(ent.name).width;
      ctx.fillStyle='rgba(255,248,231,0.92)';ctx.fillRect(px+ST/2-tw/2-5,py+ST+4,tw+10,15);
      ctx.fillStyle='#5A4030';ctx.textAlign='center';ctx.fillText(ent.name,px+ST/2,py+ST+15);
      // Friendship indicators
      const fKeys=Object.keys(ent.friendships).filter(k=>ent.friendships[k]>1);
      if(fKeys.length>0){
        ctx.fillStyle='rgba(255,248,231,0.85)';ctx.fillRect(px+ST/2-30,py+ST+20,60,12);
        ctx.font='7px Quicksand';ctx.fillStyle='#E8668A';ctx.fillText(`${fKeys.length} friend${fKeys.length>1?'s':''}`,px+ST/2,py+ST+29);
      }
    }
  }

  // ═══ MOUSE HANDLERS ═══
  const toWorld=(e)=>{
    if(!ref.current)return{x:0,y:0};
    const r=ref.current.getBoundingClientRect();
    let cx,cy;
    if(e.touches&&e.touches.length>0){cx=e.touches[0].clientX;cy=e.touches[0].clientY;}
    else if(e.changedTouches&&e.changedTouches.length>0){cx=e.changedTouches[0].clientX;cy=e.changedTouches[0].clientY;}
    else{cx=e.clientX;cy=e.clientY;}
    return{x:(cx-r.left)*(cw/r.width),y:(cy-r.top)*(ch/r.height)};
  };
  const getEntAt=(mx,my)=>{
    let best=null,bestDist=Infinity;
    for(const e of ents.current){
      const px=e.x*ST+ST/2,py=e.y*ST+ST/2;
      const d=Math.hypot(mx-px,my-py);
      if(d<ST*1.8&&d<bestDist){best=e;bestDist=d;}
    }
    return best;
  };
  const getZoneAt=(mx,my)=>ZONES.find(z=>mx>=z.x1*ST&&mx<=(z.x2+1)*ST&&my>=z.y1*ST&&my<=(z.y2+1)*ST);
  const getNPCAt=(mx,my)=>npcs.current.find(n=>Math.hypot(mx-n.x*ST-ST/2,my-n.y*ST-ST/2)<ST*1.5);

  // Item-specific drop targets (pixel positions mapped to scene IDs)
  const getItemAt=(mx,my)=>{
    const items=[
      // Clinic items
      {x:21,y:2,sceneId:'exam_table',req:'clinic_table'},
      {x:24,y:1.7,sceneId:'xray',req:'clinic_xray'},
      {x:22,y:2.6,sceneId:'recovery_beds',req:'clinic_recovery'},
      // Grooming
      {x:4,y:8.5,sceneId:'spa_pool',req:'groom_spa'},
      {x:2.5,y:7,sceneId:'shower',req:'groom_shower'},
      // Playground
      {x:5,y:17,sceneId:'tunnel',req:'play_tunnel'},
      {x:1.5,y:15,sceneId:'cat_tower',req:'play_tower'},
      {x:2.5,y:16,sceneId:'swing',req:'play_swing'},
      // Training
      {x:5.5,y:2,sceneId:'hoop',req:'train_hoop'},
      {x:3,y:2.5,sceneId:'ramp',req:'train_ramp'},
      {x:4,y:1.3,sceneId:'stage',req:'train_stage'},
      // Kitchen
      {x:21,y:9,sceneId:'fountain',req:'kit_fountain'},
      {x:22,y:5.5,sceneId:'chef_station',req:'kit_chef'},
      // Garden
      {x:24,y:17,sceneId:'koi_pond',req:'garden_pond'},
      {x:22,y:17,sceneId:'gazebo',req:'garden_gazebo'},
    ];
    for(const it of items){
      if(hasItem(it.req)&&Math.hypot(mx-it.x*ST-ST/2,my-it.y*ST-ST/2)<ST*1.5)return it;
    }
    return null;
  };

  const onMouseDown=useCallback(e=>{
    const{x,y}=toWorld(e);
    const ent=getEntAt(x,y);
    if(ent){
      drag.current={entId:ent.id,startX:x,startY:y,curX:x,curY:y,isDragging:false,startTime:Date.now()};
    }
  },[cw,ch]);

  const onMouseMove=useCallback(e=>{
    const{x,y}=toWorld(e);
    mousePos.current={x,y};
    if(drag.current&&!drag.current.isDragging){
      drag.current.curX=x;drag.current.curY=y;
      const dist=Math.hypot(x-drag.current.startX,y-drag.current.startY);
      const elapsed=Date.now()-drag.current.startTime;
      if(dist>12&&elapsed>100){
        drag.current.isDragging=true;
        const ent=ents.current.find(en=>en.id===drag.current.entId);
        if(ent){ent.st='dragged';ent.outOfPen=true;}
      }
    }else if(drag.current?.isDragging){
      drag.current.curX=x;drag.current.curY=y;
    }
    const ent=getEntAt(x,y);setHover(ent?.id||null);
  },[cw,ch]);

  const onMouseUp=useCallback(e=>{
    const{x,y}=toWorld(e);
    if(drag.current){
      if(drag.current.isDragging){
        // DRAG-DROP
        const ent=ents.current.find(en=>en.id===drag.current.entId);
        if(ent){
          ent.st='idle';
          // Check item drop (opens scene)
          const item=getItemAt(x,y);
          if(item){
            onOpenScene?.(ent.data,item.sceneId);
            ent.returnToPen();
          }
          // Check zone drop (basic action)
          const zone=!item&&getZoneAt(x,y);
          if(zone&&zone.action&&(!zone.req||hasItem(zone.req))){
            onAction?.(ent.data.id,zone.action);
            ent.triggerAction(zone.action);
          }
          // Garden: return animal but don't trigger action
          if(zone&&!zone.action){ent.returnToPen();}
          // Check NPC drop (adoption)
          const npc=!item&&!zone&&getNPCAt(x,y);
          if(npc&&npc.data){
            onAdoptDrop?.(ent.data,npc.data);
            npc.matchedAnimal=ent.id;npc.timer=Math.min(npc.timer,3000);
          }
          if(!item&&!zone&&!npc)ent.returnToPen();
        }
      }else{
        // SIMPLE CLICK
        const ent=ents.current.find(en=>en.id===drag.current.entId);
        if(ent){
          if(selectedTool&&selectedTool!=='pet'){
            onAction?.(ent.data.id,selectedTool);
            // Show particles + bounce animation
            ent.clickBounce=600;
            for(let i=0;i<6;i++)ptcls.current.push(new Ptcl(ent.x*ST+ST/2,ent.y*ST,selectedTool));
          }else if(selectedTool==='pet'){
            ent.petTimer=800;
            for(let i=0;i<3;i++)ptcls.current.push(new Ptcl(ent.x*ST+ST/2,ent.y*ST,'pet'));
          }else{
            // OPEN PANEL
            onAnimalClick?.(ent.data);
          }
        }
      }
      drag.current=null;
      return;
    }
    // Fallback: click on animal without mouseDown hit
    const ent=getEntAt(x,y);
    if(ent){
      onAnimalClick?.(ent.data);
    }
  },[cw,ch,gs,selectedTool,onAnimalClick,onAction,onAdoptDrop]);

  useEffect(()=>{raf.current=requestAnimationFrame(loop);return()=>{if(raf.current)cancelAnimationFrame(raf.current);};},[loop]);

  // ═══ CANVAS SIZING — fill entire container ═══
  const wrapRef=useRef(null);

  return <div ref={wrapRef} className="cw">
    <canvas ref={ref} width={cw} height={ch}
      onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp}
      onTouchStart={e=>{e.preventDefault();onMouseDown(e);}} onTouchMove={e=>{e.preventDefault();onMouseMove(e);}} onTouchEnd={e=>{e.preventDefault();onMouseUp(e);}}
      onMouseLeave={()=>{drag.current=null;}}
      className="game-canvas"
      style={{touchAction:'none',cursor:drag.current?.isDragging?'grabbing':hover?'pointer':'default'}}
    />
  </div>;
}
