// PET PARADISE — PIXEL ART v3 — Cute Chibi Style 24x24
export function ps(str, pal) {
  return str.trim().split('\n').map(r => [...r.trim()].map(c => pal[c] || null));
}
export function drawSprite(ctx, spr, x, y, sc = 3, flip = false) {
  if (!spr) return;
  for (let r = 0; r < spr.length; r++)
    for (let c = 0; c < (spr[r]?.length||0); c++) {
      const col = spr[r][c]; if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(flip ? x+(spr[r].length-1-c)*sc : x+c*sc, y+r*sc, sc, sc);
    }
}
export function spriteToURL(spr, sc=5) {
  if (!spr) return '';
  const h=spr.length, w=spr[0]?.length||0, c=document.createElement('canvas');
  c.width=w*sc; c.height=h*sc;
  const x=c.getContext('2d'); x.imageSmoothingEnabled=false;
  drawSprite(x, spr, 0, 0, sc);
  return c.toDataURL();
}

// Tiles
const T={'.':null,'g':'#82D082','G':'#96E096','h':'#74C874','H':'#64B864','p':'#E4CCA8','P':'#D8BC98','Q':'#B89870','w':'#F5E8D4','W':'#ECD8BC','x':'#C4B090','r':'#C87060','R':'#B05848','S':'#982820','f':'#FAF2E0','F':'#F0E0CC','J':'#C8B8A0','b':'#88C8E8','B':'#70B8D8','v':'#60A8C8','d':'#8B6340','D':'#704E2E','e':'#5A3A1A','n':'#4A8B3A','N':'#3A7A2A','y':'#FFD93D','o':'#FF6B6B','i':'#FF8ED4'};
export const GRASS=ps(`gGghgGgGghgGgGgg\nGgGgggGggGgggGgG\ngghggGghgggGgghg\nGgGgGgggGgGgGgGg\nggghgGgGghggghgG\nGgGgggGgggGgGggg\nghgGghggGghgGghg\ngGggGgGgggGgGgGg\nGghggghgGghggghg\nggGgGgGgggGgGgGg\nghggghgGghgGghgg\nGgGgGgggGgggGgGg\ngghgGghggghgGghg\nGgGgggGgGgGgggGg\nghggGghgghggGghg\ngGgGgggGgGgGgGgg`,T);
export const GRASS_F=ps(`gGghgGgGghgGgGgg\nGgoggggGggGgggGgG\ngghggGghgggiggghg\nGgGgGgggGgGgGgGg\nggghgGgiighggghgG\nGgGgggGgggGgGggg\nghgGghggoghgGghg\ngGggGgGgggGgGgGg\nGghggghgGghioghg\nggGgGgGgggGgGgGg\nghggghgGghgGyhgg\nGgGgGgggygggGgGg\ngghgGghoighgGghg\nGgGgggGgGgigggGg\nghggGghgghggGghg\ngGgGgggGgGgGgGgg`,T);
export const PATH_T=ps(`pPQpPpQpPpQpPpQp\nPpppPpppPpppPppp\nQpPpQpPpQpPpQpPp\nppppppPpppPpppPp\npPpQpppQpppQpPpQ\nPpppPpppPpppPppp\nQpPpQpPpQpPpQpPp\npPpppPpppPpppPpp\nPpQppppQpppQpPpQ\nppppPpppPpppPppp\nQpPpQpPpQpPpQpPp\npPpppPpppPpppPpp\nPpQpPpQpppQpPpQp\nppppppPpppPpppPp\nQpPpQpPpQpPpQpPp\npPpppPpppPpppPpp`,T);
export const WALL_T=ps(`wwWxwwWxwwWxwwWx\nwwwwwwwwwwwwwwww\nWxWxWxWxWxWxWxWx\nwwwwWxwwwwWxwwww\nwwwwwwwwwwwwwwww\nWxWxWxWxWxWxWxWx\nwWxwwwWxwwwWxwww\nwwwwwwwwwwwwwwww\nWxWxWxWxWxWxWxWx\nwwwwWxwwwwWxwwww\nwwwwwwwwwwwwwwww\nWxWxWxWxWxWxWxWx\nwWxwwwWxwwwWxwww\nwwwwwwwwwwwwwwww\nWxWxWxWxWxWxWxWx\nwwwwWxwwwwWxwwww`,T);
export const FLOOR_T=ps(`fFJfFJfFJfFJfFJf\nFfffFfffFfffFfff\nJfFJfFJfFJfFJfFJ\nffffFfffFfffFfff\nfFJfffJfffJfFfJf\nFfffFfffFfffFfff\nJfFJfFJfFJfFJfFJ\nfFfffFfffFfffFff\nFfJfffJfffJfFfJf\nffffFfffFfffFfff\nJfFJfFJfFJfFJfFJ\nfFfffFfffFfffFff\nFfJfFfJfffJfFfJf\nffffFfffFfffFfff\nJfFJfFJfFJfFJfFJ\nfFfffFfffFfffFff`,T);
export const ROOF_T=ps(`rRSrRSrRSrRSrRSr\nRrrrRrrrRrrrRrrr\nSrRSrRSrRSrRSrRS\nrrrrRrrrRrrrRrrr\nrRSrrrSrrrSrRrSr\nRrrrRrrrRrrrRrrr\nSrRSrRSrRSrRSrRS\nrRrrrRrrrRrrrRrr\nRrSrrrSrrrSrRrSr\nrrrrRrrrRrrrRrrr\nSrRSrRSrRSrRSrRS\nrRrrrRrrrRrrrRrr\nRrSrRrSrrrSrRrSr\nrrrrRrrrRrrrRrrr\nSrRSrRSrRSrRSrRS\nrRrrrRrrrRrrrRrr`,T);
export const WATER_T=ps(`bBvbBbvbBbvbBbvb\nBbbbBbbbBbbbBbbb\nvbBvbBvbBvbBvbBv\nbbbbBbbbBbbbBbbb\nbBvbbbvbbbvbBbvb\nBbbbBbbbBbbbBbbb\nvbBvbBvbBvbBvbBv\nbBbbbBbbbBbbbBbb\nBbvbbbvbbbvbBbvb\nbbbbBbbbBbbbBbbb\nvbBvbBvbBvbBvbBv\nbBbbbBbbbBbbbBbb\nBbvbBbvbbbvbBbvb\nbbbbBbbbBbbbBbbb\nvbBvbBvbBvbBvbBv\nbBbbbBbbbBbbbBbb`,T);
export function getTile(t){switch(t){case'p':return PATH_T;case'w':return WALL_T;case'f':return FLOOR_T;case'r':return ROOF_T;case'W':return WATER_T;case'F':return GRASS_F;default:return GRASS;}}

