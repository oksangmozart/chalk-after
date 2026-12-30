'use strict';
(()=>{
const $=id=>document.getElementById(id), canvas=$('world'), ctx=canvas.getContext('2d',{alpha:false});
const RESOLUTION=2;
const TAU=Math.PI*2, TILE=320, clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), rand=(a,b)=>a+Math.random()*(b-a), fmt=t=>{const s=Math.max(0,Math.floor(t));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
const pixel=(c,x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));};
function ellipse(c,x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();}
function hash(x,y){let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function safeLoad(key,fallback){try{let v=localStorage.getItem(key);return v===null?fallback:JSON.parse(v);}catch(e){return fallback;}}
function safeSave(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch(e){}}
function tree(c,x,y,hue=0) {
  const palettes=[['#44aa75','#6fca86','#a5e693'],['#5cb583','#94d794','#d5eaa2'],['#cc79a0','#eaaacc','#ffd5db']];
  const [dark,mid,light]=palettes[hue];
  ellipse(c,x+4,y+4,12,5,'#49958646');
  pixel(c,x-2,y,4,9,'#9e7254');
  pixel(c,x-9,y-11,19,15,dark);
  pixel(c,x-12,y-7,24,10,dark);
  pixel(c,x-9,y-14,17,12,mid);
  pixel(c,x-6,y-14,12,6,light);
  pixel(c,x-9,y-8,5,4,light);
  pixel(c,x+3,y-6,7,5,mid);
}
function bench(c,x,y) {
  pixel(c,x-11,y-2,25,7,'#718f8d52');
  pixel(c,x-10,y-5,20,3,'#c18b5d');
  pixel(c,x-10,y-1,20,3,'#d7a971');
  pixel(c,x-9,y+1,2,5,'#6a8e90');
  pixel(c,x+7,y+1,2,5,'#6a8e90');
}
function lamp(c,x,y) {
  pixel(c,x+1,y+1,9,2,'#759b9b60');
  pixel(c,x,y-15,2,18,'#6b8e98');
  pixel(c,x-5,y-16,9,2,'#f7ecd1');
  pixel(c,x-5,y-17,8,2,'#6e909f');
}
function squarePaving(c,x,y,w,h,base) {
  pixel(c,x,y,w,h,base);
  for (let row=y;row<y+h;row+=13) {
    pixel(c,x,row,w,1,'#a29d982d');
    for(let col=x+((row-y)%2)*8;col<x+w;col+=16) pixel(c,col,row,1,Math.min(13,y+h-row),'#a29d982d');
  }
}
function lawn(c,x,y,w,h) {
  pixel(c,x,y,w,h,'#aec4a2');
  pixel(c,x+2,y+2,w-4,h-4,'#a8d98f');
  for(let i=0;i<17;i++) {
    const px=x+4+Math.floor(hash(x+i,y)*(w-7)),py=y+4+Math.floor(hash(x,y+i+2)*(h-7));
    pixel(c,px,py,2,1,i%2?'#d6e9a8':'#8eca7c');
  }
}
function fountain(c,x,y) {
  ellipse(c,x+2,y+4,18,12,'#91ac9e65');
  ellipse(c,x,y,18,11,'#f8ead0');
  ellipse(c,x,y,14,8,'#73ced6');
  ellipse(c,x,y,11,5,'#9ae5e6');
  pixel(c,x-1,y-10,2,9,'#f3fbeb');
  pixel(c,x-5,y-7,3,1,'#dbf8e7');
  pixel(c,x+3,y-4,3,1,'#d1faf0');
}
function sideStreet(c,axis,position,width) {
  const half=width/2;
  if (axis==='x') {
    pixel(c,position-half-3,38,width+6,244,'#f7ebd9');
    pixel(c,position-half,36,width,248,'#91abb5');
    for(let y=51;y<278;y+=20) pixel(c,position,y,1,9,'#eef2e4');
    for(const y of [50,256]) for(let x=position-half+2;x<position+half-2;x+=5) pixel(c,x,y,3,10,'#f7f1db');
  } else {
    pixel(c,38,position-half-3,244,width+6,'#f7ebd9');
    pixel(c,36,position-half,248,width,'#91abb5');
    for(let x=51;x<278;x+=20) pixel(c,x,position,9,1,'#fff1cc');
    for(const x of [51,259]) for(let y=position-half+2;y<position+half-2;y+=5) pixel(c,x,y,10,3,'#f7f1db');
  }
}
function parkingLot(c,x,y) {
  pixel(c,x,y,100,66,'#91a9af');
  for(let col=0;col<=80;col+=20) pixel(c,x+5+col,y+5,1,21,'#f9f2db');
  for(let col=0;col<=80;col+=20) pixel(c,x+5+col,y+40,1,20,'#f9f2db');
  pixel(c,x+45,y+25,12,2,'#e8f2ec');pixel(c,x+49,y+21,2,9,'#e8f2ec');
  for(const [dx,dy,color] of [[9,8,'#f19391'],[54,43,'#abe1d1'],[69,8,'#fdcf7b']]) {
    pixel(c,x+dx+2,y+dy+2,12,18,'#385b6a50');
    pixel(c,x+dx,y+dy,12,17,color);
    pixel(c,x+dx+2,y+dy+3,8,4,'#5c92a9');
    pixel(c,x+dx+2,y+dy+12,8,2,'#88b2b8');
    pixel(c,x+dx+2,y+dy+15,3,1,'#fff0b6');
  }
}
// Four zebra crossings at every continuous four-way road junction.
const STREET_MARK='#f8f4e8', STOP_MARK='#ebece4';
function intersectionCrossings(c){
  for(const cx of [0,TILE])for(const cy of [0,TILE]){
    const sx=cx===0?1:-1,sy=cy===0?1:-1;
    const hy=cy+sy*48,vx=cx+sx*48;
    // Stripe spacing is anchored to the intersection center, not the tile.
    // Adjacent tiles therefore finish exactly the same full-width crosswalk.
    for(let offset=-28;offset<=28;offset+=8){
      pixel(c,cx+offset-2,hy-8,5,16,STREET_MARK);
      pixel(c,vx-8,cy+offset-2,16,5,STREET_MARK);
    }
    pixel(c,cx-29,cy+sy*64-1,58,2,STOP_MARK);
    pixel(c,cx+sx*64-1,cy-29,2,58,STOP_MARK);
    // Tactile curb pads at each end of the crosswalk (walkway side).
    const tx=cx+sx*36,ty=cy+sy*36;
    pixel(c,tx-4,hy-8,8,16,'#eac15e');pixel(c,vx-8,ty-4,16,8,'#eac15e');
    for(let n=-6;n<=6;n+=4){
      pixel(c,tx-2,hy+n,2,2,'#c99742');pixel(c,vx+n,ty-2,2,2,'#c99742');
    }
    // Small traffic-signal cabinet on the corner, not within the crossing.
    const gx=cx+sx*42,gy=cy+sy*42;
    pixel(c,gx,gy-7,2,10,'#6d8589');pixel(c,gx-2,gy-12,6,7,'#4e646b');
    pixel(c,gx,gy-11,2,2,'#ef7770');pixel(c,gx,gy-8,2,2,'#a9dc81');
  }
}
function roadLaneMarkings(c,ix,iy){
  // Road center lines lie on tile seams, with a gap at crossings.
  for(let n=79;n<242;n+=24){
    pixel(c,n,0,13,1,'#f7d786');pixel(c,n,TILE-1,13,1,'#f7d786');
    pixel(c,0,n,1,13,'#f7d786');pixel(c,TILE-1,n,1,13,'#f7d786');
  }
  if(ix%3===0||iy%3===0) {
    for(const x of [21,TILE-22]){
      pixel(c,x,140,2,16,'#dce8df');pixel(c,x-3,140,8,2,'#dce8df');
      pixel(c,x-2,138,6,2,'#dce8df');pixel(c,x,136,2,2,'#dce8df');
    }
    for(const y of [21,TILE-22]){
      pixel(c,140,y,16,2,'#dce8df');pixel(c,154,y-3,2,8,'#dce8df');
      pixel(c,156,y-2,2,6,'#dce8df');pixel(c,158,y,2,2,'#dce8df');
    }
  }
}
function bikeRack(c,x,y){
 for(let i=0;i<3;i++){const xx=x+i*9;pixel(c,xx,y,2,8,'#88a2a3');pixel(c,xx+1,y-2,6,2,'#b9ceca');pixel(c,xx+6,y,2,8,'#88a2a3');}
}
function umbrella(c,x,y,tint){
 pixel(c,x-1,y-1,2,10,'#7f807a');pixel(c,x-7,y+6,15,6,'#ddd6b0');
 pixel(c,x-10,y-6,21,6,tint);pixel(c,x-7,y-9,15,4,tint);pixel(c,x-9,y-2,19,2,'#fff3d694');
}
function busShelter(c,x,y){
 pixel(c,x-2,y-7,31,12,'#c7e3e0');pixel(c,x,y-11,27,5,'#61a6a6');
 pixel(c,x,y-6,2,14,'#698f91');pixel(c,x+25,y-6,2,14,'#698f91');
 pixel(c,x+5,y,18,3,'#7892a0');pixel(c,x+23,y-8,3,7,'#f5d77d');
}
function urbanProps(c,street,variant){
  // Roadside furniture is confined to curb areas. No new collision obstacles.
  if(street==='changwon-boulevard'||street==='changwon-garosu'){
    for(const x of [74,116,159,202,245]){
      pixel(c,x-10,29,21,7,'#b3d3a1');tree(c,x,34,variant%2);
      pixel(c,x-10,284,21,7,'#b3d3a1');tree(c,x,287,variant%2);
    }
    busShelter(c,131,31);
  }else if(street==='seoul-brick'||street==='seoul-commercial'){
    // Dense commercial frontage, lamp posts, curb paint and delivery racks.
    for(const y of [96,155,225]){lamp(c,34,y);lamp(c,285,y);}
    bikeRack(c,85,284);pixel(c,190,282,12,5,'#c09b81');
    pixel(c,192,280,9,3,'#e9c7a1');pixel(c,193,282,1,4,'#8d755a');
  }else if(street==='changwon-market'){
    for(const x of [72,121,190,245])umbrella(c,x,284,['#d96b66','#7ca9c9','#dfaf60','#a4c878'][(x+variant)%4]);
    bikeRack(c,285,135);
  }else if(street==='changwon-heritage'||street==='seoul-cafe'){
    for(const x of [74,145,237]){tree(c,x,286,(x+variant)%3);bench(c,x+12,291);}
    bikeRack(c,104,31);
  }else{
    busShelter(c,117,31);bikeRack(c,228,285);
    for(const y of [110,210]){lamp(c,35,y);lamp(c,284,y);}
  }
}
const tileCache=new Map();
function getTile(ix,iy) {
  const key=ix+','+iy;
  if (tileCache.has(key)) return tileCache.get(key);
  const tile=document.createElement('canvas');
  tile.width=tile.height=TILE*RESOLUTION;
  const c=tile.getContext('2d');
  c.setTransform(RESOLUTION,0,0,RESOLUTION,0,0);
  c.imageSmoothingEnabled=false;
  const {kind,street,variant,buildings}=cityLayout(ix,iy);
  const leftLane=ix%3===0,rightLane=(ix+1)%3===0;
  const topLane=iy%3===0,bottomLane=(iy+1)%3===0;
  pixel(c,0,0,TILE,TILE,'#879eac');
  // Bright, muted asphalt; dedicated lane tone aligns with the same road on adjacent tiles.
  if(leftLane) pixel(c,9,68,17,TILE-136,'#95b4bb');
  if(rightLane) pixel(c,294,68,17,TILE-136,'#95b4bb');
  if(topLane) pixel(c,68,9,TILE-136,17,'#95b4bb');
  if(bottomLane) pixel(c,68,294,TILE-136,17,'#95b4bb');
  for(let n=0;n<125;n++) {
    const x=Math.floor(hash(ix*137+n,iy*71)*TILE), y=Math.floor(hash(ix*67,iy*97+n)*TILE);
    pixel(c,x,y,1+n%2,1,n%3?'#91a8b4':'#789aa9');
  }
  roadLaneMarkings(c,ix,iy);
  pixel(c,34,35,254,254,'#91a8a4');
  pixel(c,35,34,250,251,'#f9e9cf');
  const paving={'seoul-brick':'#e9c0aa','seoul-commercial':'#e1d7d5','seoul-avenue':'#d3e1e1','seoul-cafe':'#ebd5c1','changwon-boulevard':'#e5e4d0','changwon-commercial':'#d7e2d8','changwon-garosu':'#e4edcf','changwon-market':'#f0d6b0','changwon-heritage':'#e3d5bc'};
  squarePaving(c,40,39,240,241,paving[street]||'#e6e4cd');
  // Draw the crosswalks after sidewalks, so the curb ramps cannot be hidden.
  intersectionCrossings(c);
  if (kind==='alley') {
    sideStreet(c,'x',156,31);
    lawn(c,49,207,82,52); lawn(c,186,218,72,42);
  } else if (kind==='cross') {
    sideStreet(c,'y',162,33);
    lawn(c,182,43,83,70); tree(c,227,75,1);
  } else if (kind==='parking') {
    parkingLot(c,106,186);
    lawn(c,46,187,47,60); tree(c,65,220,0);
  } else if (kind==='garden') {
    lawn(c,168,57,103,76);lawn(c,52,174,98,86);
    fountain(c,104,217);tree(c,67,187,2);tree(c,245,97,1);
    bench(c,217,123);
  } else if (kind==='theater') {
    squarePaving(c,55,192,213,77,'#ead7d4');
    for(let x=63;x<264;x+=25) pixel(c,x,229,9,2,'#f8f0e1');
    fountain(c,105,229);parkingLot(c,168,203);
  } else if (kind==='terrace') {
    lawn(c,47,67,34,156); lawn(c,236,57,36,166);
    squarePaving(c,89,205,142,63,'#efd0ba');
    for(let x=103;x<222;x+=25) bench(c,x,236);
    tree(c,61,130,2);tree(c,250,124,2);
  } else if (kind==='corner') {
    parkingLot(c,108,198);lawn(c,49,174,48,90);
    tree(c,68,206,1); lamp(c,241,225);
  } else if(kind==='brick-lane'||kind==='market-lane'){
    sideStreet(c,'x',160,30);
    if(kind==='brick-lane'){squarePaving(c,48,171,82,92,'#dcb093');bench(c,86,212);tree(c,57,251,0);}
    else{squarePaving(c,176,180,101,78,'#e7c99f');for(const x of [194,232,260])umbrella(c,x,219,['#e48273','#85a8ca','#e9bc64'][x%3]);}
  } else if(kind==='boulevard'||kind==='tree-avenue'){
    sideStreet(c,'x',160,27);
    for(const y of [83,129,183,237]){lawn(c,141,y,11,30);tree(c,146,y+15,1);lawn(c,169,y,11,30);tree(c,175,y+13,0);}
    bench(c,65,228);bench(c,254,67);
  } else if(kind==='office-corner'||kind==='shop-court'||kind==='old-town'){
    sideStreet(c,'y',164,26);
    if(kind==='office-corner')parkingLot(c,169,187);
    else if(kind==='shop-court'){squarePaving(c,168,184,102,79,'#e5c1a8');fountain(c,222,221);bench(c,193,250);}
    else{squarePaving(c,45,180,100,88,'#e7cfac');for(const x of [63,109])tree(c,x,224,2);bench(c,91,245);}
  } else if(kind==='urban-park'){
    lawn(c,170,42,103,103);lawn(c,48,177,103,89);
    fountain(c,221,90);fountain(c,102,219);
    for(const [x,y] of [[184,56],[258,124],[65,190],[136,253]])tree(c,x,y,1);
    bench(c,191,130);bench(c,73,248);
  } else {
    lawn(c,50,174,39,79);lawn(c,237,182,33,70);
    tree(c,68,194,1);tree(c,252,203,2);tree(c,60,245,2);tree(c,249,244,0);
    fountain(c,175,242);bench(c,118,247);bench(c,207,246);
    lamp(c,115,185);lamp(c,210,188);
  }
  urbanProps(c,street,variant);
  const order=[...buildings].sort((a,b)=>a.y+a.h-b.y-b.h);
  for (const building of order) {
    drawStorefront(c,building.x,building.y,building.w,building.shop,building.h,building.facade,building.variant);
  }
  if(tileCache.size>=18) tileCache.delete(tileCache.keys().next().value);
  tileCache.set(key,tile);
  return tile;
}
function blocked(x,y,radius) {
  const tileX=Math.floor(x/TILE),tileY=Math.floor(y/TILE);
  const localX=x-tileX*TILE,localY=y-tileY*TILE;
  if (localX<14 || localY<13 || localX>306 || localY>305) return false;
  for (const b of cityLayout(tileX,tileY).buildings) {
    const left=b.x+b.w*.06,right=b.x+b.w*.92,top=b.y+b.h*.16,bottom=b.y+b.h*.83;
    const dx=localX-clamp(localX,left,right),dy=localY-clamp(localY,top,bottom);
    if(dx*dx+dy*dy<radius*radius) return true;
  }
  return false;
}
function moveEntity(entity,dx,dy,radius) {
  // Sweep in short steps so upgraded speed can't tunnel through walls.
  const steps = Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/7));
  const sx = dx/steps, sy = dy/steps;
  let hitBuilding=false;
  for (let step=0;step<steps;step++) {
    if (!blocked(entity.x+sx,entity.y,radius)) entity.x += sx;
    else if(Math.abs(sx)>1e-9)hitBuilding=true;
    if (!blocked(entity.x,entity.y+sy,radius)) entity.y += sy;
    else if(Math.abs(sy)>1e-9)hitBuilding=true;
  }
  return hitBuilding;
}
const LEGEND_STUDENT_GOLD=Object.freeze({
 '#303d57':'#a96219','#151e32':'#633814','#493653':'#824612','#283c5c':'#824612',
 '#936784':'#e8a534','#52739a':'#e8a534','#c38da0':'#ffe286','#7a99b7':'#ffe286',
 '#704e74':'#b9781b','#3c547a':'#b9781b','#e1e2d4':'#fff1ba','#a24565':'#ad6a16',
 '#315b7d':'#ad6a16','#233249':'#805015','#59445e':'#a9691c',
 '#252736':'#744616','#303649':'#b67724','#2c293d':'#955e1b','#30364a':'#b67724'
});
function spriteStudent(c,x,y,who,phase=0,facing=1,scale=1,flash=0,stride=0,drawShadow=true,gold=false){
 c.save();c.translate(x,y);c.scale(scale,scale);
 const P=(x,y,w,h,col)=>pixel(c,x,y,w,h,tint(col)), girl=who==='girl';
 const tint=color=>gold?(LEGEND_STUDENT_GOLD[color]||color):color;
 const step=Math.sin(phase)*1.45*stride;
 const limb=(x,y,w,h,color)=>{c.fillStyle=tint(color);c.fillRect(x,y,w,h);};
 if(drawShadow)ellipse(c,0,2,7,2.6,'#17283e80');
 // shoes and legs, backpack, uniform jacket.
 limb(-5,-5+step,4,6,'#303d57');limb(1,-5-step,4,6,'#303d57');limb(-5,0+step,4,2,'#151e32');limb(1,0-step,4,2,'#151e32');
 P(-8,-15,16,11,girl?'#493653':'#283c5c');P(-7,-14,14,8,girl?'#936784':'#52739a');P(-8,-13,3,8,girl?'#c38da0':'#7a99b7');P(5,-13,3,8,girl?'#704e74':'#3c547a');P(-7,-7,3,3,'#edbd96');P(4,-7,3,3,'#edbd96');
 P(-4,-13,8,7,'#e1e2d4');P(-1,-13,2,7,girl?'#a24565':'#315b7d');P(-4,-6,8,2,'#233249');
 if(girl){P(-6,-6,12,4,'#59445e');P(-5,-4,3,3,'#ecc2a0');P(2,-4,3,3,'#ecc2a0');}
 // hair, face, cheek and eyes
 P(-6,-24,12,12,'#252736');P(-5,-25,10,3,'#303649');P(-4,-20,8,8,'#f4c5a0');P(-5,-18,2,4,'#dea388');P(4,-18,2,4,'#dfa287');
 if(girl){P(-7,-20,3,10,'#2c293d');P(5,-20,3,10,'#2c293d');P(-5,-23,10,4,'#2c293d');P(-4,-20,3,2,'#2c293d');P(4,-21,2,3,'#2c293d');P(-8,-16,2,3,'#d496aa');}
 else{P(-6,-23,12,4,'#30364a');P(-5,-20,5,2,'#30364a');P(2,-21,3,2,'#30364a');P(facing<0?-6:4,-19,2,3,'#30364a');}
 P(-3,-17,1,2,'#343347');P(2,-17,1,2,'#343347');P(-1,-13,2,1,'#b37070');P(-5,-15,2,1,'#e5a087');P(3,-15,2,1,'#e5a087');
 if(flash>0) {c.globalAlpha=flash;P(-8,-24,16,26,'#fff3d5');}
 c.restore();
}
function drawPortrait(id,who){const q=$(id).getContext('2d');q.clearRect(0,0,72,72);q.imageSmoothingEnabled=false;pixel(q,8,4,56,56,'#8bc9b6');pixel(q,10,6,52,52,'#e5f7de');for(let i=12;i<62;i+=8){pixel(q,i,7,1,50,'#c2e9ce');pixel(q,11,i,50,1,'#c2e9ce');}spriteStudent(q,36,63,who,0,1,2.1);}
drawPortrait('boyPortrait','boy');drawPortrait('girlPortrait','girl');
let W=200,H=340,ratio=1,cssW=0,cssH=0;
function resize() {
  const box=canvas.getBoundingClientRect();
  cssW=box.width;cssH=box.height;
  ratio=clamp(Math.min(cssW/235,cssH/260),.75,4.4);
  W=Math.max(1,Math.round(cssW/ratio));
  H=Math.max(1,Math.round(cssH/ratio));
  if(canvas.width!==W*RESOLUTION) canvas.width=W*RESOLUTION;
  if(canvas.height!==H*RESOLUTION) canvas.height=H*RESOLUTION;
  ctx.setTransform(RESOLUTION,0,0,RESOLUTION,0,0);
  ctx.imageSmoothingEnabled=false;
  clearInput();
}
// Mobile Safari's gesture events and touch fallbacks complement the viewport
// and CSS touch-action rules. Ordinary single touches and scrolls stay usable.
function preventPageZoom(event){if(event.cancelable!==false)event.preventDefault();}
for(const event of ['gesturestart','gesturechange','gestureend','dblclick']){
  document.addEventListener(event,preventPageZoom,{passive:false});
}
let lastZoomTap=null;
function preventPinchZoom(event){
  if(event.touches&&event.touches.length>1){
    lastZoomTap=null;
    preventPageZoom(event);
  }
}
for(const event of ['touchstart','touchmove']){
  document.addEventListener(event,preventPinchZoom,{passive:false});
}
document.addEventListener('touchcancel',()=>{lastZoomTap=null;},{passive:true});
document.addEventListener('touchend',event=>{
  if(event.touches?.length!==0||event.changedTouches?.length!==1||
     event.target?.closest?.('button,a,input,select,textarea,[contenteditable]')){
    lastZoomTap=null;return;
  }
  const touch=event.changedTouches[0],now=performance.now();
  if(lastZoomTap&&now-lastZoomTap.at<=300&&
     Math.hypot(touch.clientX-lastZoomTap.x,touch.clientY-lastZoomTap.y)<=24){
    preventPageZoom(event);lastZoomTap=null;
  }else lastZoomTap={at:now,x:touch.clientX,y:touch.clientY};
},{passive:false});
window.addEventListener('resize',resize,{passive:true});
if(typeof ResizeObserver==='function'){new ResizeObserver(()=>{const b=canvas.getBoundingClientRect();if(b.width!==cssW||b.height!==cssH)resize();}).observe(canvas);}
if(window.visualViewport)window.visualViewport.addEventListener('resize',()=>{const b=canvas.getBoundingClientRect();if(b.width!==cssW||b.height!==cssH)resize();},{passive:true});
let mode='menu',character=safeLoad('after-school-character','boy');if(!['boy','girl'].includes(character))character='boy';
const WAVE_SECONDS=25, BOSS_WAVE_INTERVAL=3, SPECIAL_WAVE_INTERVAL=5, BOSS_END_WAVE=16;
const VETERAN_UNLOCK_WAVE=10,VETERAN_START_WAVE=8,VETERAN_START_LEVEL=14;
const VETERAN_UPGRADES=Object.freeze({damage:5,fireRate:6,multi:2});
const LEGEND_UNLOCK_WAVE=25,LEGEND_CHARGE_WAVE=15,LEGEND_CHARGE_MAX=3;
const LEGEND_SECONDS=60,LEGEND_FINISH_SECONDS=1.2,LEGEND_MAX_ENEMIES=260,LEGEND_INITIAL_ENEMIES=180;
const LEGEND_SPAWN_RATE=96,LEGEND_SPECIAL_INTERVAL=10,LEGEND_SPEED_RAMP_SECONDS=180;
const LEGEND_FIRE_RATE=5,LEGEND_CHALK_COUNT=30,LEGEND_SPECIAL_CHALK_HITS=100;
let record=safeLoad('after-school-record',{time:0,kills:0});if(!record||typeof record!=='object'||Array.isArray(record))record={time:0,kills:0};
// Earlier normal-start builds stored the best elapsed survival time, sufficient
// to establish that a player already reached wave 10.
if(record.veteranUnlocked!==true&&Number(record.time)>=(VETERAN_UNLOCK_WAVE-1)*WAVE_SECONDS){
  record.veteranUnlocked=true;safeSave('after-school-record',record);
}
function legendCharges(){return clamp(Math.floor(Number(record.legendCharges)||0),0,LEGEND_CHARGE_MAX);}
function updateRecords(){
  const n=legendCharges(),unlocked=record.legendUnlocked===true,ready=unlocked&&n>=LEGEND_CHARGE_MAX;
  $('legendStart').hidden=!unlocked;
  $('legendStart').setAttribute('aria-disabled',String(!ready));
  $('legendCount').textContent=n+'/'+LEGEND_CHARGE_MAX;
  $('legendStart').setAttribute('aria-label','레전드 모드 '+n+'/'+LEGEND_CHARGE_MAX+'회 충전'+(ready?' · 시작 가능':' · 충전 방법 안내'));
  $('bestTime').textContent=fmt(Number(record.time)||0);
  $('bestKills').textContent=String(Number(record.kills)||0);
  $('veteranStart').hidden=record.veteranUnlocked!==true;
}
function unlockVeteranIfEligible(){
  if(record.veteranUnlocked===true||wave+1<VETERAN_UNLOCK_WAVE)return;
  record.veteranUnlocked=true;
  safeSave('after-school-record',record);
  updateRecords();
}
function updateLegendProgress(){
  if(legendMode)return;
  let changed=false;
  if(!cowardMode&&!legendRunCounted&&wave+1>=LEGEND_CHARGE_WAVE){
    legendRunCounted=true;
    const n=legendCharges();
    if(n<LEGEND_CHARGE_MAX){record.legendCharges=n+1;changed=true;}
  }
  if(record.legendUnlocked!==true&&wave+1>=LEGEND_UNLOCK_WAVE){
    record.legendUnlocked=true;changed=true;
    announce('레전드 모드 해금!');
  }
  if(changed){safeSave('after-school-record',record);updateRecords();}
}
function selectCharacter(who){character=who;safeSave('after-school-character',who);document.querySelectorAll('.character').forEach(b=>{const on=b.dataset.character===who;b.classList.toggle('chosen',on);b.setAttribute('aria-pressed',String(on));});}
document.querySelectorAll('.character').forEach(btn=>btn.addEventListener('click',()=>selectCharacter(btn.dataset.character)));
selectCharacter(character);updateRecords();
let player, enemies=[], bullets=[], gems=[], effects=[];
// Apply one non-compounding multiplier to the original full XP threshold.
let cowardMode=false,veteranMode=false,legendMode=false,legendRunCounted=false;
let legendFinishElapsed=0,legendSpawnSector=0,legendSpecialAt=5;
function experienceNeeded(currentLevel){
  const L=Math.max(1,currentLevel);
  const anchors=[[1,8],[10,132],[15,324]];
  let base=L<=25?350:L<=35?420:L<=40?500:500+10*(L-40);
  for(let i=1;i<anchors.length;i++){
    const [a,x]=anchors[i-1], [b,y]=anchors[i];
    if(L<=b){base=x+(y-x)*(L-a)/(b-a);break;}
  }
  return Math.round(base)*(cowardMode ? 0.8 : 1);
}
function quizzesNeeded(targetLevel){return targetLevel%2===0?0:1;}
let time=0,runStartTime=0,kills=0,level=1,xp=0,xpNeed=experienceNeeded(1);
function survivalTime(){return Math.max(0,time-runStartTime);}

