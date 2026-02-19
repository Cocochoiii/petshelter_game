const B='/api';
async function req(p,o={}){
  try{const r=await fetch(B+p,{headers:{'Content-Type':'application/json'},...o});const d=await r.json();if(!r.ok)throw new Error(d.error||'Error');return d;}
  catch(e){if(e.message)throw e;throw new Error('Network error');}
}
export const api={
  getState:()=>req('/game/state'),
  setName:n=>req('/game/name',{method:'POST',body:JSON.stringify({name:n})}),
  nextDay:(volunteers=[],gardenLevel=0)=>req('/game/next-day',{method:'POST',body:JSON.stringify({volunteers,gardenLevel})}),
  resetGame:()=>req('/game/reset',{method:'POST'}),
  clean:(id,free)=>req(`/animals/${id}/clean`,{method:'POST',body:JSON.stringify({free})}),
  walk:(id,free)=>req(`/animals/${id}/walk`,{method:'POST',body:JSON.stringify({free})}),
  play:id=>req(`/animals/${id}/play`,{method:'POST'}),
  feed:(id,free)=>req(`/animals/${id}/feed`,{method:'POST',body:JSON.stringify({free})}),
  heal:(id,free)=>req(`/animals/${id}/heal`,{method:'POST',body:JSON.stringify({free})}),
  train:(id,free)=>req(`/animals/${id}/train`,{method:'POST',body:JSON.stringify({free})}),
  adopt:(id,aid)=>req(`/animals/${id}/adopt`,{method:'POST',body:JSON.stringify({adopterId:aid})}),
  rescue:(data)=>req('/animals/rescue',{method:'POST',body:JSON.stringify(data)}),
  addAdopter:(data)=>req('/game/add-adopter',{method:'POST',body:JSON.stringify(data)}),
  getUpgrades:()=>req('/shelter/upgrades'),
  buyUpgrade:id=>req(`/shelter/upgrade/${id}`,{method:'POST'}),
  spendCoins:amount=>req('/shelter/spend-coins',{method:'POST',body:JSON.stringify({amount})}),
};