// Icons 8x8
const I={'.':null,'r':'#E05050','R':'#C03838','y':'#FFD93D','Y':'#DAB830','b':'#5BA4E5','B':'#4888C0','g':'#5CB85C','G':'#44A044','w':'#F5F0EB','W':'#E0DAD0','k':'#8B6F47','K':'#6B5030','n':'#2D1810','p':'#E88888','P':'#D07070','c':'#C8C8C8','C':'#A0A0A0','o':'#FF8A65','O':'#E06A45','f':'#F0DFC0','F':'#D4C8A8','m':'#CE93D8','M':'#A870B8','e':'#1A1A1A','t':'#8B6340'};
export const ICO_COIN=ps(`..yyyy..\n.yYYYYy.\nyYYyyYYy\nyYynnyYy\nyYynnyYy\nyYYyyYYy\n.yYYYYy.\n..yyyy..`,I);
export const ICO_STAR=ps(`...yy...\n..yyyy..\n.yyyyyy.\nyyyyyyyy\n.yyyyyy.\n..yyyy..\n.yy..yy.\n........`,I);
export const ICO_HEART=ps(`........\n.rr..rr.\nrrrrrrrr\nrrrrrrrr\n.rrrrrr.\n..rrrr..\n...rr...\n........`,I);
export const ICO_PAW=ps(`..nn.nn.\n..nn.nn.\nnn....nn\nnnnnnnn.\n.nnnnn..\n........\n........\n........`,{...I,'n':'#8B6340'});
export const ICO_HOME=ps(`.rrrrrr.\nrrrrrrRr\nrr.rr.rr\nwwwwwwww\nww.ww.ww\nwwdddwww\nwwdddwww\nwwdddwww`,{...I,'d':'#8B6340','r':'#C87060','R':'#B05848'});
export const ICO_HAMMER=ps(`......kk\n.....kkk\n..cc.kk.\n.cccc...\ncccc....\nccc.....\ncc......\nc.......`,{...I,'k':'#8B6F47','c':'#C0C0C0'});
export const ICO_SCROLL=ps(`.ffffff.\nf......f\nfffffffF\nf......f\nf......f\nfffffffF\nf......f\n.ffffff.`,{...I,'F':'#C8B8A0'});
export const ICO_DROP=ps(`...bb...\n..bbbb..\n.bbBBbb.\nbbBBBBbb\nbbBBBBbb\n.bbBBbb.\n..bbbb..\n...bb...`,{...I,'B':'#80C0E0'});
export const ICO_SUN=ps(`.y.yy.y.\n..yyyy..\nyyyyyyyy\nyyyyyyyy\nyyyyyyyy\nyyyyyyyy\n..yyyy..\n.y.yy.y.`,I);
export const ICO_MOON=ps(`...yyy..\n..yyyyy.\n.yyyyyy.\nyyyy....\nyyyy....\n.yyyyyy.\n..yyyyy.\n...yyy..`,{...I,'y':'#F0E8D0'});
export const ICO_RAIN=ps(`..bbbb..\n.bbbbbb.\nbbbbbbbb\n........\n.b..b..b\nb..b..b.\n.b..b..b\n........`,{...I,'b':'#88C8E8'});
export const ICO_LEAF=ps(`......gg\n.....gGg\n....gGgg\n...gGgg.\n..gGgg..\n.gGgg...\ngGgg....\ngg......`,{...I,'G':'#4A9E4A','g':'#5CB85C'});
export const ICO_BONE=ps(`........\n.ww..ww.\nwwwwwwww\n.wwwwww.\n.wwwwww.\nwwwwwwww\n.ww..ww.\n........`,I);
export const ICO_PILL=ps(`....rrrr\n...rrrrr\n..rrrrrr\n.rrrrrrr\nwwwwwww.\nwwwwww..\nwwwww...\nwwww....`,I);
export const ICO_CAP=ps(`..nnnn..\n.nnnnnn.\nnnnnnnnn\n........\n.ffffff.\nffffffff\nffffffff\n........`,{...I,'n':'#2D1810','f':'#FFD93D'});
export const ICO_BOWL=ps(`..rrrr..\n.rOOOOr.\nrOooooOr\nroooooOr\n.rOOOOr.\n..rrrr..\n........\n........`,I);
export const ICO_BUBBLE=ps(`..bbbb..\n.b.w..b.\nb..w...b\nb......b\nb......b\nb......b\n.b....b.\n..bbbb..`,{...I,'b':'#88C8E8','w':'#C0E0F0'});
export const ICO_SPARKLE=ps(`...m....\n..mMm...\n.mMMMm..\nmMMMMMm.\n.mMMMm..\n..mMm...\n...m....\n........`,I);
export const ICO_ZZZ=ps(`........\n..nnnn..\n.....n..\n...nn...\n..n.....\n..nnnn..\n........\n........`,{...I,'n':'#A0A0C0'});
export const ICO_MUSIC=ps(`.....nn.\n.....nfn\n.....nfn\n.....nfn\n.....nfn\n..nn.nfn\n.nffnnfn\n..nn.nn.`,{...I,'f':'#FFD93D'});
export const ICO_EXCLAM=ps(`...rr...\n...rr...\n...rr...\n...rr...\n...rr...\n........\n...rr...\n........`,I);
export const ICO_QUESTION=ps(`..bbbb..\n.bb..bb.\n.....bb.\n...bbb..\n...bb...\n........\n...bb...\n........`,I);
export const ICO_TROPHY=ps(`y..yy..y\nyyyyyyyy\n.yyyyyy.\n..yyyy..\n..yyyy..\n...yy...\n..yyyy..\n.kkkkkk.`,{...I,'k':'#8B6F47'});
export const ICO_CLOCK=ps(`..cccc..\n.cCCCCc.\ncCc..cCc\ncC.n.cCc\ncCcnn.Cc\n.cCCCCc.\n..cccc..\n........`,{...I,'c':'#E8D5B8','C':'#D4C0A0','n':'#2D1810'});
export const FURN_BED=ps(`KKKKKKKK\nKffFFffK\nKfffffFK\nKFfffffK\nKfffffFK\nKffFFffK\nKKKKKKKK\n.KK..KK.`,{...I,'K':'#6B5030','f':'#F0DFC0','F':'#D4C8A8'});
export const FURN_BOWL_F=ICO_BOWL;
export const FURN_BOWL_W=ps(`..bbbb..\n.bBBBBb.\nbBbbbbBb\nbbbbbbBb\n.bBBBBb.\n..bbbb..\n........\n........`,{...I,'B':'#80C0E0'});
export const FURN_BALL=ps(`..rrrr..\n.rrrrrr.\nrrwwrrrr\nrwwrrrrr\nrrrrrrrr\n.rrrrrr.\n..rrrr..\n........`,I);
export const FURN_CONE=ps(`...rr...\n..rrrr..\n..rrrr..\n.rrrrrr.\n.rrrrrr.\nrrrrrrrr\nrrrrrrrr\n........`,I);