// Only ordinary pursuit speed is reduced; preserve the former boss-dash calculation.
const MONSTER_WALK_SPEED_MULTIPLIER=2/3;
const PRIORITY_WALK_SPEED_MULTIPLIER=.8;
function monsterWalkingSpeed(baseSpeed,profile,priority=false) {
  return baseSpeed*profile.speedMultiplier*MONSTER_WALK_SPEED_MULTIPLIER*
    (priority?PRIORITY_WALK_SPEED_MULTIPLIER:1)*(cowardMode?.5:1);
}
// Scale ordinary monster arrivals only, without changing scheduled bosses/specials.
const MONSTER_SPAWN_RATE_MULTIPLIER=.85;
const SPECIAL_WARNING=.3, SPECIAL_FALL=.10, SPECIAL_RADIUS=22,SPECIAL_LANDING_MULTIPLIER=2.5;
const BASE_COMBAT=Object.freeze({speed:BASE_MOVEMENT_SPEED,damage:6,fireRate:1/.54,range:80,boltSpeed:205});
// Apply once to actual damage at every level; keep the original growth and
// difficulty calculation, avoiding accumulated rounding or enemy scaling.
const PLAYER_ATTACK_MULTIPLIER=1.32;
const MAX_ENEMIES=150, MAX_RANGE=200;
function enemyLimit(){return legendMode?LEGEND_MAX_ENEMIES:MAX_ENEMIES;}
// Keep the existing difficulty curve for identical absolute player builds,
// even when the player's starting stats are changed.
const DIFFICULTY_RANGE_REFERENCE=180, DIFFICULTY_DAMAGE_REFERENCE=9;
let spawnClock=0,shotClock=0,nextBossWave=BOSS_WAVE_INTERVAL,wave=0;
let nextSpecialWave=SPECIAL_WAVE_INTERVAL,specialDrops=[];
const CLEAR_WAVE_START=16,CLEAR_DELAY=10,CLEAR_LEVEL_START=20;
let waveStartedAt=null,waveSpawned=0,waveRequired=0,waveClearAt=null,waveRetryAt=0,waveNearSpawned=false;
let waveLevelCredits=0,levelUpSource=null;
const BOMB_RADIUS=172;
const FIELD_ITEM_LIMIT=3;
const REVIVAL_SECONDS=2, REVIVAL_ATTACK_MULTIPLIER=3;
const FIRST_REVIVAL_LEVEL=10, REVIVAL_LEVEL_INTERVAL=7;
const PATTERN=Object.freeze({jumpWarning:.95,jumpFlight:.55,jumpRadius:35,radialWarning:.5,
  projectileCount:8,projectileSpeed:216,projectileRange:174,projectileRadius:3.5,
  comboWave:15,comboRadialWarning:.3});
const CHAIN_DASH=Object.freeze({minLegs:3,maxLegs:5,distance:100});
const WALL_STUCK_SECONDS=1,WALL_STUCK_EPSILON=1e-6;
const SPECIAL_SEQUENCE=Object.freeze({startWave:18,startChance:.5,step:.1,maxChance:.9,maxPatterns:5,radialChance:.3});
// Each priority enemy owns its unified attack cooldown independently.
const PRIORITY_ATTACK=Object.freeze({firstMin:2.16,firstMax:3.84,cooldownMin:3,cooldownMax:4.5,
  reach:150,near:20,far:145,retry:.15});
let enemyProjectiles=[];
let announceUntil=0,growthUntil=0,walk=0,stride=0,previousWalk=0,previousStride=0,lastHud=0,gameTick=0;
const keys=new Set();let pointer=null,joy={x:0,y:0,dx:0,dy:0},input={x:0,y:0};
function clearInput(){keys.clear();pointer=null;joy.dx=joy.dy=0;input.x=input.y=0;}
function newPlayer() {
  return {
    x:160,y:213,previousX:160,previousY:213,hp:100,maxHp:100,reviveKits:0,fieldItems:[0,0,0],speed:BASE_COMBAT.speed,damage:BASE_COMBAT.damage,fireRate:BASE_COMBAT.fireRate,multi:1,
    range:BASE_COMBAT.range,pickup:42,armor:0,aura:0,regen:0,inv:0,revivalBoost:false,face:1,weaponLv:1,
    boltSpeed:BASE_COMBAT.boltSpeed,pierce:0,critical:0,volleys:0,onKillHeal:0,xpBonus:0,recoveryTime:1
  };
}
player = newPlayer();
function reset() {
  player = newPlayer();
  enemies=[]; bullets=[]; gems=[]; effects=[]; pickups=[];
  enemyProjectiles=[];
  time=0;runStartTime=0;kills=0;level=1;xp=0;xpNeed=experienceNeeded(1);
  spawnClock=.2; shotClock=0; itemClock=12; wave=0; nextBossWave=BOSS_WAVE_INTERVAL;
  nextSpecialWave=SPECIAL_WAVE_INTERVAL;specialDrops=[];
  waveStartedAt=null;waveSpawned=0;waveRequired=0;waveClearAt=null;waveRetryAt=0;waveNearSpawned=false;
  waveLevelCredits=0;levelUpSource=null;
  legendRunCounted=false;legendFinishElapsed=0;legendSpawnSector=0;legendSpecialAt=5;
  walk=0;stride=0;previousWalk=0;previousStride=0;lastHud=0;gameTick=0;announceUntil=0;growthUntil=0;
  $('growthNotice').hidden=true;
  updateHealthVignette();
  updateFieldInventoryHUD();
  questionDeck=shuffle(ALL_QUESTIONS); runCorrect.clear(); quizCycle=0; activeQuestion=null; avoidWrongId=null; questionAnswered=false; quizRequired=0; quizCorrect=0; quizWrong=0; roundCompleted.clear();
  $('announcement').classList.remove('visible');
  clearInput();
}
function setMode(next) {
  mode = next;
  clearInput();
  $('menu').hidden = next!=='menu' && next!=='info';
  $('menuCredit').hidden = next!=='menu';
  $('hud').hidden = !['playing','paused','quiz','upgrade','result','legendEnding'].includes(next);
  $('hud').inert = next !== 'playing';
  $('healthVignette').hidden = $('hud').hidden;
  $('menu').inert = next === 'info';
  for (const screen of ['pause','quiz','upgrade','result','info']) {
    $(screen+'Panel').hidden = next !== (screen==='pause' ? 'paused' : screen);
  }
}

