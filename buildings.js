'use strict';

function drawCitySign(ctx,text,x,y,color,height=10,maxWidth=90) {
  ctx.save();
  ctx.font='700 '+(height+1)+'px "City Signs", "Noto Sans KR", "Noto Sans CJK KR", system-ui, sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillStyle=color;
  ctx.fillText(text,x,y+height*.55,maxWidth);
  ctx.restore();
}

const CITY_SHOPS = [
  {name:'CU',draw:cuStore}, {name:'GS25',draw:gsStore},
  {name:'BBQ 치킨',draw:bbqStore}, {name:'BHC 치킨',draw:bhcStore},
  {name:'한솥도시락',draw:hansotStore}, {name:'동대문 엽기떡볶이',draw:spicyStore},
  {name:'올리브영',draw:oliveStore}, {name:'CGV',draw:cinemaStore},
  {name:'수학학원',draw:mathAcademy}, {name:'영어학원',draw:englishAcademy},
  {name:'돼지고깃집',draw:grillStore}, {name:'파스타 가게',draw:pastaStore},
  {name:'이탈리아 음식점',draw:italianStore}
];

function rect(ctx,x,y,w,h,color) {
  ctx.fillStyle=color;
  ctx.fillRect(x,y,w,h);
}
function polygon(ctx,points,color) {
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fill();
}
function volume(c,x,y,w,h,roof,front,side,depth=9) {
  const b=y+h;
  polygon(c,[[x,y],[x+depth,y-depth],[x+w+depth,y-depth],[x+w,y]],roof);
  polygon(c,[[x+w,y],[x+w+depth,y-depth],[x+w+depth,b-depth],[x+w,b]],side);
  rect(c,x,y,w,h,front);
  rect(c,x+1,y,w-2,2,'#fff4d279');
  rect(c,x,b-2,w,2,'#24405075');
}
function glass(c,x,y,w,h,{frame='#446471',glass='#82c7d3',scene='sky'}={}) {
  rect(c,x,y,w,h,frame);
  rect(c,x+2,y+2,w-4,h-4,glass);
  if (scene==='shelf') {
    for (let row=y+6;row<y+h-2;row+=5) {
      rect(c,x+4,row,w-8,1,'#47787a');
      for (let col=x+4;col<x+w-4;col+=4) rect(c,col,row-3,2,3,[(row%2?'#fff3a7':'#fb9382'),'#f6f4c5','#b4e2a3'][(col+row)%3]);
    }
  } else if (scene==='dining') {
    for (let col=x+5;col<x+w-4;col+=13) {
      rect(c,col,y+h-11,8,2,'#b56d46');
      rect(c,col+2,y+h-13,4,2,'#fff2af');
      rect(c,col+3,y+h-9,2,5,'#6b5750');
    }
    rect(c,x+4,y+5,w-8,1,'#ffe4a5');
  } else {
    polygon(c,[[x+3,y+h-4],[x+3,y+h-9],[x+w-5,y+3],[x+w-3,y+3],[x+w-4,y+8]],'#dcfff455');
  }
  for (let col=x+14;col<x+w-4;col+=14) rect(c,col,y+1,2,h-2,frame);
}
function door(c,x,y,w,h,frame='#3e6774',pane='#8bd3d3') {
  glass(c,x,y,w,h,{frame,glass:pane});
  rect(c,x+w-5,y+Math.floor(h*.55),2,3,'#ffebad');
  rect(c,x-1,y+h,w+2,2,'#e4e4d8');
}
function brick(c,x,y,w,h,a,b) {
  rect(c,x,y,w,h,a);
  for (let row=0;row<h;row+=5) {
    rect(c,x,y+row,w,1,b);
    for (let col=(row%2)*5;col<w;col+=10) rect(c,x+col,y+row,1,Math.min(5,h-row),b);
  }
}
function stripeAwning(c,x,y,w,a,b) {
  rect(c,x,y,w,8,a);
  for(let i=0;i<w;i+=8) rect(c,x+i,y,Math.min(w-i,4),7,b);
  rect(c,x,y+7,w,2,'#53537c50');
}
function sign(c,text,x,y,w,bg,ink) {
  rect(c,x,y,w,15,bg);
  rect(c,x,y,w,2,'#ffffff45');
  drawCitySign(c,text,x+w/2,y+2,ink,11,w-6);
}
function plant(c,x,y,a='#44b77b',b='#a0df79') {
  rect(c,x-3,y+3,8,5,'#b97a61');
  rect(c,x-4,y,10,4,'#eee1b7');
  rect(c,x-6,y-5,13,6,a);
  rect(c,x-3,y-8,8,7,b);
  rect(c,x+1,y-3,5,3,a);
}
function slab(c,x,y,w,h,light='#fcf1d0',dark='#c9b8a1') {
  rect(c,x,y,w,h,light);
  rect(c,x,y+h-2,w,2,dark);
}
function cuStore(c) {
  volume(c,5,35,84,48,'#e8d9f9','#e9edf1','#96afbd',6);
  volume(c,14,26,67,12,'#f9f4ff','#b899d6','#a58cbb',6);
  rect(c,22,20,44,2,'#fffaf7');
  rect(c,61,27,18,7,'#c6a5e9');
  rect(c,5,38,84,17,'#8244b6');
  rect(c,12,44,22,4,'#c9ed5f');
  rect(c,58,44,25,4,'#c9ed5f');
  drawCitySign(c,'CU',46,41,'#fbfff4');
  glass(c,9,57,51,23,{scene:'shelf',glass:'#a6daf0',frame:'#7099a1'});
  door(c,61,57,13,24,'#779ba7','#62bccc');
  rect(c,77,57,9,22,'#fff9ec');
  for(let row=60;row<76;row+=5) rect(c,80,row,4,3,row%2?'#ba8bdd':'#a5cf5c');
  slab(c,4,83,90,4);
}
function gsStore(c) {
  volume(c,5,25,84,60,'#c4ded9','#d4e1e1','#678c9b',8);
  for(let row=29;row<44;row+=5) rect(c,6,row,82,1,'#a6b9c0');
  for(let col=17;col<78;col+=18) rect(c,col,27,1,17,'#a6b9c0');
  rect(c,9,41,75,14,'#496573');
  rect(c,10,39,75,4,'#3ed6e6');
  rect(c,10,41,3,12,'#3ed6e6');rect(c,82,41,3,12,'#3ed6e6');
  drawCitySign(c,'GS25',47,42,'#f3fff8',10,48);
  glass(c,7,57,31,26,{scene:'shelf',glass:'#b0dbdc'});
  door(c,39,55,24,28,'#466a81','#90dce3');
  glass(c,64,57,22,26,{scene:'shelf',glass:'#b9dcd6'});
  rect(c,8,54,78,2,'#96a8b0');
  slab(c,6,85,82,4,'#e0ebde','#becfca');
}
function bbqStore(c) {
  volume(c,8,20,78,68,'#b8c5d5','#d7d8dd','#7a8c9b',10);
  rect(c,11,36,33,45,'#ee5261');
  rect(c,49,26,33,55,'#ee5261');
  glass(c,14,40,27,21,{frame:'#564758',glass:'#82bbcc'});
  glass(c,53,30,25,30,{frame:'#594452',glass:'#6eb3cb'});
  glass(c,15,65,25,17,{scene:'dining',glass:'#ffca84',frame:'#754a4a'});
  door(c,54,64,22,19,'#572e49','#ffb575');
  sign(c,'BBQ 치킨',11,22,64,'#703149','#fff3ce');
  rect(c,56,83,20,2,'#a96763');
  slab(c,49,87,35,4);
  plant(c,88,86);
}
function bhcStore(c) {
  volume(c,5,36,84,49,'#ecb5a2','#d58668','#ab6b60',7);
  brick(c,6,38,81,20,'#d78969','#f6bc9c');
  sign(c,'BHC 치킨',17,40,61,'#335676','#ffe359');
  rect(c,6,58,82,24,'#364b63');
  door(c,10,60,17,22,'#30475d','#8bd1dc');
  glass(c,29,59,34,24,{scene:'dining',frame:'#334e60',glass:'#d4d6a5'});
  rect(c,65,60,19,21,'#fff0b8');
  for(let i=0;i<4;i++) {
    rect(c,69,63+i*4,4,3,'#d88852');
    rect(c,74,64+i*4,6,1,'#72828d');
  }
  slab(c,4,85,89,4,'#efcbb8','#c3a49e');
}
function hansotStore(c) {
  volume(c,8,44,80,39,'#c8d2db','#414d5c','#293d4c',7);
  volume(c,17,34,63,12,'#e7eff9','#7d9fb3','#5d8190',4);
  rect(c,12,61,73,22,'#ffc65c');
  glass(c,15,62,25,20,{scene:'dining',glass:'#ffc67c',frame:'#4f525b'});
  door(c,42,61,20,22,'#47555c','#efa777');
  glass(c,64,62,19,20,{scene:'shelf',glass:'#ffcd8e',frame:'#5b5b5e'});
  stripeAwning(c,10,56,77,'#373f4e','#f0c65d');
  sign(c,'한솥도시락',9,42,78,'#283b4c','#ffdd76');
  slab(c,6,84,86,5,'#f4ead2','#c6b79c');
}
function spicyStore(c) {
  volume(c,7,30,81,55,'#dce0e7','#a4aab2','#727b88',8);
  for(let row=34;row<80;row+=6) rect(c,8,row,79,1,'#c9cdd4');
  for(let col=18;col<87;col+=16) rect(c,col,32,1,49,'#878f9a');
  glass(c,14,35,27,11);glass(c,46,34,28,12);
  rect(c,7,47,80,19,'#eb414d');
  drawCitySign(c,'동대문',46,47.5,'#fff8de',7,75);
  drawCitySign(c,'엽기떡볶이',46,55,'#fffde3',10,75);
  glass(c,9,67,36,15,{scene:'dining',frame:'#504c53',glass:'#f1be86'});
  door(c,46,66,14,17,'#464d53','#d3b58f');
  rect(c,62,67,22,15,'#ef7460');
  rect(c,66,72,14,6,'#fff1da');rect(c,68,73,10,3,'#c84d49');
  slab(c,6,85,87,4);
}
function oliveStore(c) {
  volume(c,8,19,80,67,'#e3fff1','#77b8ad','#488a85',9);
  glass(c,12,23,67,43,{frame:'#4a8b85',glass:'#9ed4cf'});
  for (const [y,wave] of [[25,0],[40,4],[54,1]]) {
    polygon(c,[[5,y],[23,y-2],[46,y+2+wave],[70,y+wave],[91,y-4],[95,y],[72,y+5+wave],[46,y+7+wave],[23,y+4],[5,y+5]],'#e7f4d7');
    rect(c,87,y-3,5,4,'#ffffff');
  }
  glass(c,10,67,26,18,{scene:'shelf',glass:'#f2bfd3',frame:'#3b786a'});
  door(c,37,64,25,21,'#3e7a6e','#92d9c3');
  glass(c,64,68,22,17,{scene:'shelf',glass:'#bce2ab',frame:'#3b786a'});
  sign(c,'올리브영',17,55,63,'#246f52','#e4fc98');
  slab(c,4,86,91,4,'#e2efe1','#b1cbba');
  plant(c,8,91);plant(c,89,91);
}
function cinemaStore(c) {
  volume(c,6,17,82,70,'#c9d6e8','#b68779','#716477',8);
  glass(c,13,22,65,34,{frame:'#526682',glass:'#829ec4'});
  brick(c,6,31,9,52,'#c78369','#eeb69e');
  brick(c,79,31,9,52,'#be8069','#eeb69e');
  const posterColors=['#ffc85c','#e58da9','#abdbed','#efa67c'];
  for(let i=0;i<4;i++) {
    const x=15+i*16;
    rect(c,x,40,13,16,'#4f4b6a');rect(c,x+2,42,9,10,posterColors[i]);
    rect(c,x+4,45,4,4,'#fff8bd');rect(c,x+3,53,6,1,'#e7ddc8');
  }
  door(c,29,63,36,23,'#594c62','#a6c3db');
  sign(c,'CGV',8,56,79,'#fff0c2','#c93660');
  for(let x=12;x<86;x+=6) rect(c,x,70,2,2,'#f2a65b');
  for(let i=0;i<3;i++) slab(c,24-i*3,85+i*3,46+i*6,3,'#edd9ba','#bba196');
}
function mathAcademy(c) {
  volume(c,11,18,65,69,'#dfebfa','#c3cce5','#889cb9',11);
  for(let row=23;row<69;row+=14) glass(c,15,row,56,11,{glass:'#9bbbe0',frame:'#6382b2'});
  rect(c,19,46,46,4,'#b08bce');
  rect(c,67,23,13,42,'#5b65ac');
  for(let i=0;i<4;i++) drawCitySign(c,[...'수학학원'][i],73,25+i*9,'#fff5a9',7);
  sign(c,'수학학원',11,60,58,'#686bb4','#fff4cf');
  door(c,25,73,22,13,'#6681a7','#98c2df');
  rect(c,49,75,19,9,'#96bce1');
  slab(c,8,87,75,4,'#e1e3ec','#9dacc3');
}
function englishAcademy(c) {
  volume(c,8,24,75,63,'#ffe3b7','#e9d8b7','#ac9e95',9);
  rect(c,11,32,66,25,'#6fbaae');
  for(let x=13;x<74;x+=17) glass(c,x,32,14,25,{frame:'#436d80',glass:'#9ddcd7'});
  rect(c,12,50,64,3,'#68a69c');
  sign(c,'영어학원',13,56,63,'#edb269','#613e57');
  rect(c,79,34,9,32,'#2e968d');
  for(let i=0;i<3;i++) rect(c,82,39+i*8,3,4,'#e9ffdb');
  glass(c,14,72,30,13,{glass:'#b5deec'});
  door(c,51,71,18,15,'#5a777d','#9acfc9');
  slab(c,8,87,81,4);
}
function grillStore(c) {
  volume(c,9,42,77,44,'#cfa08d','#465b69','#5f514e',8);
  brick(c,10,44,74,14,'#c58a71','#efb899');
  sign(c,'돼지고깃집',11,46,73,'#fff0cc','#be454d');
  rect(c,10,62,75,4,'#f15861');
  glass(c,13,66,29,17,{scene:'dining',frame:'#4e4860',glass:'#ffc799'});
  door(c,46,66,20,18,'#514455','#d1a0a7');
  glass(c,67,66,16,17,{frame:'#565567',glass:'#e29b95'});
  rect(c,7,75,3,8,'#ffa868');rect(c,86,75,3,8,'#ffa868');
  slab(c,7,86,85,4,'#ebc4a6','#a8888a');
}
function pastaStore(c) {
  volume(c,8,30,77,55,'#f5ede3','#e5dfd7','#a7b9ba',8);
  glass(c,14,32,22,16,{frame:'#6b8995',glass:'#a2c9db'});
  glass(c,46,32,30,16,{frame:'#6b8995',glass:'#a2c9db'});
  sign(c,'파스타',8,49,78,'#bc885d','#fff5d8');
  rect(c,10,51,18,1,'#e9bb89');rect(c,56,61,26,1,'#986c55');
  glass(c,10,65,26,17,{scene:'dining',glass:'#d0d6ab',frame:'#3f6166'});
  door(c,37,64,22,19,'#435963','#9bcac5');
  glass(c,60,65,22,17,{scene:'dining',glass:'#ead8ac'});
  plant(c,10,88);
  slab(c,17,86,71,3,'#ede3ce','#c3b5a4');
}
function italianStore(c) {
  volume(c,9,42,78,42,'#d2b2ab','#585867','#746776',6);
  brick(c,10,43,75,14,'#77767e','#ada2a3');
  sign(c,'이탈리아',12,50,73,'#4e5869','#ffe386');
  glass(c,11,65,27,17,{scene:'dining',glass:'#ebb68c',frame:'#434d63'});
  door(c,38,65,22,17,'#4c5463','#c1dbcb');
  glass(c,61,65,23,17,{scene:'dining',glass:'#f4c597'});
  rect(c,5,84,86,17,'#cb9e79');
  for(let i=86;i<101;i+=3) rect(c,5,i,86,1,'#a87a64');
  for(const x of [19,50,73]) {
    rect(c,x-4,91,11,5,'#faf2d9');
    rect(c,x,95,3,4,'#e9d5bb');
    rect(c,x-7,94,3,4,'#fff9df');rect(c,x+8,94,3,4,'#fff9df');
  }
  plant(c,11,92);plant(c,87,91);
}