// ═══ ANIMALS 24x24 Cute Chibi ═══
// Dog: running pose, big round head, floppy ear, tongue, stubby legs
const DA={'.':null,'o':'#2A1A10','b':'#C8943C','B':'#E8B84C','L':'#F0D070','W':'#FFF','w':'#F5E8D0','E':'#1A1008','H':'#FFF','n':'#2A1810','p':'#F08080','P':'#E06060','k':'#FFB0B0','d':'#8A6420','c':'#D4A850'};
const CA={'.':null,'o':'#3A3040','b':'#9090A8','B':'#A8A8C0','L':'#C0C0D4','W':'#FFF','w':'#E0E0F0','E':'#1A1A20','G':'#50A840','H':'#FFF','n':'#E88888','p':'#FFB8B8','k':'#6A6878','t':'#B0B0C4','I':'#FFD0D0','d':'#5A5868'};
const RA={'.':null,'o':'#6A5040','b':'#E0C8A8','B':'#F0DCC0','L':'#F8E8D4','W':'#FFF','w':'#FFF8F0','E':'#2A1810','H':'#FFF','n':'#E88888','p':'#FFB8B8','P':'#F0A0A0','d':'#B09870','c':'#D8C0A0'};

export const D_D0=ps(`........................\n.......ooooo............\n......oBBBBBo...........\n.....oBBLLBBBo..........\n..oo.oBBLBBBBBo.........\n..obo.oBBBBBBBo.........\n..obbo.oBBBBBo..........\n...obboooBBBBo..........\n.....ooBBBBBBBo.........\n.....oBBHEoBHEoBo.......\n.....oBBEEoBEEoBo.......\n.....oBBBBBBBBBBo.......\n......oBBBBnBBBo........\n......oBBBkppBBo........\n.......ooooooooo........\n......owwwwwwwwo........\n.....oBBBBBBBBBBo.......\n.....oBBBBBBBBBBo.......\n.....oBBwwwwwBBBo.......\n......oBBBBBBBBo........\n......odd..oddo.........\n......odd..oddo.........\n.......oo...oo..........\n........................`,DA);