let impactAudio=null, impactSample=null, impactLoading=false, impactVoices=0;
function unlockImpactAudio(){
 try {
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  if(!impactAudio)impactAudio=new AC();
  if(impactAudio.state==='suspended')impactAudio.resume().catch(()=>{});
  if(!impactSample&&!impactLoading){
   impactLoading=true;
   const raw=atob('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egGKAZsBqwG7AcwB3QHuAf4BDAIaAicCNQJDAlACXAJnAnECegKDAosCkgKYAp8CpAKpAqwCrwKxArICsgKxAq8CrQKrAqoCqgKrAqoCqAKlAqECnAKWAo8CiAJ/AnQCaAJbAk8CQwI2AikCGwIOAv8B8AHhAdEBwQGwAZ4BiwF5AWYBVAFCAS8BHAEJAfcA5QDSAL8ArACYAIQAcABcAEgAMwAgAAwA+v/n/9b/xf+z/6L/kP9+/27/Xv9P/0D/Mf8i/xP/A//z/uT+1P7G/rn+rf6g/pT+if5+/nP+af5f/lb+Tv5G/j7+N/4w/in+I/4d/hf+Ef4M/gf+Av7+/fr99/30/fL98P3w/e/98P3w/fH98v3z/fT99f33/fr9/f0B/gT+CP4N/hH+F/4d/iP+Kv4w/jj+P/5I/lD+Wf5j/m3+d/6C/o3+mP6j/q/+u/7H/tP+4P7t/vr+B/8V/yL/MP8//0//Xv9t/33/jP+c/6v/u//K/9j/5//2/wMAEgAgAC4APgBNAFwAawB7AIoAmQCoALYAxQDTAOAA7QD6AAYBEgEdASgBMwE+AUcBUQFbAWQBbgF3AX8BhwGPAZYBnQGiAacBrAGwAbMBtwG6AbwBvwHBAcMBwwHEAcQBxAHDAcIBvwG8AbgBtAGwAasBpwGiAZ4BmAGSAYwBhgGAAXkBcwFsAWQBXQFUAUwBQwE6ATIBKQEgARcBDgEEAfoA8ADlANoAzwDEALkArgCiAJYAigB+AHIAZgBbAFEARwA9ADQAKgAgABYACwACAPn/7//l/9v/0f/H/77/tf+s/6P/mv+S/4n/gf96/3L/a/9k/1z/Vf9P/0j/Qv88/zb/MP8r/yf/Iv8e/xv/F/8U/xD/Df8L/wj/Bv8D/wH///79/vz++/77/vv++/77/vv+/P78/v3+//4B/wP/Bf8H/wr/Df8Q/xT/F/8b/x//JP8o/y3/Mf82/zv/QP9F/0r/UP9W/1z/Yf9n/23/c/95/3//hv+M/5L/mP+f/6X/q/+y/7j/vv/E/8r/z//V/9v/4P/m/+v/8f/2//v/AAAFAAoADwATABgAHAAgACQAKAAsAC8AMwA3ADoAPQBAAEMARQBIAEsATQBPAFIAVABWAFcAWQBaAFsAXABdAF4AXwBfAGAAYABgAGEAYQBhAGEAYQBgAGAAXwBfAF4AXQBdAFwAWwBaAFkAVwBWAFUAUwBSAFAATwBNAEsASgBIAEYARABDAEEAPwA9ADsAOQA3ADUAMwAxAC8ALQArACkAJwAlACMAIQAfAB0AGwAaABgAFgAUABMAEQAPAA4ADAALAAkACAAGAAUABAADAAIAAQAAAAAA///+//7//f/8//z/+//7//v/+v/6//r/+v/6//r/+v/6//r/+//7//v//P/8//3//f/+//7///8AAAAA');
   const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
   impactAudio.decodeAudioData(bytes.buffer,buffer=>{impactSample=buffer;impactLoading=false;},()=>{impactLoading=false;});
  }
 }catch(e){}
}
function playImpactHit(){
 if(!impactSample||!impactAudio||impactAudio.state!=='running')return;
 try{
  const source=impactAudio.createBufferSource(),gain=impactAudio.createGain();
  source.buffer=impactSample;source.playbackRate.value=.92+Math.random()*.16;
  gain.gain.value=.24/Math.sqrt(1+impactVoices);
  source.connect(gain);gain.connect(impactAudio.destination);impactVoices++;
  source.onended=()=>{impactVoices--;source.disconnect();gain.disconnect();};source.start();
 }catch(e){}
}
document.addEventListener('pointerup',unlockImpactAudio,{passive:true});

function initializeVeteranRun(){
  // Apply exactly the regular 13 level-up growths and selected weapon upgrades.
  for(const [key,count] of Object.entries(VETERAN_UPGRADES)){
    const upgrade=upgrades.find(item=>item.key===key);
    for(let i=0;i<count;i++){
      applyLevelGrowth(false);
      applyUpgrade(upgrade);
      level++;
      if(isRevivalRewardLevel(level))player.reviveKits++;
    }
  }
  time=(VETERAN_START_WAVE-1)*WAVE_SECONDS;
  runStartTime=time;
  wave=VETERAN_START_WAVE-1;
  // Skip all boss/special encounters before the starting wave.
  nextBossWave=Math.ceil(VETERAN_START_WAVE/BOSS_WAVE_INTERVAL)*BOSS_WAVE_INTERVAL;
  nextSpecialWave=Math.ceil(VETERAN_START_WAVE/SPECIAL_WAVE_INTERVAL)*SPECIAL_WAVE_INTERVAL;
  xp=0;xpNeed=experienceNeeded(level);lastHud=time;
}
function startGame(coward=false,veteran=false){
  if(veteran&&record.veteranUnlocked!==true)return;
  unlockImpactAudio();
  legendMode=false;veteranMode=veteran;cowardMode=veteran?false:coward;
  reset();
  if(veteranMode)initializeVeteranRun();
  setMode('playing');
  $('moveHint').hidden=veteranMode;
  updateHUD();
  announce(veteranMode?'고인물 시작 · '+VETERAN_START_WAVE+' 웨이브 / LV. '+VETERAN_START_LEVEL:'하굣길 미션 시작!');
}
function showMenu(){legendMode=false;reset();veteranMode=false;setMode('menu');updateRecords();}
function showLegendHelp(){
  showInfo('LEGEND','레전드 모드 충전',
    '<p>일반 또는 고인물용 게임을 플레이하여 한 판에 15웨이브에 한 번 도달하면 횟수가 1회 충전됩니다.</p><p>3회 충전하면 레전드 모드를 1회 플레이할 수 있습니다.</p><div class="note">현재 '+legendCharges()+'/'+LEGEND_CHARGE_MAX+'회 · 겁쟁이 및 레전드 모드는 충전되지 않습니다.</div>');
}
function startLegend(){
  if(mode!=='menu'||record.legendUnlocked!==true)return;
  if(legendCharges()<LEGEND_CHARGE_MAX){showLegendHelp();return;}
  record.legendCharges=legendCharges()-LEGEND_CHARGE_MAX;
  safeSave('after-school-record',record);updateRecords();
  playLegend();
}
function playLegend(activateAudio=true){
  if(activateAudio)unlockImpactAudio();
  cowardMode=false;veteranMode=false;legendMode=true;
  reset();
  player.hp=Infinity;player.maxHp=Infinity;player.damage=Infinity;
  player.speed*=2;
  player.fireRate=LEGEND_FIRE_RATE;player.multi=LEGEND_CHALK_COUNT;
  const profile=difficultyAt(combatElapsed());
  for(let i=0;i<LEGEND_INITIAL_ENEMIES;i++)spawnLegendMonster(profile,true);
  setMode('playing');$('moveHint').hidden=true;updateHUD();
  announce('레전드 모드 · '+(LEGEND_SECONDS/60)+'분 동안 무한 전투!');
}
function beginLegendEnding(){
  if(mode!=='playing'||!legendMode)return;
  time=LEGEND_SECONDS;legendFinishElapsed=0;
  updateHUD();announce('레전드 모드 완료!');
  setMode('legendEnding');
}
function advanceLegendEnding(dt){
  if(mode!=='legendEnding')return;
  legendFinishElapsed=Math.min(LEGEND_FINISH_SECONDS,legendFinishElapsed+dt);
  if(legendFinishElapsed+1e-8>=LEGEND_FINISH_SECONDS)showMenu();
}
$('start').addEventListener('click',()=>startGame(false));
$('cowardStart').addEventListener('click',()=>startGame(true));
$('veteranStart').addEventListener('click',()=>startGame(false,true));
$('legendStart').addEventListener('click',startLegend);
$('retry').addEventListener('click',()=>startGame(cowardMode,veteranMode));
$('pause').addEventListener('click',()=>{if(mode==='playing')setMode('paused');});$('resume').addEventListener('click',()=>setMode('playing'));$('quit').addEventListener('click',showMenu);$('home').addEventListener('click',showMenu);
function showInfo(k,title,markup){$('infoKicker').textContent=k;$('infoTitle').textContent=title;$('infoBody').innerHTML=markup;setMode('info');}
window.showGameInstallHelp=(singleFile=false)=>{
  const localFile=singleFile||window.location?.protocol==='file:'||window.isSecureContext===false;
  const note=localFile
    ? '<div class="note">이 파일을 직접 열면 홈 화면에 PWA로 설치할 수 없습니다. PWA 폴더를 HTTPS 주소에 배포한 후 휴대폰 브라우저에서 접속하세요.</div>'
    : '<div class="note">브라우저에서 설치 확인을 허용해야 합니다. 최초 온라인 접속 후 캐시가 유지되면 오프라인으로 실행할 수 있습니다.</div>';
  showInfo('INSTALL','홈 화면에 설치',
    '<ol><li><strong>갤럭시 Chrome:</strong> 설치 확인창이 뜨지 않으면 메뉴(⋮) → 앱 설치 또는 홈 화면에 추가를 선택하세요.</li><li><strong>아이폰 Safari:</strong> 공유 메뉴 → 홈 화면에 추가 → 웹 앱으로 열기(표시될 경우) → 추가를 선택하세요.</li></ol>'+note);
};
$('closeInfo').addEventListener('click',()=>setMode('menu'));
function updateHUD() {
  $('hpText').textContent=legendMode?'∞ / ∞':Math.ceil(player.hp)+' / '+player.maxHp;
  $('hpBar').style.width=legendMode?'100%':clamp(player.hp/player.maxHp*100,0,100)+'%';
  updateHealthVignette();
  updateFieldInventoryHUD();
  $('timerLabel').textContent=legendMode?'남은 시간':'생존 시간';
  $('timer').textContent=fmt(legendMode?Math.max(0,Math.ceil(LEGEND_SECONDS-time-1e-8)):survivalTime());
  $('kills').textContent=kills;
  $('levelRow').hidden=legendMode;
  $('level').textContent='LV. '+level;
  const revive=$('reviveInfo');
  revive.textContent='♥'.repeat(player.reviveKits);
  revive.hidden=player.reviveKits===0;
  revive.setAttribute('aria-label','부활 '+player.reviveKits+'회');
  $('xpBar').style.width=clamp(xp/xpNeed*100,0,100)+'%';
  $('wave').textContent=wave+1+' 웨이브'+(waveStartedAt===null?'':waveClearAt!==null?' · '+Math.max(0,Math.ceil(waveClearAt-time))+'초':' · 특수 '+remainingSpecials()+'마리');
}
function updateHealthVignette() {
  const missing=legendMode?0:1-clamp(player.hp/player.maxHp,0,1);
  const edge=$('healthVignette');
  // Gradients are restricted to the edges; the centre is fully transparent.
  edge.style.opacity=(.52*Math.pow(missing,1.35)).toFixed(3);
  edge.style.color='hsl(356, '+Math.round(44+54*missing)+'%, 43%)';
}
function announce(message) {
  $('announcement').textContent=message;
  $('announcement').classList.add('visible');
  announceUntil=time+3;
}
function endGame() {
  if(legendMode){beginLegendEnding();return;}
  if (mode==='result') return;
  record.time=Math.max(Number(record.time)||0,survivalTime());
  record.kills=Math.max(Number(record.kills)||0,kills);
  safeSave('after-school-record',record);
  $('resultKicker').textContent='게임 종료';
  $('resultTitle').textContent='하굣길 기록';
  $('resultMessage').textContent='몬스터 한 마리를 처치할 때마다 1점이 쌓입니다.';
  $('resultTime').textContent=fmt(survivalTime());
  $('resultKills').textContent=kills;
  $('resultLevel').textContent=level;
  updateHUD();
  updateRecords();
  setMode('result');
}
const upgrades = [
  {icon:'✦',title:'강력한 분필',key:'damage',label:'공격력',gain:9,precision:2,weapon:true},
  {icon:'↻',title:'빠른 손놀림',key:'fireRate',label:'초당 공격 횟수',gain:.22,unit:'회',precision:2,weapon:true},
  {icon:'⋰',title:'분필 더미',key:'multi',label:'한 번에 발사하는 분필',gain:1,unit:'개',weapon:true},
  {icon:'»',title:'가벼운 운동화',key:'speed',label:'이동 속도',gain:9},
  {icon:'⚡',title:'가속 투척',key:'boltSpeed',label:'분필 비행 속도',gain:36}
];
const LEVEL_GROWTH={damage:3.45,fireRate:.12,speed:3,range:3};

function displayStat(upgrade,value) {
  if(upgrade.key==='damage')value*=PLAYER_ATTACK_MULTIPLIER;
  if (upgrade.percent) return Math.round(value*100)+'%';
  return String(Number(value.toFixed(upgrade.precision||0)))+(upgrade.unit||'');
}

function upgradeLine(upgrade) {
  const current=player[upgrade.key];
  const future=current+upgrade.gain+(LEVEL_GROWTH[upgrade.key]||0);
  return displayStat(upgrade,current)+' → '+displayStat(upgrade,future);
}

function applyUpgrade(upgrade) {
  player[upgrade.key]+=upgrade.gain;
  if(upgrade.key==='damage')player.damage=Number(player.damage.toFixed(2));
  if (upgrade.weapon) player.weaponLv++;
}

function showGrowth(upgrade,line) {
  const notice=$('growthNotice');
  notice.textContent='레벨 '+level+' · '+upgrade.label+' '+line;
  notice.hidden=false;
  growthUntil=time+3.25;
}

function shuffle(values) {
  const list = [...values];
  for (let i=list.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [list[i],list[j]] = [list[j],list[i]];
  }
  return list;
}

let questionDeck = [];
let activeQuestion = null;
let avoidWrongId = null;
let questionAnswered = false;
let quizRequired = 0, quizCorrect = 0, quizWrong = 0;
const QUIZ_WRONG_LIMIT=2;
let roundCompleted = new Set();
const runCorrect=new Set();
const ALL_QUESTIONS=CHEMISTRY_TOPICS.flatMap((topic,topicIndex)=>topic.questions.map(q=>({...q,topicIndex,title:topic.title})));
const QUESTION_COUNT=ALL_QUESTIONS.length;
let quizCycle=0;

function nextQuestion() {
  // One freshly shuffled deck spans all subjects. Keep correct IDs excluded
  // for the entire run until all questions have been correctly answered.
  if(runCorrect.size===QUESTION_COUNT) {
    runCorrect.clear(); questionDeck=[]; quizCycle++;
  }
  const eligible=q=>!runCorrect.has(q.id);
  const previousId=avoidWrongId??activeQuestion?.id;
  function findPosition(avoidLast) {
    for(let i=questionDeck.length-1;i>=0;i--) {
      const q=questionDeck[i];
      if(eligible(q)&&(!avoidLast||q.id!==previousId))return i;
    }
    return -1;
  }
  let pos=findPosition(true);
  if(pos<0) {
    // Once the deck is exhausted, reshuffle only unresolved questions.
    questionDeck=shuffle(ALL_QUESTIONS.filter(eligible));
    pos=findPosition(true);
  }
  // If only the just-missed question remains unresolved, use a different
  // mastered question once as review. Keep the missed question in the deck.
  // This prevents immediately repeating a wrong question even at deck exhaustion.
  let q;
  if(pos<0&&avoidWrongId!==null) {
    q=shuffle(ALL_QUESTIONS.filter(item=>item.id!==avoidWrongId&&runCorrect.has(item.id)))[0];
  }
  if(!q){if(pos<0)pos=findPosition(false);q=questionDeck.splice(pos,1)[0];}
  avoidWrongId=null;
  const distractors=shuffle(q.distractors).slice(0,q.choiceCount-1);
  const options=[q.answer,...distractors];
  // Preserve random distractor selection, but present quantities in numeric order.
  if(options.every(v=>/^\d+개(?: (?:얻음|잃음))?$/.test(v))) {
    options.sort((a,b)=>parseInt(a,10)-parseInt(b,10)||Number(a.endsWith('잃음'))-Number(b.endsWith('잃음')));
  } else if(options.length===2&&options.includes('양이온')&&options.includes('음이온')) {
    options.splice(0,2,'양이온','음이온');
  } else {
    return {...q,options:shuffle(options)};
  }
  return {...q,options};
}

function updateQuizHeader() {
  $('quizLevel').textContent = '레벨 '+(level+1)+' 도전 · '+Math.min(quizRequired,quizCorrect+1)+'/'+quizRequired+' 문제 · 오답 '+quizWrong+'/'+QUIZ_WRONG_LIMIT+' · '+activeQuestion.title;
}