// Original pixel facades inspired by shared street features, not copied photos.
const FACADES={
  brick:{roof:'#f4b594',wall:'#b96e53',side:'#9e5848',glass:'#8dcbc9',frame:'#5f594f',floors:2},
  glass:{roof:'#c7e6eb',wall:'#85bcca',side:'#62899d',glass:'#a8e2e6',frame:'#526d88',floors:3},
  commercial:{roof:'#e1e5e9',wall:'#c4cbd3',side:'#8898ad',glass:'#8bc2d7',frame:'#5a7190',floors:3},
  cafe:{roof:'#fbe7b8',wall:'#e6dcc7',side:'#a6b8b0',glass:'#9ccfd1',frame:'#5c756d',floors:1},
  market:{roof:'#f2cf8f',wall:'#e2b5a0',side:'#bb9186',glass:'#b6d5c8',frame:'#6f7c73',floors:1},
  heritage:{roof:'#b2a49b',wall:'#f5e1c1',side:'#c4af95',glass:'#b4cee0',frame:'#79685b',floors:1},
  apartment:{roof:'#eae6db',wall:'#e3ded1',side:'#b0b7bc',glass:'#91c9db',frame:'#7b91a4',floors:3},
  tile:{roof:'#dbe7d6',wall:'#d5e3d6',side:'#9bb7b7',glass:'#96ced4',frame:'#587e89',floors:2}
};
function facadeUpper(c,style,variant) {
  const f=FACADES[style],variantColors=['#d2ede4','#f5dcb6','#c3d6e5','#f3c1b6'];
  // Upper floors remain behind the full franchise ground-floor illustration.
  volume(c,6,15,83,55,f.roof,f.wall,f.side,7);
  if(style==='brick')brick(c,7,17,81,44,f.wall,'#e3a58a');
  if(style==='tile') for(let y=19;y<63;y+=5)rect(c,7,y,80,1,'#adc5b6');
  if(style==='heritage'){
    polygon(c,[[3,19],[11,8],[83,8],[95,19]],'#526676');
    for(let x=9;x<92;x+=6)rect(c,x,16,2,4,'#81929c');
  }else{
    rect(c,7,15,81,3,'#f9f6e185');
    rect(c,16+variant*7,7,15,7,variantColors[variant]);rect(c,19+variant*7,5,12,3,f.roof);
    rect(c,68,8,15,5,'#647f88');for(let x=70;x<81;x+=3)rect(c,x,9,1,3,'#aac4c5');
  }
  const floors=f.floors,fh=Math.floor(40/floors);
  for(let row=0;row<floors;row++){
    const y=21+row*fh;
    if(style==='glass'){
      glass(c,11,y,72,fh-3,{glass:f.glass,frame:f.frame});
      rect(c,12,y+fh-3,71,2,'#d8f0ef');
    }else{
      for(let x=11;x<79;x+=style==='commercial'?23:19){
        glass(c,x,y,style==='commercial'?19:15,fh-3,{glass:f.glass,frame:f.frame});
        if(style==='apartment')rect(c,x-1,y+fh-4,17,2,'#e8e0ce');
      }
    }
  }
  if(style==='commercial'||style==='market'){
    for(const [i,x] of [7,78].entries()){
      rect(c,x,22,10,29,variantColors[(variant+i)%4]);
      for(let y=25;y<48;y+=7)rect(c,x+2,y,6,3,i?'#4d7b8c':'#986b7a');
    }
  }
  if(style==='cafe')for(const x of [17,39,61])plant(c,x,49);
  if(style==='apartment')for(let x=10;x<80;x+=19)rect(c,x,60,13,4,'#91a6ac');
}
const STORE_SPRITES = new Map();
function drawStorefront(ctx,x,y,width,shop,height=96,facade='standalone',variant=0) {
  const key=shop.name+'|'+facade+'|'+variant;
  if (!STORE_SPRITES.has(key)) {
    const image=document.createElement('canvas');
    image.width=200; image.height=208;
    const c=image.getContext('2d');
    c.setTransform(2,0,0,2,0,0);
    polygon(c,[[5,83],[82,82],[99,92],[19,96]],'#38718435');
    if(FACADES[facade]){
      facadeUpper(c,facade,variant);
      // Lower floors keep the recognizable complete branded façade.
      // Enlarge its width and maintain its original aspect/detail.
      c.save();c.translate(0,27);c.scale(1,.75);shop.draw(c);c.restore();
    }else shop.draw(c);
    if(STORE_SPRITES.size>=128)STORE_SPRITES.delete(STORE_SPRITES.keys().next().value);
    STORE_SPRITES.set(key,image);
  }
  ctx.drawImage(STORE_SPRITES.get(key),x,y,width,height);
}