export const D_D1=ps(`........................\n.......ooooo............\n......oBBBBBo...........\n.....oBBLLBBBo..........\n..oo.oBBLBBBBBo.........\n..obo.oBBBBBBBo.........\n..obbo.oBBBBBo..........\n...obboooBBBBo..........\n.....ooBBBBBBBo.........\n.....oBBHEoBHEoBo.......\n.....oBBEEoBEEoBo.......\n.....oBBBBBBBBBBo.......\n......oBBBBnBBBo........\n......oBBBkpPBBo........\n.......ooooooooo........\n......owwwwwwwwo........\n.....oBBBBBBBBBBo.......\n.....oBBBBBBBBBBo.......\n.....oBBwwwwwBBBo.......\n......oBBBBBBBBo........\n.....odd....oddo........\n......dd.....dd.........\n........................\n........................`,DA);

export const D_L0=ps(`........................\n......ooooo.............\n.....oBBBBBo............\n....oBBBLBBBo...........\n...oBBBBBBBBBo..........\n...oEoBBBBBBBo..........\n...onBBBBBBBBo..........\n...oBBBBBBBBo...........\n....oBBkBBBo............\n....oowwwwoo............\n...oBBBBBBBBo...........\n...oBBBBBBBBo...........\n...oBBwwwBBBo...........\n....oBBBBBBo............\n....oBBBBBo.............\n....oddo.oddo...........\n....oddo.oddo...........\n.....oo...oo............\n........................\n........................\n........................\n........................\n........................\n........................`,DA);