function showQuestion() {
  document.activeElement?.blur?.();
  activeQuestion = nextQuestion();
  questionAnswered = false;
  setMode('quiz');
  updateQuizHeader();
  $('quizPrompt').textContent = activeQuestion.prompt;
  $('quizFeedback').textContent = '';
  $('quizNext').hidden = true;
  $('quizNext').textContent = '다른 문제 풀기';
  $('quizChoices').replaceChildren();
  const presented=activeQuestion;
  for (const answer of activeQuestion.options) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'quiz-choice';
    button.textContent = answer;
    button.addEventListener('click',()=>{button.blur();if(activeQuestion===presented)answerQuestion(answer);});
    $('quizChoices').append(button);
  }
  $('quizPrompt').focus?.({preventScroll:true});
}

function answerQuestion(answer) {
  if (mode !== 'quiz' || questionAnswered || !activeQuestion.options.includes(answer)) return;
  questionAnswered = true;
  if (answer === activeQuestion.answer) {
    roundCompleted.add(activeQuestion.id);
    runCorrect.add(activeQuestion.id);
    quizCorrect++;
    if(quizCorrect>=quizRequired)showUpgrades();
    else {
      // Continue drawing from the mixed, randomized question deck.
      showQuestion();
      $('quizFeedback').textContent='이전 문제 정답 · '+quizCorrect+'/'+quizRequired+' 완료';
    }
    return;
  }
  quizWrong++;
  avoidWrongId=activeQuestion.id;
  updateQuizHeader();
  const feedback='정답은 '+activeQuestion.answer+'입니다. '+activeQuestion.explanation;
  if(quizWrong>=QUIZ_WRONG_LIMIT) {
    // A failed attempt consumes only its required XP. No level, healing,
    // automatic growth or selected upgrade is granted; excess XP is retained.
    if(levelUpSource!=='wave')xp=Math.max(0,xp-xpNeed);
    $('growthNotice').hidden=true;
    growthUntil=0;
    updateHUD();
    $('quizLevel').textContent='레벨 '+(level+1)+' 도전 실패 · 오답 '+quizWrong+'/'+QUIZ_WRONG_LIMIT;
    $('quizFeedback').textContent=feedback+' 오답 2회로 레벨업 기회가 사라졌습니다. '+(levelUpSource==='wave'?'웨이브 보상 기회를 소모했으며 경험치는 유지됩니다.':'필요 경험치 '+xpNeed+'를 소모했습니다.')+' 능력은 강화되지 않습니다.';
    $('quizNext').textContent='게임 계속하기';
  } else {
    $('quizFeedback').textContent=feedback+' 한 번 더 틀리면 레벨업 기회가 사라집니다. 다른 문제에 도전하세요.';
    $('quizNext').textContent='다른 문제 풀기';
  }
  for (const button of $('quizChoices').children) {
    button.disabled = true;
    if (button.textContent === activeQuestion.answer) button.classList.add('correct');
    else if (button.textContent === answer) button.classList.add('incorrect');
  }
  $('quizNext').hidden = false;
  $('quizNext').focus?.({preventScroll:true});
}

$('quizNext').addEventListener('click',()=>{
  if(mode!=='quiz'||!questionAnswered)return;
  if(quizWrong>=QUIZ_WRONG_LIMIT) {
    quizCorrect=0;quizWrong=0;quizRequired=0;roundCompleted.clear();
    activeQuestion=null;questionAnswered=false;levelUpSource=null;
    setMode('playing');
    updateHUD();
  } else {
    showQuestion();
  }
});

function isRevivalRewardLevel(targetLevel){
  return targetLevel>=FIRST_REVIVAL_LEVEL&&(targetLevel-FIRST_REVIVAL_LEVEL)%REVIVAL_LEVEL_INTERVAL===0;
}
function applyLevelGrowth(animate=true) {
  for (const [stat,value] of Object.entries(LEVEL_GROWTH)) {
    player[stat]=stat==='range'?Math.min(MAX_RANGE,player[stat]+value):player[stat]+value;
    if(stat==='damage')player.damage=Number(player.damage.toFixed(2));
  }
  heal(Math.max(0,95-player.hp));
  if(!animate)return;
  for (let i=0;i<12;i++) {
    const angle=i*TAU/12;
    effects.push({x:player.x,y:player.y-9,vx:Math.cos(angle)*52,vy:Math.sin(angle)*52,
      life:.48,color:i%2?'#ffbd66':'#e9ff88'});
  }
}

// Previously, 3 of 5 uniformly sampled choices gave the chalk-count
// upgrade a 60% screen-inclusion chance. Sample inclusion at exactly 40%,
// then fill the remaining distinct cards uniformly from the other four.
const CHALK_UPGRADE_CHANCE=.4;
function selectUpgradeChoices() {
  const chalk=upgrades.find(u=>u.key==='multi');
  const others=upgrades.filter(u=>u!==chalk);
  const includeChalk=Math.random()<CHALK_UPGRADE_CHANCE;
  const choices=shuffle(others).slice(0,includeChalk?2:3);
  if(includeChalk)choices.push(chalk);
  return shuffle(choices);
}

function showUpgrades() {
  setMode('upgrade');
  $('upgradeAnswer').textContent = quizRequired===0?'퀴즈 없이 레벨업':'정답 · '+quizRequired+'문제 완료 · '+activeQuestion.answer;
  const targetLevel=level+1;
  $('upgradeTitle').textContent = '레벨 '+(level+1)+' 능력 강화';
  $('upgradeChoices').replaceChildren();
  for (const upgrade of selectUpgradeChoices()) {
    const button = document.createElement('button');
    button.className = 'upgrade-choice';
    const icon=document.createElement('span');
    icon.className='upgrade-icon';icon.textContent=upgrade.icon;
    const text=document.createElement('span');
    const title=document.createElement('strong');
    title.textContent=upgrade.title+(upgrade.key==='multi'?' · 분필 +1':'');
    const value=document.createElement('small');
    value.className='upgrade-stat';
    value.textContent=upgrade.label+' '+upgradeLine(upgrade);
    text.append(title,value);
    const arrow=document.createElement('span');arrow.className='arrow';arrow.textContent='›';
    button.append(icon,text,arrow);
    button.addEventListener('click',()=>{
      if (mode !== 'upgrade'||level+1!==targetLevel) return;
      const line=upgradeLine(upgrade);
      applyLevelGrowth();
      applyUpgrade(upgrade);
      if(levelUpSource!=='wave')xp=Math.max(0,xp-xpNeed);
      levelUpSource=null;
      level++;
      if(isRevivalRewardLevel(level)){player.reviveKits++;announce('부활 키트 +1');}
      for(const bullet of bullets) bullet.tier=chalkTier(level);
      xpNeed = experienceNeeded(level);
      quizCorrect=0;quizWrong=0;quizRequired=0;roundCompleted.clear();
      setMode('playing');
      updateHUD();
      showGrowth(upgrade,line);
      levelUp();
    });
    $('upgradeChoices').append(button);
  }
  $('upgradeTitle').focus?.({preventScroll:true});
}

function levelUp() {
  if(legendMode)return;
  if (mode === 'playing' && (waveLevelCredits>0||xp>=xpNeed)) {
    levelUpSource=waveLevelCredits>0?'wave':'xp';
    if(levelUpSource==='wave')waveLevelCredits--;
    quizCorrect=0;quizWrong=0;roundCompleted.clear();
    quizRequired=quizzesNeeded(level+1);
    if(quizRequired===0) {
      activeQuestion=null;questionAnswered=false;
      showUpgrades();
    } else showQuestion();
  }
}

const ITEMS = [
  {id:'heal',label:'구급상자',color:'#f08685',shape:['01110','01110','11111','11111','01110','01110'],apply:()=>heal(Math.ceil(player.maxHp*.35))},
  {id:'magnet',label:'경험치 자석',color:'#f2acd2',shape:['11011','11011','11011','11011','11111','01110'],apply:()=>gatherAllGems()},
  {id:'bomb',label:'폭탄',color:'#ffb56a',shape:['00011','00100','01110','11111','11111','01110'],apply:()=>detonateBomb()}
];
let pickups = [];
let itemClock = 12;

// Keep stock separate from automatic revival kits and from field pickups.
function updateFieldInventoryHUD() {
  for(let kind=0;kind<ITEMS.length;kind++){
    const n=player.fieldItems[kind],button=$('fieldItem'+kind);
    const unlimited=legendMode&&ITEMS[kind].id==='bomb';
    $('fieldItemCount'+kind).textContent=unlimited?'∞':n+'/'+FIELD_ITEM_LIMIT;
    button.disabled=!unlimited&&n===0;
    button.setAttribute('aria-label',ITEMS[kind].label+(unlimited?' 무제한, 터치하여 사용':' '+n+'개 보관, 터치하여 사용'));
  }
}
function useFieldItem(kind) {
  if(mode!=='playing'||!Number.isInteger(kind)||!ITEMS[kind])return false;
  const unlimited=legendMode&&ITEMS[kind].id==='bomb';
  if(!unlimited&&player.fieldItems[kind]<=0)return false;
  if(kind===0&&player.hp>=player.maxHp){announce('체력이 가득 찼습니다');return false;}
  if(!unlimited)player.fieldItems[kind]--;
  ITEMS[kind].apply();
  announce(ITEMS[kind].label+' 사용');
  updateHUD();
  return true;
}
function useAutomaticMedkits() {
  // Do not consume at exactly 50 HP, outside gameplay, or after a lethal hit.
  // Repeat only while the character remains below the threshold.
  while(mode==='playing'&&player.hp>0&&player.hp<50&&player.fieldItems[0]>0) {
    if(!useFieldItem(0))break;
  }
}
for(let kind=0;kind<ITEMS.length;kind++){
  const button=$('fieldItem'+kind),icon=$('fieldItemIcon'+kind).getContext('2d');
  const {color,shape}=ITEMS[kind];
  icon.fillStyle='#263345';icon.fillRect(0,0,22,22);
  for(let row=0;row<shape.length;row++)for(let col=0;col<shape[row].length;col++){
    if(shape[row][col]==='1')pixel(icon,3+col*3,2+row*3,3,3,color);
  }
  // A second finger can use an item while the first is dragging the canvas.
  // Pointer activation consumes once; the following synthesized click must not.
  button.addEventListener('pointerdown',event=>{
    if(event.pointerType==='mouse'&&event.button!==0)return;
    event.preventDefault();
    useFieldItem(kind);
  });
  button.addEventListener('click',event=>{
    if(!event.detail)useFieldItem(kind); // keyboard / assistive / programmatic activation
  });
}

function heal(amount) {
  player.hp = Math.min(player.maxHp,player.hp+amount);
}
function grantGem(gem) {
  if (gem.dead) return;
  if(!legendMode)xp += gem.value*(1+player.xpBonus);
  gem.dead = true;
}
function gatherAllGems() {
  // Snapshot the entire field at activation; no radius, viewport, or age
  // restriction. Newly spawned gems are not part of this use. Keep any
  // already-attracted gems on their original flight, without duplicate XP.
  const snapshot=gems.filter(gem=>!gem.dead);
  for(const gem of snapshot)if(gem.magnetTime===undefined)gem.magnetTime=rand(1.05,1.6);
  effects.push({ring:true,x:player.x,y:player.y,r:48,life:.48,max:.48,color:'#f2acd2'});
}
function bombDamageFraction(waveNumber) {
  const tier=Math.floor(Math.max(0,waveNumber)/5);
  return 1.5*(tier<=6?.20+.05*tier:.50+.15*(1-Math.pow(2/3,tier-6)));
}
function detonateBomb() {
  const x=player.x,y=player.y,fraction=bombDamageFraction(waveNumberAt(combatElapsed()));
  for(const enemy of enemies) {
    if(!enemy.dead&&Math.hypot(enemy.x-x,enemy.y-y)<=BOMB_RADIUS+enemy.r) {
      hurtEnemy(enemy,enemy.maxHp*fraction);
    }
  }
  effects.push({ring:true,blast:true,x,y,r:BOMB_RADIUS,life:.56,max:.56,color:'#ffbb61'});
  for(let i=0;i<36;i++) {
    const a=i*TAU/36+rand(-.10,.10),speed=rand(80,155);
    effects.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:rand(.25,.55),color:i%3?'#ffb055':'#fff2af'});
  }
}
function updateGems(dt) {
  for(const g of gems) {
    if(g.dead)continue;
    g.age+=dt;
    const dx=player.x-g.x,dy=player.y-6-g.y,d=Math.hypot(dx,dy);
    if(g.magnetTime!==undefined) {
      // Every captured gem reaches the live player within its flight time,
      // even when far away, off-screen, or the player moves.
      const remaining=g.magnetTime;
      if(remaining<=dt+1e-8||d<8){
        g.x=player.x;g.y=player.y-6;grantGem(g);
      }else if(dt>0){
        const fraction=dt/remaining;
        g.x+=dx*fraction;g.y+=dy*fraction;g.magnetTime=remaining-dt;
        if(Math.hypot(player.x-g.x,player.y-6-g.y)<8){
          g.x=player.x;g.y=player.y-6;grantGem(g);
        }
      }
    }else{
      if(d<player.pickup&&d>0) {
        const step=Math.min(d,Math.max(50,140-d*1.1)*dt);
        g.x+=dx/d*step;g.y+=dy/d*step;
      }
      if(d<9)grantGem(g);
    }
  }
  gems=gems.filter(g=>!g.dead&&(g.magnetTime!==undefined||g.age<110||dist(g,player)<player.pickup+10));
  // In-flight snapshot gems are exempt from both expiration and storage
  // limit; they must not displace new, non-magnetized field drops either.
  let excess=Math.max(0,gems.reduce((n,g)=>n+(g.magnetTime===undefined?1:0),0)-350);
  if(excess)gems=gems.filter(g=>{if(g.magnetTime!==undefined||excess<=0)return true;excess--;return false;});
}
function spawnItem() {
  if (pickups.filter(item=>!item.emergency).length>=7) return;
  for (let i=0;i<28;i++) {
    const angle = rand(0,TAU);
    const radius = rand(47,104);
    const x = player.x+Math.cos(angle)*radius;
    const y = player.y+Math.sin(angle)*radius;
    if (blocked(x,y,11) || pickups.some(item=>Math.hypot(item.x-x,item.y-y)<22)) continue;
    const kind = Math.floor(Math.random()*ITEMS.length);
    pickups.push({x,y,kind,expires:time+52});
    return;
  }
}
function ensureEmergencyMedkit() {
  if(player.hp>50||player.hp<=0||player.fieldItems[0]>=FIELD_ITEM_LIMIT) return;
  const existing=pickups.find(item=>item.emergency&&item.expires>time&&dist(item,player)<=135);
  if(existing) return;
  // One guaranteed nearby kit, separate from the normal random-item quota.
  // Relocate a far-away or expired emergency kit instead of accumulating them.
  const origin=rand(0,TAU);
  for(const radius of [40,50,60,34,70,80,24,94,110]) {
    for(let i=0;i<24;i++) {
      const angle=origin+i*TAU/24;
      const x=player.x+Math.cos(angle)*radius,y=player.y+Math.sin(angle)*radius;
      if(blocked(x,y,11)||pickups.some(item=>!item.emergency&&Math.hypot(item.x-x,item.y-y)<18)) continue;
      pickups=pickups.filter(item=>!item.emergency);
      pickups.push({x,y,kind:0,expires:time+52,emergency:true});
      return;
    }
  }
}
function updateItems(dt) {
  itemClock -= dt;
  if (itemClock<=0) {
    spawnItem();
    itemClock = rand(12,20);
  }
  pickups = pickups.filter(item=>{
    if (item.expires<=time || dist(item,player)>700) return false;
    if (dist(item,player)>13) return true;
    const definition = ITEMS[item.kind];
    if(player.fieldItems[item.kind]>=FIELD_ITEM_LIMIT)return true;
    player.fieldItems[item.kind]++;
    announce(definition.label+' 획득 ('+player.fieldItems[item.kind]+'/'+FIELD_ITEM_LIMIT+')');
    updateHUD();
    return false;
  });
  useAutomaticMedkits();
  ensureEmergencyMedkit();
}

function drawItem(item,x,y) {
  const {color,shape} = ITEMS[item.kind];
  const bob = Math.round(Math.sin(gameTick*4+item.x)*2);
  ellipse(ctx,x,y+3,8,3,'#172633ae');
  y += bob;
  pixel(ctx,x-7,y-13,15,13,'#192937');
  pixel(ctx,x-6,y-12,13,11,'#fcefc0');
  pixel(ctx,x-5,y-11,11,9,'#263345');
  for (let row=0;row<shape.length;row++) {
    for (let col=0;col<shape[row].length;col++) {
      if (shape[row][col]==='1') pixel(ctx,x-2+col,y-9+row,1,1,color);
    }
  }
}