function cityHash(x,y) {
  let n=Math.imul(x,374761393)+Math.imul(y,668265263);
  n=Math.imul(n^(n>>>13),1274126177);
  return ((n^(n>>>16))>>>0)/4294967296;
}

const DISTRICTS = [
  // Keep the original eight starting collision layouts, but redo appearances.
  {kind:'plaza',street:'changwon-boulevard',facades:['commercial','glass'],lots:[[39,50,120,123],[165,65,116,106]]},
  {kind:'cross',street:'seoul-commercial',facades:['commercial','tile'],lots:[[54,34,114,116],[166,173,111,103]]},
  {kind:'corner',street:'changwon-commercial',facades:['commercial','apartment'],lots:[[39,47,120,116],[157,79,121,107]]},
  {kind:'alley',street:'seoul-brick',facades:['brick','tile'],lots:[[36,49,107,127],[174,62,110,122]]},
  {kind:'theater',street:'seoul-avenue',facades:['glass','standalone'],lots:[[37,66,120,122],[146,41,140,143]]},
  {kind:'garden',street:'changwon-garosu',facades:['cafe','heritage'],lots:[[61,43,106,115],[164,160,115,115]]},
  {kind:'terrace',street:'seoul-cafe',facades:['cafe','brick'],lots:[[82,52,151,148]]},
  {kind:'parking',street:'changwon-commercial',facades:['tile','commercial'],lots:[[45,44,143,126],[183,59,99,103]]},
  // New distinct street blocks, arranged around continuous walkable roads.
  {kind:'brick-lane',street:'seoul-brick',facades:['brick','brick','cafe'],lots:[[39,47,100,101],[183,44,100,101],[183,176,100,103]]},
  {kind:'market-lane',street:'changwon-market',facades:['market','tile','market'],lots:[[40,45,105,89],[40,177,105,104],[176,59,106,104]]},
  {kind:'boulevard',street:'changwon-boulevard',facades:['apartment','glass'],lots:[[41,44,100,147],[179,100,103,149]]},
  {kind:'office-corner',street:'seoul-avenue',facades:['glass','commercial','commercial'],lots:[[40,46,109,111],[180,46,101,105],[42,183,104,95]]},
  {kind:'tree-avenue',street:'changwon-garosu',facades:['cafe','heritage'],lots:[[42,57,91,130],[193,64,88,137]]},
  {kind:'old-town',street:'changwon-heritage',facades:['heritage','market','cafe'],lots:[[41,48,97,100],[178,52,103,104],[180,181,101,96]]},
  {kind:'shop-court',street:'seoul-commercial',facades:['tile','brick','commercial'],lots:[[40,42,103,102],[183,47,98,105],[41,181,105,98]]},
  {kind:'urban-park',street:'seoul-cafe',facades:['cafe','apartment'],lots:[[43,43,112,105],[171,180,110,100]]}
];
const START_DISTRICTS = new Map([
  ['0,0',[0,0,1]],['1,0',[1,2,3]],['-1,0',[2,4,5]],['0,-1',[3,8,9]],
  ['0,1',[4,6,7]],['1,1',[5,10,11]],['-1,1',[6,12]],['1,-1',[7,3,0]],
  ['-1,-1',[8,0,8,11]],['2,0',[9,4,5,10]],['2,1',[10,0,6]],['2,-1',[11,1,7,9]],
  ['-2,0',[12,11,12]],['-2,1',[13,10,3,4]],['-2,-1',[14,2,8,9]],['0,2',[15,6,12]]
]);
const layoutCache=new Map();