export const D_L1=ps(`........................\n......ooooo.............\n.....oBBBBBo............\n....oBBBLBBBo...........\n...oBBBBBBBBBo..........\n...oEoBBBBBBBo..........\n...onBBBBBBBBo..........\n...oBBBBBBBBo...........\n....oBBkBBBo............\n....oowwwwoo............\n...oBBBBBBBBo...........\n...oBBBBBBBBo...........\n...oBBwwwBBBo...........\n....oBBBBBBo............\n....oBBBBBo.............\n...oddo..oddo...........\n....dd....dd............\n........................\n........................\n........................\n........................\n........................\n........................\n........................`,DA);

export const C_D0=ps(`........................\n..ok..........ko........\n..okk........kko........\n..okkk......kkko........\n...oIkk....kkIo.........\n...oIBkk..kkBIo.........\n....ooBBBBBBoo..........\n...oBBBBBBBBBBo.........\n..oBBBBBBBBBBBBo........\n..oBBHEBBBBHEBBo........\n..oBBEEGBBEEGBBo........\n..oBBBBBBBBBBBBo........\n..oBBBBBnBBBBBo.........\n...oBBBpnnpBBo..........\n...oBBBBBBBBBo..........\n....ooooooooo...........\n...owwwwwwwwwo..........\n..oBBBBBBBBBBBo.........\n..oBBBBBBBBBBBo.........\n..oBBBwwwwBBBBo.........\n...oBBBBBBBBBo..........\n...oodo...odoo..........\n...oodo...odoott........\n.............ottt.......`,CA);

export const C_D1=ps(`........................\n..ok..........ko........\n..okk........kko........\n..okkk......kkko........\n...oIkk....kkIo.........\n...oIBkk..kkBIo.........\n....ooBBBBBBoo..........\n...oBBBBBBBBBBo.........\n..oBBBBBBBBBBBBo........\n..oBBHEBBBBHEBBo........\n..oBBEEGBBEEGBBo........\n..oBBBBBBBBBBBBo........\n..oBBBBBnBBBBBo.........\n...oBBBpnnpBBo..........\n...oBBBBBBBBBo..........\n....ooooooooo...........\n...owwwwwwwwwo..........\n..oBBBBBBBBBBBo.........\n..oBBBBBBBBBBBo.........\n..oBBBwwwwBBBBo.........\n...oBBBBBBBBBo..........\n..oodo.....odoo.........\n...odo.....odo.ott......\n..............ottt......`,CA);

export const R_D0=ps(`....oo......oo..........\n...oPo.....oPo..........\n...oPPo...oPPo..........\n...oPPo...oPPo..........\n...oPPo...oPPo..........\n...obbo...obbo..........\n....obbbbbbbo...........\n...oBBBBBBBBBo..........\n..oBBBBBBBBBBBo.........\n..oBBHEoBBHEoBo.........\n..oBBEEoBBEEoBo.........\n..oBBBBBBBBBBBo.........\n..oBBBBBnBBBBo..........\n...oBBBpnpBBo...........\n...oBBBBBBBBo...........\n....ooooooooo...........\n...owwwwwwwwwo..........\n..oBBBBBBBBBBBo.........\n..oBBBBBBBBBBBo.........\n..oBBwwwwwwBBBo.........\n...oBBBBBBBBBo..........\n...oddo...oddo..........\n...oddo...oddo..........\n........................`,RA);