// Wave pressure increases even if the player never levels up. Build pressure
// responds to permanent offensive power, but compresses it logarithmically:
// upgrades still meaningfully improve the player's relative strength.
// Permanent player upgrades retain the original difficulty calculation.
function difficultyAt(elapsed,p=player) {
  // Legend damage is literally infinite, but enemy motion and HP must remain finite.
  if(legendMode)return {stage:Math.floor(time/WAVE_SECONDS),power:0,mobility:0,
    hpMultiplier:1,bossHpMultiplier:1,speedMultiplier:1.60+.20*clamp(time/LEGEND_SPEED_RAMP_SECONDS,0,1),
    damageMultiplier:1,spawnRate:LEGEND_SPAWN_RATE};
  const stage=Math.max(0,Math.floor((elapsed+1e-8)/WAVE_SECONDS));
  const direct=(p.damage/DIFFICULTY_DAMAGE_REFERENCE)*(p.fireRate/BASE_COMBAT.fireRate)*p.multi*
    (1+p.critical/3)*(1+.40*p.pierce)*
    Math.pow(p.range/DIFFICULTY_RANGE_REFERENCE,.22)*Math.pow(p.boltSpeed/BASE_COMBAT.boltSpeed,.18);
  const power=Math.log2(Math.max(1,direct));
  const mobility=Math.max(0,p.speed/BASE_COMBAT.speed-1);
  const ramp=stage/(stage+5);
  // Keep the original smooth underlying time scaling; apply wave HP separately.
  const progress=Math.max(0,elapsed/WAVE_SECONDS);
  const growth=progress<=4?progress:4+3*Math.log1p((progress-4)/3);
  const smoothRamp=progress/(progress+5);
  const lateHp=cowardMode||elapsed<90?1:elapsed<120?.8:.7;
  const lateSpawn=cowardMode||elapsed<90?1:elapsed<120?.8:.5;
  const spawnBoost=1+.25*Math.min(1,progress/2);
  return {
    stage,power,mobility,
    hpMultiplier:lateHp*(1+.20*growth+.018*growth*growth)*Math.pow(2,Math.min(power,12)*(.12+.10*smoothRamp)),
    bossHpMultiplier:lateHp*(1+.25*growth+.050*growth*growth)*Math.pow(2,Math.min(power,12)*(.15+.12*smoothRamp)),
    speedMultiplier:1+.040*stage+(.052+.032*ramp)*power+(.31+.28*ramp)*mobility,
    damageMultiplier:(1+.090*stage+.009*stage*stage)*(1+.035*power),
    spawnRate:(elapsed>=180?1.3:1)*lateSpawn*spawnBoost*(.90+.13*growth+.008*growth*growth)*(1+.10*Math.min(power,12)+.04*mobility)*MONSTER_SPAWN_RATE_MULTIPLIER
  };
}
// After wave 15, difficulty follows the actual wave, not the survival timer.
function combatElapsed() {
  return legendMode?(LEGEND_UNLOCK_WAVE-1)*WAVE_SECONDS+time:waveStartedAt===null?time:wave*WAVE_SECONDS+clamp(time-waveStartedAt,0,WAVE_SECONDS-.001);
}
function waveNumberAt(elapsed) {return Math.max(1,Math.floor((elapsed+1e-8)/WAVE_SECONDS)+1);}
function waveHealthFactor(waveNumber) {return waveNumber>=15?3:waveNumber>=10?2.3:waveNumber>=5?2:1;}
const LATE_HEALTH_WAVE=25;
const SPECIAL_HP_REDUCE_WAVE=10, SPECIAL_HP_SPAWN_FACTOR=.8;
function scaledEnemyMaxHp(originalHp,waveNumber,spawnHpFactor=1,boss=false,special=false) {
  const baseline=Math.round(Math.round(originalHp*waveHealthFactor(waveNumber))*spawnHpFactor);
  if(legendMode&&special)return LEGEND_SPECIAL_CHALK_HITS;
  if(legendMode||boss||waveNumber<LATE_HEALTH_WAVE)return baseline;
  return Math.round(baseline*(special?1.5:1.2));
}
function enemyStats(base,elapsed,boss,profile=difficultyAt(elapsed)) {
  const originalHp=Math.round(base.hp*(boss?profile.bossHpMultiplier*0.5:profile.hpMultiplier)*(cowardMode?.5:1));
  const spawnWave=waveNumberAt(elapsed);
  const spawnHpFactor=base.special&&spawnWave>=SPECIAL_HP_REDUCE_WAVE?SPECIAL_HP_SPAWN_FACTOR:1;
  return {
    hp:scaledEnemyMaxHp(originalHp,spawnWave,spawnHpFactor,boss&&!base.special,!!base.special),
    originalHp,spawnHpFactor,
    speed:monsterWalkingSpeed(base.speed,profile,boss),
    damage:base.damage*profile.damageMultiplier
  };
}
function createEnemy(type,x,y,profile=difficultyAt(combatElapsed()),forceSpecial=false) {
  const species=MONSTERS[type];
  const special=forceSpecial||!!species.special;
  const boss=!special&&!!species.boss;
  // A variant changes appearance only. All special monsters keep the existing
  // exam monster's HP, attack, movement, collision size, reward and patterns.
  const base=special?MONSTERS[SPECIAL_TYPE]:species;
  const {hp,originalHp,spawnHpFactor,speed,damage}=enemyStats(base,combatElapsed(),boss||special,profile);
  return {type,x,y,hp,maxHp:hp,speed,baseSpeed:base.speed,damage,r:base.r,xp:base.xp,
    boss,special,phase:rand(0,TAU),flash:0,turn:Math.random()<.5?1:-1,steer:0,style:base.style,
    facing:1,dashState:'walk',dashTimer:0,originalHp,spawnHpFactor,
    ...(special?{name:specialMonsterName(type)}:{}),
    ...(boss||special?{patternCooldown:rand(PRIORITY_ATTACK.firstMin,PRIORITY_ATTACK.firstMax),wallStuckTime:0,wallJumpRetryAt:0}:{})};
}
function applyWaveHealth(enemy,waveNumber) {
  if(enemy.dead||enemy.originalHp===undefined)return;
  const nextMax=scaledEnemyMaxHp(enemy.originalHp,waveNumber,enemy.spawnHpFactor??1,enemy.boss,enemy.special);
  if(nextMax===enemy.maxHp)return;
  // Preserve the existing fraction of health, not the raw loss or a full heal.
  enemy.hp=enemy.hp/enemy.maxHp*nextMax;
  enemy.maxHp=nextMax;
}
function hasSpecial() {return enemies.some(e=>e.special&&!e.dead);}
function reservePrioritySlot(limit=enemyLimit()){
  if(enemies.length<limit)return true;
  const index=enemies.findIndex(e=>e.dead||(!e.boss&&!e.special));
  if(index<0)return false;
  enemies.splice(index,1);
  return enemies.length<limit;
}
function spawn(type,boss=false,near=false,profile=difficultyAt(combatElapsed())) {
  if(MONSTERS[type]?.special)return false; // only the scheduled fall creates special enemies
  if((boss||MONSTERS[type]?.boss)&&waveNumberAt(combatElapsed())>=BOSS_END_WAVE)return false;
  const limit=enemyLimit()-specialDrops.length;
  if (enemies.length>=limit && !boss) return false;
  // Preserve a slot for the special even in a pathological all-boss field.
  if (boss&&!specialDrops.length&&!hasSpecial()&&enemies.filter(e=>e.boss&&!e.dead).length>=MAX_ENEMIES-1)return false;
  for (let attempt=0;attempt<40;attempt++) {
    const angle=rand(0,TAU);
    const size=Math.max(W,H);
    const distance=boss ? rand(105,155) : near ? rand(65,84) : rand(size*.49+15,size*.60+44);
    const x=player.x+Math.cos(angle)*distance, y=player.y+Math.sin(angle)*distance;
    if (blocked(x,y,boss?15:9)) continue;
    if (!reservePrioritySlot(limit))return false;
    enemies.push(createEnemy(type,x,y,profile));
    return true;
  }
  return false;
}
const ordinaryTypes=MONSTERS.map((species,index)=>({species,index})).filter(({species})=>!species.boss&&!species.special);
function randomType() {
  const available=ordinaryTypes.filter(({species})=>species.start<=combatElapsed());
  return available[Math.floor(Math.random()*available.length)].index;
}

// Warning positions are locked once revealed. Later specials are queued, with
// independent time/angle and a farther position relative to the player at reveal.
// Cycle twelve directions; stagger the spawn radius within the visible
// perimeter and slightly outside it, refilling immediately as kills free slots.
function spawnLegendMonster(profile,initial=false){
  if(enemies.length>=enemyLimit()-specialDrops.length)return false;
  const sector=legendSpawnSector++%12;
  for(let attempt=0;attempt<16;attempt++){
    const angle=(sector+Math.random())*TAU/12,dx=Math.cos(angle),dy=Math.sin(angle);
    const edge=Math.min(W/2/Math.max(.001,Math.abs(dx)),H/2/Math.max(.001,Math.abs(dy)));
    const radius=initial?rand(38,Math.max(48,edge*.98)):rand(Math.max(48,edge*.78),Math.max(58,edge*1.12));
    const x=player.x+dx*radius,y=player.y+dy*radius;
    const type=ordinaryTypes[Math.floor(Math.random()*ordinaryTypes.length)].index,base=MONSTERS[type];
    if(blocked(x,y,base.r*.72))continue;
    enemies.push(createEnemy(type,x,y,profile));
    return true;
  }
  return false;
}
function updateLegendSpawns(dt,profile){
  if(time+1e-8>=legendSpecialAt){
    scheduleSpecialDrop(true);
    legendSpecialAt+=LEGEND_SPECIAL_INTERVAL;
  }
  // Recycle ordinary monsters left far behind as the player travels.
  enemies=enemies.filter(e=>!e.dead&&(e.special||e.boss||
    (Math.abs(e.x-player.x)<W/2+110&&Math.abs(e.y-player.y)<H/2+110)));
  spawnClock-=dt;
  if(spawnClock<=0){
    const due=1+Math.floor(-spawnClock*LEGEND_SPAWN_RATE);
    for(let i=0;i<Math.min(due,Math.max(0,enemyLimit()-enemies.length-specialDrops.length));i++)spawnLegendMonster(profile);
    spawnClock+=due/LEGEND_SPAWN_RATE;
  }
}
function separateLegendCrowd(){
  // A local grid avoids quadratic separation across the dense horde.
  const cellSize=24,grid=new Map();
  for(const a of enemies){
    if(a.dead||a.boss||a.special)continue;
    const cx=Math.floor(a.x/cellSize),cy=Math.floor(a.y/cellSize);
    for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++){
      for(const b of grid.get(x+','+y)||[]){
        const dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy,min=(a.r+b.r)*.64;
        if(d2>.0001&&d2<min*min){
          const d=Math.sqrt(d2),f=(min-d)*.075/d;
          moveEntity(a,dx*f,dy*f,a.r*.72);moveEntity(b,-dx*f,-dy*f,b.r*.72);
        }
      }
    }
    const key=cx+','+cy;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(a);
  }
}
function findSpecialLanding(near) {
  const phase=rand(0,TAU),radius=MONSTERS[SPECIAL_TYPE].r*.72;
  const distances=near?[26,32,38,46,58,72,88]:[rand(92,124),rand(125,157),rand(158,190),205];
  for(const baseDistance of distances) {
    const distance=baseDistance*SPECIAL_LANDING_MULTIPLIER;
    for(let i=0;i<24;i++) {
      const angle=phase+i*TAU/24;
      const x=player.x+Math.cos(angle)*distance,y=player.y+Math.sin(angle)*distance;
      if(blocked(x,y,radius)||specialDrops.some(d=>d.x!==undefined&&Math.hypot(d.x-x,d.y-y)<radius*2))continue;
      if(enemies.some(e=>!e.dead&&(e.special||e.boss)&&Math.hypot(e.x-x,e.y-y)<radius+e.r+12))continue;
      return {x,y};
    }
  }
  return null;
}
function revealSpecialDrop(drop) {
  const landing=findSpecialLanding(drop.near);
  if(!landing)return false;
  Object.assign(drop,landing,{warnUntil:time+SPECIAL_WARNING,landAt:time+SPECIAL_WARNING+SPECIAL_FALL});
  announce(specialMonsterName(drop.type)+' 낙하!');
  return true;
}
function scheduleSpecialDrop(near=true,delay=0,clearWave=null){
  if(!legendMode&&wave+1<16&&(specialDrops.length||hasSpecial()))return false;
  if(!reservePrioritySlot(enemyLimit()-specialDrops.length))return false;
  // Pick once, at scheduling; the announced, falling and landed types match.
  const type=SPECIAL_VARIANT_TYPES[Math.floor(Math.random()*SPECIAL_VARIANT_TYPES.length)];
  const drop={type,near,warnAt:time+delay,retry:0,clearWave};
  if(delay<=0&&!revealSpecialDrop(drop))drop.warnAt=time+.35;
  specialDrops.push(drop);
  return true;
}
function scheduleSpecialGroup(count,clearWave=null,nearFirst=true) {
  let delay=0;
  for(let i=0;i<count;i++){
    if(i>0||!nearFirst)delay+=rand(1.25,2.45);
    scheduleSpecialDrop(i===0&&nearFirst,delay,clearWave);
  }
}
function specialCountForWave(number) {
  return number>=41?5:number>=31?3:number>=20?2:1;
}
function remainingSpecials() {
  return Math.max(0,waveRequired-waveSpawned)+enemies.filter(e=>e.special&&!e.dead).length+
    specialDrops.filter(d=>d.clearWave!==wave+1).length;
}
function enterClearWave(index) {
  const previousWave=wave+1;
  wave=index;waveStartedAt=time;waveRequired=specialCountForWave(wave+1);
  const crossesLateHealth=(previousWave<LATE_HEALTH_WAVE)!==(wave+1<LATE_HEALTH_WAVE);
  if(crossesLateHealth||waveHealthFactor(previousWave)!==waveHealthFactor(wave+1)){
    for(const enemy of enemies)applyWaveHealth(enemy,wave+1);
  }
  waveSpawned=0;waveClearAt=null;waveRetryAt=time+1;waveNearSpawned=false;
  nextSpecialWave=Infinity;nextBossWave=Infinity;
  announce((wave+1)+' 웨이브 · 특수 몬스터 '+waveRequired+'마리');
  scheduleSpecialGroup(waveRequired,wave+1);
}
function retryClearWaveSpawns() {
  if(waveStartedAt===null||waveClearAt!==null||time<waveRetryAt)return;
  waveRetryAt=time+1;
  const pending=specialDrops.filter(d=>d.clearWave===wave+1);
  const missing=waveRequired-waveSpawned-pending.length;
  if(missing>0)scheduleSpecialGroup(missing,wave+1,!waveNearSpawned&&!pending.some(d=>d.near));
}
function checkClearWave() {
  if(waveStartedAt===null||waveClearAt!==null||waveSpawned<waveRequired||specialDrops.length||hasSpecial())return;
  waveClearAt=time+CLEAR_DELAY;
  if(wave+1>=CLEAR_LEVEL_START){
    waveLevelCredits++;
    announce((wave+1)+' 웨이브 클리어! 레벨업 기회 +1');
  }else announce((wave+1)+' 웨이브 클리어! 10초 후 다음 웨이브');
}
function updateSpecialDrop(profile){
  for(const drop of [...specialDrops]){
    if(drop.x===undefined) {
      if(time+1e-8<drop.warnAt)continue;
      if(!revealSpecialDrop(drop)){
        if(++drop.retry>=10)specialDrops.splice(specialDrops.indexOf(drop),1);
        else drop.warnAt=time+rand(.35,.6);
      }
      continue;
    }
    if(time+1e-8<drop.landAt)continue;
    const {x,y}=drop;
    specialDrops.splice(specialDrops.indexOf(drop),1);
    if((!legendMode&&wave+1<16&&hasSpecial())||!reservePrioritySlot(enemyLimit()-specialDrops.length))continue;
    enemies.push(createEnemy(drop.type,x,y,profile,true));
    if(waveStartedAt!==null&&drop.clearWave===wave+1){
      waveSpawned++;
      if(drop.near)waveNearSpawned=true;
    }
    // Arrival itself remains visual only, distinct from the subsequent jump attack.
    effects.push({ring:true,x,y,r:SPECIAL_RADIUS,life:.32,max:.32,color:'#dc4257'});
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      effects.push({x,y,vx:Math.cos(a)*60,vy:Math.sin(a)*60,life:.27,color:i%2?'#e5985e':'#bb485f'});
    }
  }
}
function drawSpecialDrop(ox,oy){
  for(const specialDrop of specialDrops){
  if(specialDrop.x===undefined)continue;
  const x=specialDrop.x-ox,y=specialDrop.y-oy;
  const falling=time>=specialDrop.warnUntil;
  ctx.save();
  ctx.fillStyle=falling?'#df3e4d55':'#ff38545e';
  ctx.strokeStyle='#cb2448';ctx.lineWidth=2.2;
  ctx.beginPath();ctx.arc(x,y,SPECIAL_RADIUS,0,TAU);ctx.fill();ctx.stroke();
  if(!falling){
    const progress=clamp(1-(specialDrop.warnUntil-time)/SPECIAL_WARNING,0,1);
    ctx.strokeStyle='#ffede8';ctx.lineWidth=1.7;
    ctx.beginPath();ctx.arc(x,y,SPECIAL_RADIUS-3,0,TAU*progress);ctx.stroke();
    ctx.lineWidth=1.5;ctx.strokeStyle='#a71f42';
    ctx.beginPath();ctx.moveTo(x-5,y);ctx.lineTo(x+5,y);ctx.moveTo(x,y-5);ctx.lineTo(x,y+5);ctx.stroke();
  }else{
    const progress=clamp((time-specialDrop.warnUntil)/SPECIAL_FALL,0,1);
    const height=58*(1-progress*progress);
    ctx.strokeStyle='#e9616d';ctx.lineWidth=2;
    for(const dx of [-14,0,14]){
      ctx.beginPath();ctx.moveTo(x+dx,y-height-27);ctx.lineTo(x+dx,y-height-8);ctx.stroke();
    }
  }
  ctx.restore();
  }
}
function drawFallingSpecial(ox,oy){
  for(const specialDrop of specialDrops){
  if(specialDrop.x===undefined||time<specialDrop.warnUntil)continue;
  const progress=clamp((time-specialDrop.warnUntil)/SPECIAL_FALL,0,1);
  const height=58*(1-progress*progress);
  drawMonster(ctx,{type:specialDrop.type,special:true,airborne:true,phase:0,flash:0},specialDrop.x-ox,specialDrop.y-oy-height,gameTick);
  }
}