function cityLayout(x,y) {
  const key=x+','+y;
  if (layoutCache.has(key)) return layoutCache.get(key);
  const local=START_DISTRICTS.get(key);
  const style=local?.[0] ?? Math.floor(cityHash(x+23,y)*DISTRICTS.length);
  const template=DISTRICTS[style];
  const first=Math.floor(cityHash(x,y+35)*CITY_SHOPS.length);
  const second=(first+1+Math.floor(cityHash(x-13,y+93)*(CITY_SHOPS.length-1)))%CITY_SHOPS.length;
  const third=(second+1+(first===((second+1)%CITY_SHOPS.length)?1:0))%CITY_SHOPS.length;
  const variant=Math.floor(cityHash(x+197,y-137)*4);
  const buildings=template.lots.map(([bx,by,w,h],i)=>({x:bx,y:by,w,h,
    facade:template.facades[i],variant:(variant+i)%4,
    shop:CITY_SHOPS[local ? local[i+1] : [first,second,third][i]]}));
  const layout={kind:template.kind,street:template.street,variant,buildings};
  if (layoutCache.size>=96) layoutCache.delete(layoutCache.keys().next().value);
  layoutCache.set(key,layout);
  return layout;
}

function cityShopPair(x,y) { return cityLayout(x,y).buildings.map(b=>b.shop); }