export const R_D1=ps(`....oo......oo..........\n...oPo.....oPo..........\n...oPPo...oPPo..........\n...oPPo...oPPo..........\n...oPPo...oPPo..........\n...obbo...obbo..........\n....obbbbbbbo...........\n...oBBBBBBBBBo..........\n..oBBBBBBBBBBBo.........\n..oBBHEoBBHEoBo.........\n..oBBEEoBBEEoBo.........\n..oBBBBBBBBBBBo.........\n..oBBBBBnBBBBo..........\n...oBBBpnpBBo...........\n...oBBBBBBBBo...........\n....ooooooooo...........\n...owwwwwwwwwo..........\n..oBBBBBBBBBBBo.........\n..oBBBBBBBBBBBo.........\n..oBBwwwwwwBBBo.........\n...oBBBBBBBBBo..........\n..oddo.....oddo.........\n...ddo.....ddo..........\n........................`,RA);

const VP={'.':null,'o':'#2A2A30','h':'#F0C8A0','s':'#5070B0','S':'#405890','p':'#E4CCA8','l':'#4050A0','e':'#1A1A1A'};
export const NPC_V0=ps(`........oooo............\n.......ohhhhho..........\n......ohhhhhhho.........\n......ohheohheho........\n......ohhhhhhho.........\n.......ohhhhho..........\n......oosssssoo.........\n.....osSSSSSSSso........\n.....osSSSSSSSSso.......\n.....osSSSSSSSso........\n......osSSSSSSo.........\n.......ossssso..........\n......opppppppo.........\n......oppp.pppo.........\n......oppp.pppo.........\n......olll.lllo.........\n......olll.lllo.........\n......olll.lllo.........\n.......ooo.ooo..........\n........................\n........................\n........................\n........................\n........................`,VP);