function resetWallStuck(enemy){
  enemy.wallStuckTime=0;enemy.wallJumpRetryAt=0;
}
function followEnemy(enemy,dt) {
  const dx=player.x-enemy.x,dy=player.y-enemy.y;
  const distance=Math.hypot(dx,dy)||1,priority=enemy.boss||enemy.special;
  if(distance<=enemy.r+3){
    if(priority)resetWallStuck(enemy);
    return distance;
  }
  let angle=Math.atan2(dy,dx),speed=enemy.speed;
  if (enemy.style==='weave') angle+=Math.sin(gameTick*3+enemy.phase)*.44;
  if (enemy.steer>0) {enemy.steer-=dt;angle+=enemy.turn*1.08;}
  const fromX=enemy.x,fromY=enemy.y;
  if(Math.abs(Math.cos(angle))>.08) enemy.facing=Math.sign(Math.cos(angle));
  let hitBuilding=moveEntity(enemy,Math.cos(angle)*speed*dt,Math.sin(angle)*speed*dt,enemy.r*.72);
  if (Math.hypot(enemy.x-fromX,enemy.y-fromY)<speed*dt*.35) {
    // Keep the same detour until it has had a chance to clear the wall.
    if (enemy.steer<=0) enemy.steer=rand(.45,.85);
    const detour=angle+enemy.turn*1.25;
    const detourBlocked=moveEntity(enemy,Math.cos(detour)*speed*dt,Math.sin(detour)*speed*dt,enemy.r*.72);
    hitBuilding=hitBuilding||detourBlocked;
  }
  // Only consecutive, attempted walking frames that hit a real building
  // and fail to change either coordinate count. Sliding/detouring resets it.
  if(priority){
    if(hitBuilding&&Math.hypot(enemy.x-fromX,enemy.y-fromY)<=WALL_STUCK_EPSILON){
      enemy.wallStuckTime=Math.min(WALL_STUCK_SECONDS,(enemy.wallStuckTime??0)+dt);
    }else resetWallStuck(enemy);
  }
  return Math.hypot(enemy.x-player.x,enemy.y-player.y);
}

function segmentDistance(point,x,y,dx,dy) {
  const length=dx*dx+dy*dy;
  const fraction=length?clamp(((point.x-x)*dx+(point.y-y)*dy)/length,0,1):0;
  return Math.hypot(point.x-x-dx*fraction,point.y-y-dy*fraction);
}

function bossDashKind(enemy,elapsed=combatElapsed()) {
  const kinds=waveNumberAt(elapsed)>=PATTERN.comboWave
    ? ['normal','zigzag','normalRadial','zigzagRadial'] : ['normal','zigzag'];
  return kinds[Math.floor(Math.random()*kinds.length)];
}
// Test the finite centre-to-centre segment against the same building
// footprints used by blocked(), including buildings in neighboring tiles.
function segmentHitsBuilding(ax,ay,bx,by,left,top,right,bottom){
  let enter=0,exit=1;
  for(const [origin,delta,low,high] of [[ax,bx-ax,left,right],[ay,by-ay,top,bottom]]){
    if(delta===0){if(origin<low||origin>high)return false;continue;}
    const a=(low-origin)/delta,b=(high-origin)/delta;
    enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b));
    if(enter>exit)return false;
  }
  return true;
}
function buildingBetween(a,b){
  for(let ty=Math.floor(Math.min(a.y,b.y)/TILE);ty<=Math.floor(Math.max(a.y,b.y)/TILE);ty++){
    for(let tx=Math.floor(Math.min(a.x,b.x)/TILE);tx<=Math.floor(Math.max(a.x,b.x)/TILE);tx++){
      const ox=tx*TILE,oy=ty*TILE;
      for(const lot of cityLayout(tx,ty).buildings){
        const left=ox+lot.x+lot.w*.06,right=ox+lot.x+lot.w*.92;
        const top=oy+lot.y+lot.h*.16,bottom=oy+lot.y+lot.h*.83;
        if(segmentHitsBuilding(a.x,a.y,b.x,b.y,left,top,right,bottom))return true;
      }
    }
  }
  return false;
}
function specialSequenceEnabled(enemy,elapsed=combatElapsed()){
  return !legendMode&&enemy.special&&waveNumberAt(elapsed)>=SPECIAL_SEQUENCE.startWave;
}
function specialSequenceChance(waveNumber){
  return waveNumber<SPECIAL_SEQUENCE.startWave?0:Math.min(SPECIAL_SEQUENCE.maxChance,
    SPECIAL_SEQUENCE.startChance+(waveNumber-SPECIAL_SEQUENCE.startWave)*SPECIAL_SEQUENCE.step);
}
function priorityAttackWeights(distance,elapsed=combatElapsed(),obstructed=false,sequence=false) {
  const blend=clamp((distance-PRIORITY_ATTACK.near)/(PRIORITY_ATTACK.far-PRIORITY_ATTACK.near),0,1);
  // Near: 65/15/20; far: 5/90/5. Legacy Legend balance stays independent.
  const jump=15+(legendMode?50:75)*blend,radial=20-(legendMode?0:15)*blend;
  const dash=100-jump-radial;
  if(sequence){
    if(obstructed)return [{kind:'jump',weight:100}];
    return [{kind:'normal',weight:dash},{kind:'jump',weight:jump},{kind:'radial',weight:radial}];
  }
  const mixed=waveNumberAt(elapsed)>=PATTERN.comboWave;
  const charges=mixed?['normal','zigzag','normalRadial','zigzagRadial']:['normal','zigzag'];
  const jumps=mixed?['jump','jumpRadial']:['jump'];
  if(obstructed)return jumps.map(kind=>({kind,weight:100/jumps.length}));
  return [...charges.map(kind=>({kind,weight:dash/charges.length})),
    ...jumps.map(kind=>({kind,weight:jump/jumps.length})),{kind:'radial',weight:radial}];
}
function choosePriorityAttack(distance,elapsed=combatElapsed(),obstructed=false,sequence=false) {
  const weights=priorityAttackWeights(distance,elapsed,obstructed,sequence);
  let roll=Math.random()*100;
  for(const {kind,weight} of weights){roll-=weight;if(roll<0)return kind;}
  return weights.at(-1).kind;
}
function startPriorityPattern(enemy,kind,sequence=false) {
  // Standalone radial already fires one burst. A dash or jump can add the
  // same single burst and telegraph used by the original mixed attacks.
  if(sequence&&kind!=='radial'&&Math.random()<SPECIAL_SEQUENCE.radialChance){
    kind=kind==='jump'?'jumpRadial':'normalRadial';
  }
  return kind==='jump'||kind==='jumpRadial'||kind==='radial'?
    startEnemyPattern(enemy,kind):beginBossDash(enemy,kind);
}
function finishPriorityAttack(enemy) {
  resetWallStuck(enemy);
  const sequence=enemy.specialSequence;
  // Every additional pattern gets its own distance-weighted random choice,
  // warning, and normal execution/recovery. No extra cooldown within a burst.
  // Keep the normal 150-unit reach; a target that escaped breaks the sequence.
  if(sequence&&!enemy.dead&&mode==='playing'&&sequence.count<SPECIAL_SEQUENCE.maxPatterns&&
      dist(enemy,player)<PRIORITY_ATTACK.reach&&
      Math.random()<specialSequenceChance(waveNumberAt(combatElapsed()))){
    const kind=choosePriorityAttack(dist(enemy,player),combatElapsed(),false,true);
    if(startPriorityPattern(enemy,kind,true)){
      sequence.count++;
      return;
    }
  }
  enemy.specialSequence=null;
  enemy.patternCooldown=rand(PRIORITY_ATTACK.cooldownMin,PRIORITY_ATTACK.cooldownMax);
}
function schedulePriorityAttack(dt) {
  // Every idle boss/special has its own countdown, even while other
  // priority enemies are attacking. No shared lock or inter-enemy pause.
  for(const enemy of enemies){
    if(enemy.dead||(!enemy.boss&&!enemy.special)||enemy.pattern||enemy.dashState!=='walk')continue;
    enemy.patternCooldown=Math.max(0,(enemy.patternCooldown??PRIORITY_ATTACK.firstMin)-dt);
    const distance=dist(enemy,player);
    if(distance>=PRIORITY_ATTACK.reach)continue;
    const wallEscape=(enemy.wallStuckTime??0)+1e-8>=WALL_STUCK_SECONDS;
    // A full second of real wall blockage triggers an escape jump even
    // during the usual walking cooldown. All other attacks keep their timer.
    if(wallEscape){
      if(time+1e-8<(enemy.wallJumpRetryAt??0))continue;
    }else if(enemy.patternCooldown>0)continue;
    const elapsed=combatElapsed(),sequence=specialSequenceEnabled(enemy,elapsed);
    const kind=choosePriorityAttack(distance,elapsed,wallEscape,sequence);
    const started=startPriorityPattern(enemy,kind,sequence);
    if(started){
      enemy.specialSequence=sequence?{count:1}:null;
      if(wallEscape)enemy.pattern.wallEscape=true;
    }
    // Retry only this monster if a valid landing point is unavailable.
    if(!started){
      if(wallEscape)enemy.wallJumpRetryAt=time+PRIORITY_ATTACK.retry;
      else enemy.patternCooldown=PRIORITY_ATTACK.retry;
    }
  }
}
function aimDashAtPlayer(enemy) {
  const dx=player.x-enemy.x,dy=player.y-enemy.y,distance=Math.hypot(dx,dy);
  // Follow the live target only during the warning, never during travel.
  enemy.dashTargetX=player.x;enemy.dashTargetY=player.y;
  if(distance>1e-6){
    enemy.dashX=dx/distance;enemy.dashY=dy/distance;
  }else if(!Number.isFinite(enemy.dashX)||!Number.isFinite(enemy.dashY)||Math.hypot(enemy.dashX,enemy.dashY)<1e-6){
    enemy.dashX=enemy.facing===-1?-1:1;enemy.dashY=0;
  }
  if(Math.abs(enemy.dashX)>.08)enemy.facing=Math.sign(enemy.dashX);
}
function prepareBossDashLeg(enemy) {
  const plan=enemy.dashPlan;
  aimDashAtPlayer(enemy);
  // Every chained charge has the same nominal world-space distance,
  // independent of distance to the player or wave-scaled dash speed.
  enemy.dashDistance=plan.zigzag?CHAIN_DASH.distance:enemy.dashSpeed*BOSS_CHARGE.dash;
  enemy.dashDuration=enemy.dashDistance/enemy.dashSpeed;
  const burst=plan.radial&&!plan.radialFired&&plan.leg===plan.radialLeg;
  enemy.dashWarning=BOSS_CHARGE.windup;
  enemy.dashTimer=enemy.dashWarning;
  enemy.dashState='windup';
  enemy.dashRays=burst?radialDirections(rand(0,TAU)):null;
}
function beginBossDash(enemy,kind=bossDashKind(enemy)) {
  const zigzag=kind==='zigzag'||kind==='zigzagRadial';
  const radial=kind==='normalRadial'||kind==='zigzagRadial';
  if(radial&&waveNumberAt(combatElapsed())<PATTERN.comboWave)return false;
  resetWallStuck(enemy);
  // Original unscaled pursuit reference for every charged leg; only the
  // chain's distance/duration and its target behavior have changed.
  const dashReference=enemy.baseSpeed===undefined?enemy.speed/(MONSTER_WALK_SPEED_MULTIPLIER*PRIORITY_WALK_SPEED_MULTIPLIER):enemy.baseSpeed*difficultyAt(combatElapsed()).speedMultiplier;
  enemy.dashSpeed=Math.max(BOSS_CHARGE.speed,dashReference*2.5)*(cowardMode?.5:1);
  const legs=zigzag?CHAIN_DASH.minLegs+Math.floor(Math.random()*(CHAIN_DASH.maxLegs-CHAIN_DASH.minLegs+1)):1;
  const radialLeg=radial?Math.floor(Math.random()*legs):-1;
  enemy.dashPlan={kind,zigzag,radial,leg:0,legs,radialLeg,radialFired:false};
  prepareBossDashLeg(enemy);
  return true;
}
function finishBossDashLeg(enemy) {
  const plan=enemy.dashPlan;
  if(plan&&plan.leg+1<plan.legs) {
    plan.leg++;
    prepareBossDashLeg(enemy);
    return;
  }
  enemy.dashPlan=null;enemy.dashRays=null;
  enemy.dashState='recovery';enemy.dashTimer=BOSS_CHARGE.recovery;
}
function dashBoss(enemy,dt) {
  const beforeX=enemy.x,beforeY=enemy.y;
  const duration=Math.min(dt,enemy.dashTimer);
  const distance=(enemy.dashSpeed||BOSS_CHARGE.speed)*duration;
  const steps=Math.max(1,Math.ceil(distance/4));
  const dx=enemy.dashX*distance/steps,dy=enemy.dashY*distance/steps;
  let braked=false;
  for(let step=0;step<steps;step++) {
    const x=enemy.x+dx,y=enemy.y+dy;
    if(blocked(x,y,enemy.r*.72)) {braked=true;break;}
    enemy.x=x;enemy.y=y;
  }
  enemy.dashTimer-=duration;
  if(braked||enemy.dashTimer<=1e-7)finishBossDashLeg(enemy);
  return segmentDistance(player,beforeX,beforeY,enemy.x-beforeX,enemy.y-beforeY);
}

function moveBoss(enemy,dt) {
  const distance=dist(enemy,player);
  if (enemy.dashState==='windup') {
    // The final sample is taken on the very frame that the dash starts.
    aimDashAtPlayer(enemy);
    enemy.dashTimer-=dt;
    if(enemy.dashTimer<=1e-7) {
      enemy.dashState='dash';
      enemy.dashTimer=enemy.dashDuration??BOSS_CHARGE.dash;
      // Fire from the announced origin at launch. At most one chosen leg
      // of a mixed chain carries this warning and shot.
      if(enemy.dashRays){
        if(enemy.dashPlan&&!enemy.dashPlan.radialFired){
          fireEnemyRadial(enemy,{x:enemy.x,y:enemy.y,rays:enemy.dashRays});
          enemy.dashPlan.radialFired=true;
        }
        enemy.dashRays=null;
      }
    }
    return distance;
  }
  if (enemy.dashState==='dash') return dashBoss(enemy,dt);
  if (enemy.dashState==='recovery') {
    enemy.dashTimer-=dt;
    if(enemy.dashTimer<=1e-7) {
      enemy.dashState='walk';
      enemy.dashTimer=0;
      finishPriorityAttack(enemy);
    }
    return distance;
  }
  return followEnemy(enemy,dt);
}

function drawBossLane(enemy,x,y) {
  if(enemy.dashState!=='windup'||enemy.dead) return;
  const length=enemy.dashDistance??(enemy.dashSpeed||BOSS_CHARGE.speed)*(enemy.dashDuration??BOSS_CHARGE.dash);
  const progress=clamp(1-enemy.dashTimer/(enemy.dashWarning??BOSS_CHARGE.windup),0,1);
  ctx.save();
  ctx.lineCap='butt';
  ctx.lineWidth=enemy.r*1.4;
  ctx.strokeStyle='rgba(236,67,88,'+(.23+.13*progress)+')';
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+enemy.dashX*length,y+enemy.dashY*length);ctx.stroke();
  ctx.strokeStyle='#ad345e';
  ctx.lineWidth=1.4;
  ctx.setLineDash([5,4]);
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+enemy.dashX*length,y+enemy.dashY*length);ctx.stroke();
  ctx.restore();
  if(enemy.dashRays&&enemy.dashTimer<=PATTERN.comboRadialWarning+1e-8)drawRadialLanes(enemy.dashRays,x,y);
}