// ═══ COAT RECOLORING ═══
export const COATS={
  golden:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#D4A040','#EFC060','#F8D880','#A07020','#E0B858']},
  cream:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#E8D8B0','#F5ECD0','#FFF5E0','#C0A880','#E8D0B0']},
  brown:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#7A5533','#9E7650','#B89060','#5A3820','#8E6C4A']},
  black:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#2A2A30','#404048','#505058','#181820','#383840']},
  white:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#F0ECE8','#FFFCF8','#FFFFF8','#D8D4CE','#F0EDE8']},
  shiba:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#D47828','#E89840','#F0B060','#A05818','#D8A048']},
  husky:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#7888A0','#98A8B8','#B0C0D0','#586878','#90A0B0']},
  corgi:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#D08030','#E8A050','#F0B868','#A06020','#D89848']},
  pug:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#D4BC90','#E8D4A8','#F0E0C0','#3A3030','#D0BC98']},
  rottweiler:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#1E1E22','#3A3A40','#505058','#101014','#C89060']},
  spotted:{f:['#C8943C','#E8B84C','#F0D070','#8A6420'],t:['#F0EDE8','#FEFCFA','#FFFFF8','#2A2A2E']},
  tricolor:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#A07030','#C89050','#D8A868','#3A2818','#B08040']},
  shepherd:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#4A3828','#7A5838','#906848','#2A1A10','#D0A060']},
  pomeranian:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#E89040','#FBB868','#FCC878','#C06828','#F0A850']},
  collie:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#1E1E22','#3A3A40','#505058','#101014','#F8F4F0']},
  chocolate:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#6A3828','#884C38','#986048','#482418','#7A4830']},
  steel:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#808890','#98A0A8','#B0B8C0','#606870','#909898']},
  brindle:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#B89068','#D0A880','#E0BC90','#906840','#C0A070']},
  gray:{f:['#9090A8','#A8A8C0','#C0C0D4','#5A5868','#6A6878'],t:['#7888A0','#90A0B8','#A8B8C8','#5A6878','#6A7A8A']},
  orange:{f:['#C8943C','#E8B84C','#F0D070','#8A6420','#D4A850'],t:['#D47028','#F09848','#F8B060','#A85018','#E0A050']},
  'orange-tabby':{f:['#9090A8','#A8A8C0','#C0C0D4','#5A5868','#6A6878'],t:['#CC6A22','#E89040','#F0A858','#984E14','#B86828']},
  siamese:{f:['#9090A8','#A8A8C0','#C0C0D4','#5A5868','#6A6878'],t:['#EDE0CE','#FAF2E8','#FFF8F0','#7A6858','#9A8878']},
  tuxedo:{f:['#9090A8','#A8A8C0','#C0C0D4','#5A5868','#6A6878'],t:['#1E1E22','#383840','#484850','#0E0E12','#282830']},
  calico:{f:['#9090A8','#A8A8C0','#C0C0D4','#5A5868','#6A6878'],t:['#E8C490','#F5DDB0','#FFF0C0','#C0883A','#D8A860']},
  persian:{f:['#9090A8','#A8A8C0','#C0C0D4','#5A5868','#6A6878'],t:['#E8D8C0','#F8ECD8','#FFF8F0','#C8B8A0','#D8C8B8']},
  'black-cat':{f:['#9090A8','#A8A8C0','#C0C0D4','#5A5868','#6A6878'],t:['#1A1A1E','#2A2A30','#3A3A42','#101014','#222228']},
  ginger:{f:['#9090A8','#A8A8C0','#C0C0D4','#5A5868','#6A6878'],t:['#E88030','#F8A050','#FFB868','#C86020','#E09038']},
  'white-cat':{f:['#9090A8','#A8A8C0','#C0C0D4','#5A5868','#6A6878'],t:['#F0ECE8','#FFFCF8','#FFFFF8','#D8D4CE','#E8E4E0']},
  tortie:{f:['#9090A8','#A8A8C0','#C0C0D4','#5A5868','#6A6878'],t:['#8A5030','#B87050','#D08868','#5A3020','#9A6040']},
  cinnamon:{f:['#E0C8A8','#F0DCC0','#F8E8D4','#B09870'],t:['#A06828','#C08840','#D8A058','#7A4C18']},
  'snow-white':{f:['#E0C8A8','#F0DCC0','#F8E8D4','#B09870'],t:['#F0ECE8','#FFFCF8','#FFFFF8','#D8D4CE']},
  tan:{f:['#E0C8A8','#F0DCC0','#F8E8D4','#B09870'],t:['#B89060','#D0A878','#E0BC90','#947040']},
  dutch:{f:['#E0C8A8','#F0DCC0','#F8E8D4','#B09870'],t:['#2A2A2E','#404048','#505058','#181820']},
  lop:{f:['#E0C8A8','#F0DCC0','#F8E8D4','#B09870'],t:['#D4B890','#ECD0A8','#F8E0C0','#B09060']},
};
export function recolor(spr,coat){const c=COATS[coat];if(!c)return spr;return spr.map(r=>r.map(v=>{if(!v)return null;const i=c.f.indexOf(v);return i>=0&&i<c.t.length?c.t[i]:v;}));}
export function getFrames(sp){switch(sp){case'cat':return{d:[C_D0,C_D1],l:[C_D0,C_D1],r:[C_D0,C_D1],u:[C_D0,C_D1]};case'rabbit':return{d:[R_D0,R_D1],l:[R_D0,R_D1],r:[R_D0,R_D1],u:[R_D0,R_D1]};default:return{d:[D_D0,D_D1],l:[D_L0,D_L1],r:[D_L0,D_L1],u:[D_D0,D_D1]};}}
export const TOOLS=[{id:'clean',icon:ICO_DROP,label:'Bathe',key:'1'},{id:'walk',icon:ICO_LEAF,label:'Walk',key:'2'},{id:'feed',icon:ICO_BOWL,label:'Feed',key:'3'},{id:'heal',icon:ICO_PILL,label:'Heal',key:'4'},{id:'train',icon:ICO_CAP,label:'Train',key:'5'},{id:'pet',icon:ICO_HEART,label:'Pet',key:'6'}];

// ═══ DETAILED FURNITURE & DECORATIVE SPRITES (12x12) ═══
const F={'.':null,'o':'#6B5030','O':'#8B6F47','w':'#F5ECD8','W':'#E8DCC0','b':'#88C8E8','B':'#60A8C8','r':'#E05050','g':'#6BBF6B','G':'#4A9E4A','y':'#FFD93D','Y':'#E8C030','p':'#FFB8B8','P':'#FF8ED4','c':'#C0C0C0','C':'#A0A0A0','n':'#2A1810','d':'#8B6340','k':'#D4A060','K':'#B88840','f':'#F0DFC0','m':'#CE93D8','e':'#F8F0E0','s':'#5BA4E5'};