// Revival alone enables the temporary boost. Use the same countdown as damage immunity.
function revivalBoostActive(){return player.revivalBoost&&player.inv>0;}
function effectiveAttackDamage(){return player.damage*PLAYER_ATTACK_MULTIPLIER*(revivalBoostActive()?REVIVAL_ATTACK_MULTIPLIER:1);}
// All incoming attacks use the same invulnerability and revival rules as contact.
function damagePlayer(amount) {
  if(legendMode||mode!=='playing'||player.inv>0)return false;
  const beforeHp=player.hp;
  player.hp=Math.max(beforeHp>=90?10:0,beforeHp-amount);
  player.inv=player.recoveryTime;
  player.revivalBoost=false;
  effects.push({x:player.x,y:player.y-14,vx:0,vy:-27,life:.48,text:'-'+Math.round(beforeHp-player.hp),color:'#ff9690'});
  if(player.hp<=0) {
    if(player.reviveKits>0){player.reviveKits--;player.hp=player.maxHp;player.inv=REVIVAL_SECONDS;player.revivalBoost=true;announce('부활!');updateHUD();}
    else {endGame();return true;}
  }
  useAutomaticMedkits();
  updateHealthVignette();
  ensureEmergencyMedkit();
  return true;
}
function chooseJumpTarget(enemy) {
  const radius=enemy.r*.72;
  if(!blocked(player.x,player.y,radius))return {x:player.x,y:player.y};
  const phase=rand(0,TAU);
  for(const distance of [10,18,28,38,48]){
    for(let i=0;i<16;i++){
      const angle=phase+i*TAU/16,x=player.x+Math.cos(angle)*distance,y=player.y+Math.sin(angle)*distance;
      if(!blocked(x,y,radius))return {x,y};
    }
  }
  return null;
}
function radialDirections(angle) {
  return Array.from({length:PATTERN.projectileCount},(_,i)=>{
    const a=angle+i*TAU/PATTERN.projectileCount;return {dx:Math.cos(a),dy:Math.sin(a)};
  });
}
function startEnemyPattern(enemy,kind) {
  if(kind==='jump'||kind==='jumpRadial'){
    if(kind==='jumpRadial'&&waveNumberAt(combatElapsed())<PATTERN.comboWave)return false;
    const target=chooseJumpTarget(enemy);
    if(!target)return false;
    const combo=kind==='jumpRadial';
    enemy.pattern={kind:'jump',state:'warning',elapsed:0,fromX:enemy.x,fromY:enemy.y,x:target.x,y:target.y,
      rays:combo?radialDirections(rand(0,TAU)):null};
  }else{
    enemy.pattern={kind:'radial',state:'warning',elapsed:0,x:enemy.x,y:enemy.y,rays:radialDirections(rand(0,TAU))};
  }
  resetWallStuck(enemy);
  return true;
}
function fireEnemyRadial(enemy,pattern) {
  const damage=Math.min(enemy.damage*.5,player.maxHp*.18);
  for(const ray of pattern.rays){
    enemyProjectiles.push({x:pattern.x,y:pattern.y,vx:ray.dx*PATTERN.projectileSpeed,vy:ray.dy*PATTERN.projectileSpeed,
      distance:PATTERN.projectileRange,damage});
  }
}
function finishEnemyPattern(enemy) {
  enemy.pattern=null;enemy.jumpHeight=0;
  finishPriorityAttack(enemy);
}
function updateEnemyPattern(enemy,dt) {
  const p=enemy.pattern;
  p.elapsed+=dt;
  if(p.kind==='radial'){
    if(p.elapsed+1e-8>=PATTERN.radialWarning){fireEnemyRadial(enemy,p);finishEnemyPattern(enemy);}
    return;
  }
  if(p.elapsed+1e-8<PATTERN.jumpWarning)return;
  p.state='airborne';
  const progress=clamp((p.elapsed-PATTERN.jumpWarning)/PATTERN.jumpFlight,0,1);
  enemy.x=p.fromX+(p.x-p.fromX)*progress;enemy.y=p.fromY+(p.y-p.fromY)*progress;
  enemy.jumpHeight=49*Math.sin(Math.PI*progress);
  if(progress<1-1e-8)return;
  enemy.x=p.x;enemy.y=p.y;
  effects.push({ring:true,blast:true,x:p.x,y:p.y,r:PATTERN.jumpRadius,life:.46,max:.46,color:'#e74c5e'});
  for(let i=0;i<16;i++){
    const a=i*TAU/16;
    effects.push({x:p.x,y:p.y,vx:Math.cos(a)*90,vy:Math.sin(a)*90,life:.34,color:i%2?'#f8c290':'#bf4758'});
  }
  if(dist(enemy,player)<=PATTERN.jumpRadius+6)damagePlayer(Math.min(enemy.damage*.8,player.maxHp*.30));
  if(p.rays&&mode==='playing')fireEnemyRadial(enemy,p);
  finishEnemyPattern(enemy);
}
function movePriorityEnemy(enemy,dt) {
  if(enemy.pattern){resetWallStuck(enemy);updateEnemyPattern(enemy,dt);return Infinity;}
  if(enemy.dashState!=='walk')resetWallStuck(enemy);
  return (enemy.boss||enemy.special)?moveBoss(enemy,dt):followEnemy(enemy,dt);
}
function updateEnemyProjectiles(dt) {
  const active=[];
  for(const b of enemyProjectiles){
    const step=Math.min(dt,b.distance/PATTERN.projectileSpeed),dx=b.vx*step,dy=b.vy*step;
    if(step<=0)continue;
    if(segmentDistance(player,b.x,b.y,dx,dy)<=PATTERN.projectileRadius+6){
      damagePlayer(b.damage);
      if(mode!=='playing')break;
      continue;
    }
    b.x+=dx;b.y+=dy;b.distance-=PATTERN.projectileSpeed*step;
    if(b.distance>1e-8)active.push(b);
  }
  enemyProjectiles=active;
}
function drawRadialLanes(rays,x,y) {
  ctx.save();
  ctx.strokeStyle='#d62b48aa';ctx.lineWidth=7;ctx.lineCap='round';
  for(const r of rays){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+r.dx*PATTERN.projectileRange,y+r.dy*PATTERN.projectileRange);ctx.stroke();}
  ctx.strokeStyle='#8d1633';ctx.lineWidth=1.4;ctx.setLineDash([5,4]);
  for(const r of rays){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+r.dx*PATTERN.projectileRange,y+r.dy*PATTERN.projectileRange);ctx.stroke();}
  ctx.restore();
}
function patternRadialVisible(p) {
  return !!(p?.rays&&(p.kind!=='jump'||p.elapsed+1e-8>=PATTERN.jumpWarning+PATTERN.jumpFlight-PATTERN.comboRadialWarning));
}
function drawEnemyPattern(enemy,ox,oy) {
  const p=enemy.pattern;
  if(!p||enemy.dead)return;
  const x=p.x-ox,y=p.y-oy;
  ctx.save();
  if(p.kind==='jump'){
    ctx.fillStyle='#ec39564b';ctx.strokeStyle='#b81e40';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(x,y,PATTERN.jumpRadius,0,TAU);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#fff0d7';ctx.lineWidth=1.6;ctx.beginPath();
    ctx.arc(x,y,PATTERN.jumpRadius-3,0,TAU*clamp(p.elapsed/(PATTERN.jumpWarning+PATTERN.jumpFlight),0,1));ctx.stroke();
  }
  if(patternRadialVisible(p))drawRadialLanes(p.rays,x,y);
  ctx.restore();
}
function drawEnemyProjectile(b,ox,oy) {
  const x=b.x-ox,y=b.y-oy;
  ellipse(ctx,x,y,5.2,5.2,'#8d223ccc');
  ellipse(ctx,x,y,3.6,3.6,'#ff5564');
  ellipse(ctx,x-1,y-1,1.4,1.4,'#fff1c9');
}

function hurtEnemy(enemy,amount,fromChalk=false) {
  if (enemy.dead) return;
  if(legendMode&&enemy.special){
    if(!fromChalk)return;
    amount=1;
  }
  enemy.hp=legendMode?Math.max(0,enemy.hp-amount):enemy.hp-amount;
  enemy.flash=.12;
  if (enemy.hp>0) return;
  enemy.dead=true;
  kills++;
  $('kills').textContent=kills;
  heal(player.onKillHeal);
  gems.push({x:enemy.x,y:enemy.y,value:enemy.xp,age:0});
  for (let i=0;i<((enemy.boss||enemy.special)?16:5)&&effects.length<220;i++) {
    const angle=rand(0,TAU);
    effects.push({x:enemy.x,y:enemy.y-7,vx:Math.cos(angle)*rand(15,55),
      vy:Math.sin(angle)*rand(15,55),life:rand(.2,.45),color:MONSTERS[enemy.type].color});
  }
}

function shoot(volleys=1) {
  const targets=enemies.filter(enemy=>!enemy.dead&&dist(enemy,player)<player.range)
    .sort((a,b)=>dist(a,player)-dist(b,player));
  if(!targets.length&&!legendMode)return false;
  const speed=player.boltSpeed;
  if(legendMode){
    // Keep the configured number of chalk projectiles per volley even with no target.
    // Use unassigned chalks as a rotating radial fan.
    for(let volley=0;volley<volleys;volley++){
      player.volleys++;
      for(let i=0;i<player.multi;i++){
        const target=targets[i];
        const direction=target?Math.atan2(target.y+1-(target.jumpHeight||0)-player.y,target.x-player.x):player.volleys*.37+i*TAU/player.multi;
        bullets.push({x:player.x,y:player.y-8,vx:Math.cos(direction)*speed,vy:Math.sin(direction)*speed,
          speed,distance:player.range,damage:Infinity,critical:false,tier:2,hitsLeft:1,hit:null});
      }
    }
    return true;
  }
  for (let volley=0;volley<volleys;volley++) {
    player.volleys++;
    const critical=player.critical>0 && player.volleys%3===0;
    const damage=effectiveAttackDamage()*(critical ? 1+player.critical : 1);
    for (let i=0;i<player.multi;i++) {
      const targetIndex=i%targets.length;
      const target=targets[targetIndex];
      const lane=Math.floor(i/targets.length);
      const count=1+Math.floor((player.multi-1-targetIndex)/targets.length);
      const side=lane%2 ? 1 : -1;
      const spread=lane===0 ? 0 : side*Math.ceil(lane/2)/Math.max(1,Math.ceil((count-1)/2));
      const aim=Math.atan2(target.y+1-(target.jumpHeight||0)-player.y,target.x-player.x);
      const direction=aim+spread*Math.min(.82,.10+.034*count);
      const offset=spread*Math.min(12,1.2*count);
      bullets.push({
        x:player.x-Math.sin(aim)*offset,y:player.y-8+Math.cos(aim)*offset,
        vx:Math.cos(direction)*speed,vy:Math.sin(direction)*speed,
        speed,distance:player.range,damage,critical,tier:chalkTier(level),hitsLeft:player.pierce+1,hit:null
      });
    }
  }
  return true;
}

const HIT_CELL=64;
function createHitGrid() {
  const grid=new Map();
  for (const enemy of enemies) {
    if (enemy.dead) continue;
    const radius=enemy.r+3;
    const x0=Math.floor((enemy.x-radius)/HIT_CELL),x1=Math.floor((enemy.x+radius)/HIT_CELL);
    const y=enemy.y-7-(enemy.jumpHeight||0);
    const y0=Math.floor((y-radius)/HIT_CELL),y1=Math.floor((y+radius)/HIT_CELL);
    for (let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) {
      const key=x+','+y;
      if (!grid.has(key)) grid.set(key,[]);
      grid.get(key).push(enemy);
    }
  }
  return grid;
}

function updateBullets(dt) {
  if (!bullets.length) return;
  const hitGrid=bullets.length*enemies.length>400 ? createHitGrid() : null;
  const active=[];
  for (const bullet of bullets) {
    const step=Math.min(dt,bullet.distance/bullet.speed);
    const dx=bullet.vx*step,dy=bullet.vy*step,stepSquared=dx*dx+dy*dy;
    if (stepSquared<=0) continue;
    let candidates=enemies;
    if (hitGrid) {
      const x0=Math.floor((bullet.x+Math.min(0,dx))/HIT_CELL),x1=Math.floor((bullet.x+Math.max(0,dx))/HIT_CELL);
      const y0=Math.floor((bullet.y+Math.min(0,dy))/HIT_CELL),y1=Math.floor((bullet.y+Math.max(0,dy))/HIT_CELL);
      if ((x1-x0+1)*(y1-y0+1)<=30) {
        if (x0===x1&&y0===y1) candidates=hitGrid.get(x0+','+y0)||[];
        else {
          candidates=new Set();
          for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) {
            const cell=hitGrid.get(x+','+y);
            if(cell) for(const enemy of cell) candidates.add(enemy);
          }
        }
      }
    }
    let contacts=null;
    for (const enemy of candidates) {
      if (enemy.dead||bullet.hit?.has(enemy)) continue;
      const x=enemy.x-bullet.x,y=enemy.y-7-(enemy.jumpHeight||0)-bullet.y,radius=enemy.r+3;
      if(x<Math.min(0,dx)-radius||x>Math.max(0,dx)+radius||
         y<Math.min(0,dy)-radius||y>Math.max(0,dy)+radius) continue;
      const projection=clamp((x*dx+y*dy)/stepSquared,0,1);
      if((x-dx*projection)**2+(y-dy*projection)**2<radius*radius) {
        (contacts??=[]).push({enemy,projection});
      }
    }
    if(contacts) {
      contacts.sort((a,b)=>a.projection-b.projection);
      for(const {enemy} of contacts) {
        if(enemy.dead) continue;
        hurtEnemy(enemy,bullet.damage,true);
        playImpactHit();
        if(--bullet.hitsLeft===0) break;
        (bullet.hit??=new Set()).add(enemy);
      }
    }
    if(bullet.hitsLeft===0) continue;
    bullet.x+=dx;
    bullet.y+=dy;
    bullet.distance-=bullet.speed*step;
    if(bullet.distance>0) active.push(bullet);
  }
  bullets=active;
}

function inputDirection(){let x=(keys.has('ArrowRight')||keys.has('d')?1:0)-(keys.has('ArrowLeft')||keys.has('a')?1:0),y=(keys.has('ArrowDown')||keys.has('s')?1:0)-(keys.has('ArrowUp')||keys.has('w')?1:0);if(pointer!==null){x=joy.dx;y=joy.dy;}let m=Math.hypot(x,y);if(m>1){x/=m;y/=m;}input.x=x;input.y=y;return Math.hypot(x,y);}
canvas.addEventListener('pointerdown',e=>{if(mode!=='playing'||pointer!==null||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();pointer=e.pointerId;joy.x=e.clientX;joy.y=e.clientY;joy.dx=joy.dy=0;try{canvas.setPointerCapture(e.pointerId);}catch(err){}});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer||mode!=='playing')return;e.preventDefault();const dx=e.clientX-joy.x,dy=e.clientY-joy.y,d=Math.hypot(dx,dy),deadzone=4,max=34;const strength=clamp((d-deadzone)/(max-deadzone),0,1);joy.dx=d?dx/d*strength:0;joy.dy=d?dy/d*strength:0;if(strength>.08)$('moveHint').hidden=true;},{passive:false});
function stopPointer(e){if(e.pointerId===pointer){pointer=null;joy.dx=joy.dy=0;}}
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,stopPointer);
window.addEventListener('keydown',e=>{const key=e.key.length===1?e.key.toLowerCase():e.key;if(mode==='playing'&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d',' '].includes(key)){e.preventDefault();if(key===' ')setMode('paused');else{keys.add(key);$('moveHint').hidden=true;}}else if(key==='Escape'){if(mode==='playing')setMode('paused');else if(mode==='paused')setMode('playing');else if(mode==='info')setMode('menu');}});
window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
window.addEventListener('blur',()=>{if(mode==='playing')setMode('paused');else clearInput();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing')setMode('paused');});
function update(dt){
 if(legendMode&&time+dt+1e-8>=LEGEND_SECONDS){beginLegendEnding();return;}
 time+=dt;gameTick+=dt;player.inv=player.inv-dt>1e-9?player.inv-dt:0;
 if(player.inv===0)player.revivalBoost=false;
 player.hp=Math.min(player.maxHp,player.hp+player.regen*dt);
 player.previousX=player.x;player.previousY=player.y;
 previousWalk=walk;previousStride=stride;
 const magnitude=inputDirection();
 const speed=player.speed;
 if(magnitude>.02) {
   if(Math.abs(input.x)>.06) player.face=input.x>0?1:-1;
   moveEntity(player,input.x*speed*dt,input.y*speed*dt,6);
 }
 const traveled=Math.hypot(player.x-player.previousX,player.y-player.previousY);
 walk+=traveled*.21;
 const gait=traveled>0 ? Math.min(1,traveled/(dt*55)) : 0;
 stride+=(gait-stride)*(1-Math.exp(-dt*15));
 if(!legendMode&&waveStartedAt===null){
   const nextWave=Math.floor((time+1e-8)/WAVE_SECONDS);
   if(nextWave>=CLEAR_WAVE_START-1){
     enterClearWave(Math.max(CLEAR_WAVE_START-1,wave));
   }else if(nextWave!==wave){
     const previousFactor=waveHealthFactor(wave+1);
     wave=nextWave;
     if(previousFactor!==waveHealthFactor(wave+1))for(const enemy of enemies)applyWaveHealth(enemy,wave+1);
     announce((wave+1)+' 웨이브 · 몬스터 강화!');
   }
 }else if(!legendMode&&waveClearAt!==null&&time+1e-8>=waveClearAt){
   enterClearWave(wave+1);
 }
 if(!legendMode){unlockVeteranIfEligible();updateLegendProgress();}
 const difficulty=difficultyAt(combatElapsed());
 if(legendMode)updateLegendSpawns(dt,difficulty);
 if (!legendMode&&waveStartedAt===null&&wave+1>=nextSpecialWave) {
   const interval=SPECIAL_WAVE_INTERVAL;
   nextSpecialWave=(Math.floor((wave+1)/interval)+1)*interval;
   scheduleSpecialGroup(1);
 }
 if(!legendMode)retryClearWaveSpawns();
 updateSpecialDrop(difficulty);
 // After wave 15 no new bosses are queued, even if a prior spawn failed.
 // Existing living bosses and ordinary monsters are not removed.
 if(legendMode||wave+1>=BOSS_END_WAVE)nextBossWave=Infinity;
 else if (wave+1>=nextBossWave) {
   const bossType=BOSS_ROTATION[(nextBossWave/(BOSS_WAVE_INTERVAL)-1)%BOSS_ROTATION.length];
   if(spawn(bossType,true,false,difficulty)) {
     announce(nextBossWave+' 웨이브 · '+MONSTERS[bossType].name+' 등장!');
     nextBossWave+=BOSS_WAVE_INTERVAL;
   }
 }
 if(time>=growthUntil) $('growthNotice').hidden=true;
 if (time>announceUntil) $('announcement').classList.remove('visible');
 updateItems(dt);
 if(!legendMode){
 spawnClock-=dt;
 if (spawnClock<=0) {
   // Preserve elapsed spawn credit even when the interval becomes shorter
   // than one simulation step, without accumulating a backlog at capacity.
   const due=1+Math.floor(-spawnClock*difficulty.spawnRate);
   const available=Math.max(0,MAX_ENEMIES-enemies.length-specialDrops.length);
   for (let i=0;i<Math.min(available,due);i++) spawn(randomType(),false,time<8,difficulty);
   spawnClock+=due/difficulty.spawnRate;
 }
 }
 shotClock-=dt;
 if (shotClock<=0) {
   const volleys=1+Math.floor(-shotClock*player.fireRate);
   if (shoot(volleys)) shotClock+=volleys/player.fireRate;
   else shotClock=.12;
 }
 // Select each ready priority enemy's attack independently before movement.
 schedulePriorityAttack(dt);
 // Movement style and wall detours share the same collision geometry as the player.
 for (const e of enemies) {
   if (e.dead) continue;
   e.flash=Math.max(0,e.flash-dt);
   // Update ordinary walking speed even for monsters already on the field.
   // Original spawn HP is preserved except for explicit wave health thresholds.
   if (e.baseSpeed!==undefined) e.speed=monsterWalkingSpeed(e.baseSpeed,difficulty,e.boss||e.special);
   const d=e.boss||e.special?movePriorityEnemy(e,dt):followEnemy(e,dt);
   if(mode!=='playing')return;
   if(d<e.r+6)damagePlayer(e.damage);
   if(mode!=='playing')return;
 }
 updateEnemyProjectiles(dt);
 if(mode!=='playing')return;
 // Separate crowds slightly so each sprite stays legible.
 if(legendMode)separateLegendCrowd();
 else for(let i=0;i<enemies.length;i++){const a=enemies[i];if(a.dead||a.boss||a.special)continue;for(let j=i+1;j<enemies.length;j++){const b=enemies[j];if(b.dead||b.boss||b.special)continue;const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy,min=(a.r+b.r)*.73;if(d2>0.01&&d2<min*min){const d=Math.sqrt(d2),f=(min-d)*.12/d;moveEntity(a,-dx*f,-dy*f,a.r*.72);moveEntity(b,dx*f,dy*f,b.r*.72);}}}
 updateBullets(dt);
 enemies=enemies.filter(enemy=>!enemy.dead&&(enemy.special||dist(enemy,player)<1200));
 updateGems(dt);
 for(const fx of effects){fx.life-=dt;if(!fx.ring){fx.x+=fx.vx*dt;fx.y+=fx.vy*dt;}}effects=effects.filter(f=>f.life>0);
 if(!legendMode){checkClearWave();
 if(waveLevelCredits>0||xp>=xpNeed)levelUp();}if(time-lastHud>.10){lastHud=time;updateHUD();}
}
function drawDiamond(x,y,value){const blue=value>=5?'#79dbe5':'#a5e4a0';pixel(ctx,x-1,y-3,3,1,'#e9ffe0');pixel(ctx,x-3,y-2,7,3,blue);pixel(ctx,x-2,y+1,5,2,'#4baaa2');pixel(ctx,x,y+3,1,1,'#314d63');}
let menuTime=0;
function chalkTier(characterLevel){return characterLevel>=15?2:characterLevel>=5?1:0;}
function characterEvolution(characterLevel){return {glow:characterLevel>=20,wings:characterLevel>=25};}
function drawPlayerEvolution(c,x,y,characterLevel,t,gold=false) {
  const {glow,wings}=characterEvolution(characterLevel);
  if(!glow) return;
  c.save();
  // Outer and inner halos stay behind the normal, unmodified player sprite.
  const pulse=(Math.sin(t*3)+1)/2;
  ellipse(c,x,y-12,16+pulse*2,19+pulse*2,'#fff3a12b');
  ellipse(c,x,y-12,11,15,'#fff8bc55');
  if(wings) {
    // Mirrored pixel-feather wings, gently animated without changing the hitbox.
    const lift=Math.round(Math.sin(t*5)*1.5);
    for(const side of [-1,1]) {
      c.save();c.translate(x,y-11);c.scale(side,1);
      const feather=(d,fill)=>{const shape=new Path2D(d);c.save();c.translate(0,lift);c.fillStyle=fill;c.strokeStyle=gold?'#9b5b15':'#8b9bb2';c.lineWidth=.65;c.lineJoin='round';c.fill(shape);c.stroke(shape);c.restore();};
      feather('M5 2 C8 -9 18 -15 29 -23 C29 -15 26 -8 21 -4 C27 -9 30 -12 32 -13 C31 -5 26 1 20 4 C25 1 28 0 30 0 C27 7 21 10 15 10 C19 10 21 11 23 12 C17 16 10 13 5 8 Z',gold?'#ffe383':'#fffdf5');
      feather('M7 3 C12 -3 19 -8 25 -15 C24 -7 19 -1 13 4 Z',gold?'#fff4bb':'#d9e4f0');
      feather('M8 6 C14 3 21 0 26 -4 C23 3 17 7 11 9 Z',gold?'#eeaf36':'#e5edf5');
      feather('M8 9 C13 8 19 7 23 5 C20 11 14 13 8 11 Z',gold?'#ffc956':'#f2f5fa');
      c.restore();
    }
  }
  for(let i=0;i<5;i++) {
    const a=t*.8+i*TAU/5, radius=wings?27:14;
    const sx=x+Math.cos(a)*radius,sy=y-12+Math.sin(a)*17;
    pixel(c,sx-2,sy,5,1,'#fff7b0');pixel(c,sx,sy-2,1,5,'#fffdeb');
  }
  c.restore();
}
// Reuse two tiny transparent canvases. Outline follows the exact animated sprite alpha,
// rather than a rectangular flash or a circle, and never affects collision geometry.
let revivalRenderLayers=null;
function drawRevivalStudent(c,x,y,who,phase,facing,strength) {
  const width=32,height=40,originX=16,originY=31;
  if(!revivalRenderLayers) {
    const sprite=document.createElement('canvas'),mask=document.createElement('canvas');
    sprite.width=mask.width=width*RESOLUTION;
    sprite.height=mask.height=height*RESOLUTION;
    revivalRenderLayers={sprite,mask,spriteCtx:sprite.getContext('2d'),maskCtx:mask.getContext('2d')};
  }
  const {sprite,mask,spriteCtx:s,maskCtx:m}=revivalRenderLayers;
  s.setTransform(RESOLUTION,0,0,RESOLUTION,0,0);
  s.globalCompositeOperation='source-over';
  s.clearRect(0,0,width,height);
  spriteStudent(s,originX,originY,who,phase,facing,1,0,strength,false);
  // Create the opaque red silhouette from the sprite's alpha before tinting the body.
  m.setTransform(RESOLUTION,0,0,RESOLUTION,0,0);
  m.globalCompositeOperation='source-over';
  m.clearRect(0,0,width,height);
  m.imageSmoothingEnabled=false;
  m.drawImage(sprite,0,0,width,height);
  m.globalCompositeOperation='source-in';
  m.fillStyle='#e1263a';m.fillRect(0,0,width,height);
  m.globalCompositeOperation='source-over';
  // Bright white interior, preserving a hint of the original face and uniform details.
  s.globalCompositeOperation='source-atop';
  s.fillStyle='rgba(255,255,255,.90)';s.fillRect(0,0,width,height);
  s.globalCompositeOperation='source-over';
  const left=x-originX,top=y-originY;
  c.save();
  c.imageSmoothingEnabled=false;
  ellipse(c,x,y-12,17,22,'#ffffff28');
  ellipse(c,x,y-12,13,18,'#ffffff46');
  ellipse(c,x,y+2,7,2.6,'#17283e80');
  for(const [dx,dy] of [[-3,0],[3,0],[0,-3],[0,3],[-2,-2],[2,-2],[-2,2],[2,2]]) {
    c.drawImage(mask,left+dx,top+dy,width,height);
  }
  c.drawImage(sprite,left,top,width,height);
  c.restore();
}
function drawChalk(c,bullet,x,y) {
  const tier=bullet.tier||0,critical=bullet.critical;
  const length=tier===2?9:tier===1?7:critical?6:4;
  const ux=bullet.vx/bullet.speed,uy=bullet.vy/bullet.speed;
  function line(back,front,width,color){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();
    c.moveTo(x-ux*back,y-uy*back);c.lineTo(x+ux*front,y+uy*front);c.stroke();
  }
  if(tier===2) {
    line(length+5,0,5.4,'#fb615a55');line(length,0,4.5,'#dc343a');
    line(length-1,.1,2.5,'#64152b');line(1.8,.5,1.1,'#ff946e');
  } else if(tier===1) {
    line(length+4,0,4.8,'#ffdf7355');line(length,0,3.8,'#b67529');
    line(length-1,0,2.1,'#fff3a0');line(2,.3,1.1,'#fffef4');
  } else {
    line(length,0,critical?2.8:2.4,critical?'#995081':'#625c9d');
    line(length-1,0,1.25,critical?'#ffe2a0':'#fff2bd');
  }
}
function cameraAt(blend) {
  if(mode==='menu'||mode==='info') {
    return {x:160+Math.sin(menuTime*.28)*39,y:182+Math.sin(menuTime*.36)*8};
  }
  return {x:player.previousX+(player.x-player.previousX)*blend,
    y:player.previousY+(player.y-player.previousY)*blend};
}
function render(t,blend=1) {
 const menuMode=mode==='menu'||mode==='info';
 const camera=cameraAt(blend);
 const ox=camera.x-W/2,oy=camera.y-H/2;
 ctx.fillStyle='#879eac';ctx.fillRect(0,0,W,H);
 for(let iy=Math.floor(oy/TILE);iy<=Math.floor((oy+H)/TILE);iy++) {
   for(let ix=Math.floor(ox/TILE);ix<=Math.floor((ox+W)/TILE);ix++) {
     ctx.drawImage(getTile(ix,iy),ix*TILE-ox,iy*TILE-oy,TILE,TILE);
   }
 }
 if(menuMode) {
   spriteStudent(ctx,160-ox,210-oy,'boy',menuTime*3,1,1,0,.28);
   spriteStudent(ctx,186-ox,216-oy,'girl',menuTime*3,-1,1,0,.28);
   for(let i=0;i<5;i++) {
     const e={type:i,x:88+i*35,y:234+Math.sin(i*2+menuTime)*7,phase:i,flash:0,boss:false};
     drawMonster(ctx,e,e.x-ox,e.y-oy,menuTime);
   }
   return;
 }
 for (const item of pickups) if (item.x>=ox-10&&item.x<=ox+W+10&&item.y>=oy-10&&item.y<=oy+H+18) {
   drawItem(item,Math.round(item.x-ox),Math.round(item.y-oy));
 }
 for(const g of gems)if(g.x>ox-14&&g.x<ox+W+14&&g.y>oy-14&&g.y<oy+H+14){
   const x=g.x-ox,y=g.y-oy;
   if(g.magnetTime!==undefined){
     const a=Math.atan2(player.y-6-g.y,player.x-g.x);
     ctx.save();ctx.strokeStyle='#d8fff2bb';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-Math.cos(a)*11,y-Math.sin(a)*11);ctx.lineTo(x,y);ctx.stroke();ctx.restore();
   }
   drawDiamond(Math.round(x),Math.round(y),g.value);
 }
 drawSpecialDrop(ox,oy);
 const px=W/2,py=H/2;
 const inView=enemies.filter(e=>e.x>ox-34&&e.x<ox+W+34&&e.y>oy-38&&e.y<oy+H+45);
 for(const enemy of enemies){
   if(enemy.boss||enemy.special)drawBossLane(enemy,enemy.x-ox,enemy.y-oy);
   drawEnemyPattern(enemy,ox,oy);
 }
 const revived=revivalBoostActive(),legendGlow=mode==='legendEnding';
 const entities=inView.concat(revived?[]:[player]).sort((a,b)=>(a===player?camera.y:a.y)-(b===player?camera.y:b.y));
 if(revived)entities.push(player);
 for(const entity of entities) {
   if(entity===player) {
     const phase=previousWalk+(walk-previousWalk)*blend;
     const strength=previousStride+(stride-previousStride)*blend;
     drawPlayerEvolution(ctx,px,py,legendMode?25:level,gameTick,legendMode);
     if(revived)drawRevivalStudent(ctx,px,py,character,phase,player.face,strength);
     else spriteStudent(ctx,px,py,character,phase,player.face,1,Math.min(.33,player.inv*.6),strength,true,legendMode);
     pixel(ctx,px-4,py-30,8,2,'#83bc68');
     pixel(ctx,px-2,py-28,4,1,'#83bc68');
   } else if(entity.jumpHeight>0){
     ellipse(ctx,entity.x-ox,entity.y-oy,entity.r,5,'#243a5266');
     drawMonster(ctx,{...entity,airborne:true},entity.x-ox,entity.y-oy-entity.jumpHeight,gameTick);
   }else drawMonster(ctx,entity,entity.x-ox,entity.y-oy,gameTick);
 }
 drawFallingSpecial(ox,oy);
 for(const b of enemyProjectiles)if(b.x>=ox-8&&b.x<=ox+W+8&&b.y>=oy-8&&b.y<=oy+H+8)drawEnemyProjectile(b,ox,oy);
 for(const bullet of bullets) {
   const x=bullet.x-ox,y=bullet.y-oy;
   if(x<-7||x>W+7||y<-7||y>H+7) continue;
   drawChalk(ctx,bullet,x,y);
 }
 for(const enemy of inView) drawMonsterSpeech(ctx,enemy,enemy.x-ox,enemy.y-oy,gameTick);
 for(const fx of effects){if(fx.ring){ctx.save();ctx.globalAlpha=fx.life/fx.max;
     ctx.strokeStyle=fx.color;ctx.lineWidth=2;
     if(fx.blast){
       const progress=1-fx.life/fx.max;
       ctx.beginPath();ctx.arc(fx.x-ox,fx.y-oy,fx.r*(.2+.8*Math.sqrt(progress)),0,TAU);
       ctx.fillStyle=fx.color;ctx.globalAlpha*=.25;ctx.fill();ctx.globalAlpha=fx.life/fx.max;ctx.stroke();
     }
     ctx.beginPath();ctx.arc(fx.x-ox,fx.y-oy,fx.r*(1.06-fx.life/fx.max*.08),0,TAU);ctx.stroke();ctx.restore();}else if(fx.text){ctx.font='bold 9px system-ui,sans-serif';ctx.textAlign='center';ctx.fillStyle=fx.color;ctx.fillText(fx.text,fx.x-ox,fx.y-oy);}else pixel(ctx,fx.x-ox,fx.y-oy,2,2,fx.color);}
 // Indicators for out-of-view bosses.
 for(const e of enemies)if((e.boss||e.special)&&(e.x<ox||e.x>ox+W||e.y<oy||e.y>oy+H)){const a=Math.atan2(e.y-player.y,e.x-player.x),s=Math.min((W/2-12)/Math.max(Math.abs(Math.cos(a)),.001),(H/2-34)/Math.max(Math.abs(Math.sin(a)),.001));const x=W/2+Math.cos(a)*s,y=H/2+Math.sin(a)*s;ctx.fillStyle=e.special?'#d95060':'#f6ba70';ctx.beginPath();ctx.moveTo(x+Math.cos(a)*5,y+Math.sin(a)*5);ctx.lineTo(x+Math.cos(a+2.5)*5,y+Math.sin(a+2.5)*5);ctx.lineTo(x+Math.cos(a-2.5)*5,y+Math.sin(a-2.5)*5);ctx.closePath();ctx.fill();}
 if(legendGlow){
   const progress=clamp(legendFinishElapsed/LEGEND_FINISH_SECONDS,0,1);
   const light=ctx.createRadialGradient(px,py-11,0,px,py-11,Math.max(W,H)*(.18+.65*progress));
   light.addColorStop(0,'rgba(255,255,235,'+(.75+.25*progress)+')');
   light.addColorStop(.24,'rgba(255,235,150,'+(.42+.34*progress)+')');
   light.addColorStop(1,'rgba(255,255,250,0)');
   ctx.fillStyle=light;ctx.fillRect(0,0,W,H);
   ctx.fillStyle='rgba(255,255,245,'+(.04+.94*progress*progress)+')';
   ctx.fillRect(0,0,W,H);
 }
 if(pointer!==null&&mode==='playing'){const rect=canvas.getBoundingClientRect(),x=(joy.x-rect.left)*W/(cssW||1),y=(joy.y-rect.top)*H/(cssH||1);ellipse(ctx,x,y,21,21,'#15233b55');ctx.lineWidth=1;ctx.strokeStyle='#eff4d1a2';ctx.beginPath();ctx.arc(x,y,21,0,TAU);ctx.stroke();ellipse(ctx,x+joy.dx*14,y+joy.dy*14,8,8,'#d8efb993');}
}
resize();
if (document.fonts?.load) {
  document.fonts.load('700 12px "City Signs"','수학학원 성찰문').then(()=>{
    STORE_SPRITES.clear();
    tileCache.clear();
  }).catch(()=>{});
}
const FIXED_STEP=1/90;
let last=performance.now(),accumulator=0;
function loop(now) {
  const dt=clamp((now-last)/1000,0,.08);
  last=now;
  if (mode==='playing') {
    accumulator+=dt;
    while(accumulator+1e-9>=FIXED_STEP&&mode==='playing') {
      update(FIXED_STEP);
      accumulator-=FIXED_STEP;
    }
  } else {
    accumulator=0;
    if(mode==='legendEnding')advanceLegendEnding(dt);
    if(mode==='menu'||mode==='info') menuTime+=dt;
  }
  render(now/1000,mode==='playing'?clamp(accumulator/FIXED_STEP,0,1):1);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
})();