// Bath items
export const SPR_BATHTUB=ps(`..oooooooo..\n.owwwwwwwwo.\nowwwwwwwwwwo\nowwbbbbbbwwo\nowwbBBBBbwwo\nowwbBBBBbwwo\nowwbbbbbbwwo\nowwwwwwwwwwo\n.owwwwwwwwo.\n..oooooooo..\n....oo..oo..\n....oo..oo..`,F);
export const SPR_SHOWER=ps(`....cccc....\n....cCCc....\n....cccc....\n.....cc.....\n.....cc.....\n.....cc.....\n....b..b....\n...b....b...\n..b..b...b..\n.b..b..b..b.\nb..b..b..b..\n...b..b..b..`,F);
export const SPR_FOODBOWL=ps(`............\n...orrrrro..\n..orrYYYrro.\n.orYyyyYYro.\n.oryyyyYYro.\n.orYyyyYrro.\n..orrYYrro..\n...orrrrro..\n............\n............\n............\n............`,F);
export const SPR_FRIDGE=ps(`.occccccco..\n.ocCCCCCco..\n.ocCCCCCco..\n.ocCCCCCco..\n.occccccco..\n.occcoccco..\n.ocCCCCCco..\n.ocCCCCCco..\n.ocCCCCCco..\n.ocCCCCCco..\n.occccccco..\n..ooooooo...`,F);
export const SPR_TREE=ps(`....gGGg....\n...gGGGGg...\n..gGGGGGGg..\n.gGGGGGGGGg.\n..gGGGGGGg..\n...gGGGGg...\n....gddg....\n.....dd.....\n.....dd.....\n.....dd.....\n....dddd....\n............`,F);
export const SPR_FLOWER=ps(`............\n....rPr.....\n...PrrrP....\n....rPr.....\n.....g......\n.....g......\n....yPy.....\n...PyyyP....\n....yPy.....\n.....g......\n.....g......\n............`,F);
export const SPR_SWING=ps(`.odddddddo..\n.o........o.\n..o......o..\n..o......o..\n...o....o...\n...owwwwo...\n...owwwwo...\n....o..o....\n....o..o....\n....o..o....\n...oo..oo...\n............`,F);
export const SPR_TUNNEL=ps(`..rrrrrrrr..\n.rrrrrrrrrr.\nrrrr....rrrr\nrrr......rrr\nrrr......rrr\nrrr......rrr\nrrr......rrr\nrrr......rrr\nrrrr....rrrr\n.rrrrrrrrrr.\n..rrrrrrrr..\n............`,{...F,'r':'#E07050'});
export const SPR_CONE=ps(`......rr....\n.....rrrr...\n.....rrrr...\n....rrrrrr..\n....rrrrrr..\n...rrrrrrrr.\n...rrrrrrrr.\n..rrrrrrrrrr\n..rrrrrrrrrr\n.rrrrrrrrrr.\n.rrrrrrrrrr.\n............`,{...F,'r':'#FF8C00'});
export const SPR_MEDKIT=ps(`..wwwwwwww..\n.wrrrrrrrw..\n.wrwwrwwrw..\n.wrwwrwwrw..\n.wrrrrrrrw..\n.wrwwrwwrw..\n.wrwwrwwrw..\n.wrrrrrrrw..\n..wwwwwwww..\n............\n............\n............`,{...F,'r':'#E05050','w':'#FFF'});
export const SPR_POND=ps(`...bbbbb....\n..bbBBBbb...\n.bbBBBBBbb..\nbbBBsBBBBbb.\nbbBBBBBBBbb.\nbbBBBBBBBbb.\n.bbBBBBBbb..\n..bbBBBbb...\n...bbbbb....\n............\n............\n............`,{...F,'s':'#90D0E0'});
export const SPR_GAZEBO=ps(`..rrrrrrrr..\n.rrrrrrrrrr.\nrrrrrrrrrrr.\nooo......ooo\no........o..\no........o..\no........o..\no........o..\noooooooooooo\n............\n............\n............`,{...F,'r':'#C87060'});
// Pixel sign sprites (replace text labels)
export const SPR_SIGN=ps(`............\n.odddddddo..\n.dwwwwwwwd..\n.dwwwwwwwd..\n.dwwwwwwwd..\n.odddddddo..\n.....dd.....\n.....dd.....\n.....dd.....\n....dddd....\n............\n............`,F);
