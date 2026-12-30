'use strict';

const BASE_MOVEMENT_SPEED=60;

const MONSTERS = [
  {name:'스마트폰',hp:19,speed:33,damage:10,r:7,xp:3,start:0,style:'chase',color:'#458ede',draw:phoneMonster},
  {name:'자동차',hp:55,speed:34,damage:14,r:11,xp:6,start:24,style:'chase',color:'#ec7775',draw:carMonster},
  {name:'전동 킥보드 탄 양아치',hp:30,speed:51,damage:11,r:8,xp:4,start:15,style:'weave',color:'#40aa9d',draw:kickMonster},
  {name:'담배갑',hp:14,speed:29,damage:8,r:6,xp:2,start:0,style:'weave',color:'#e8ae62',draw:packMonster},
  {name:'TV',hp:69,speed:27,damage:15,r:10,xp:6,start:46,style:'chase',color:'#8799d8',draw:tvMonster},
  {name:'사춘기',hp:34,speed:36,damage:12,r:8,xp:4,start:0,style:'weave',color:'#a273c8',draw:teenMonster},
  {name:'욕쟁이',hp:31,speed:39,damage:11,r:8,xp:4,start:12,style:'chase',color:'#e47c90',draw:swearMonster,
    speech:['야, XX!','비켜, XX!','뭐 봐, XX!','아, XX!']},
  {name:'남자 선생님',hp:61,speed:30,damage:16,r:8,xp:6,start:55,style:'chase',color:'#657ca8',draw:maleTeacher,
    speech:['성찰문 써!']},
  {name:'여자 선생님',hp:59,speed:33,damage:15,r:8,xp:6,start:55,style:'chase',color:'#bd7695',draw:femaleTeacher,
    speech:['뛰지 마!']},
  {name:'자토바이 탄 양아치',hp:46,speed:48,damage:14,r:10,xp:5,start:70,style:'weave',color:'#dd9e4c',draw:bikeMonster},
  {name:'오토바이 탄 양아치',hp:57,speed:57,damage:17,r:11,xp:7,start:92,style:'weave',color:'#8c76c7',draw:motorMonster},
  {name:'거대 스마트폰',hp:500,speed:33,damage:21,r:14,xp:52,boss:true,style:'chase',color:'#648fdf',draw:phoneMonster},
  {name:'거대 자동차',hp:640,speed:34,damage:23,r:16,xp:62,boss:true,style:'chase',color:'#f47a77',draw:carMonster},
  {name:'거대 TV',hp:760,speed:27,damage:24,r:16,xp:70,boss:true,style:'chase',color:'#9885db',draw:tvMonster},
  {name:'거대 시험지',hp:1600,speed:22,damage:12,r:16,xp:95,special:true,style:'chase',color:'#ce5664',draw:examMonster}
];

const BOSS_ROTATION=[11,12,13];
const SPECIAL_TYPE=MONSTERS.findIndex(m=>m.special);
// Each distinct existing sprite is represented once. The giant smartphone,
// car and TV entries replace their ordinary duplicate in the variant pool.
const SPECIAL_VARIANT_TYPES=Object.freeze([...new Map(MONSTERS.map((species,index)=>[species.draw,index])).values()]);
function specialMonsterName(type){
  const name=MONSTERS[type].name;
  return name.startsWith('거대 ')?name:'거대 '+name;
}
const MONSTER_INK='#354460';
const BOSS_CHARGE={windup:.85,dash:.68,speed:202,reach:150,recovery:.58,cooldown:3.25};
const SPEECH_FONT='700 10px "City Signs", "Noto Sans KR", "Noto Sans CJK KR", system-ui, sans-serif';

function monsterEye(p,x,y) {
  p(x,y,4,4,'#fff5d6');
  p(x+1,y+1,2,2,'#3c3953');
}

function phoneMonster(p,t,boss) {
  p(-7,-18,14,18,MONSTER_INK);
  p(-6,-17,12,16,boss?'#b4a4f1':'#749fec');
  p(-5,-15,10,12,'#354e81');
  p(-4,-14,8,2,'#89dcf6');
  p(-2,-16,4,1,'#344365');
  p(-2,-2,4,1,'#e3e7f5');
  monsterEye(p,-5,-10);monsterEye(p,1,-10);
  p(-2,-5,4,2,'#ff838e');
  p(-8,-5,2,3,'#6889cd');p(6,-5,2,3,'#6889cd');
  p(-5,0,3,2,MONSTER_INK);p(2,0,3,2,MONSTER_INK);
}

function carMonster(p,t,boss) {
  const paint=boss?'#ad627e':'#e47679';
  p(-11,-8,22,10,MONSTER_INK);
  p(-8,-13,16,9,paint);
  p(-5,-15,10,3,'#f0aea1');
  p(-6,-12,12,5,'#6cb7d2');p(-1,-12,2,5,'#496b8a');
  p(-11,-7,22,6,paint);
  p(-10,-6,20,2,'#f4aa90');
  p(-10,-5,4,3,'#fff1a3');p(6,-5,4,3,'#fff1a3');
  p(-8,-4,2,2,'#435574');p(6,-4,2,2,'#435574');
  p(-4,-3,8,2,'#874363');p(-2,-2,4,1,'#fbe5be');
  p(-8,0,4,3,MONSTER_INK);p(4,0,4,3,MONSTER_INK);
}

function packMonster(p) {
  p(-6,-15,12,15,MONSTER_INK);
  p(-5,-14,10,12,'#fff1d6');p(-5,-13,10,4,'#ce6c66');
  p(-5,-10,10,1,'#ac5859');
  p(-4,-8,8,4,'#deb185');p(-4,-3,8,1,'#b87670');
  monsterEye(p,-5,-8);monsterEye(p,1,-8);
  p(-2,-3,4,1,'#6e4970');
  p(-5,0,3,2,MONSTER_INK);p(2,0,3,2,MONSTER_INK);
}

function tvMonster(p,t,boss) {
  p(-9,-15,18,15,MONSTER_INK);
  p(-8,-14,16,13,boss?'#a18bdc':'#8494c7');
  p(-7,-13,12,10,'#455987');p(-6,-12,10,8,'#86d9d7');
  p(-5,-12,5,1,'#bcefe5');p(5,-11,2,2,'#fff0a0');p(5,-7,2,2,'#c7b1eb');
  p(-5,-10,2,2,'#393d66');p(0,-10,2,2,'#393d66');p(-3,-7,4,1,'#774b76');
  p(-1,-17,2,3,MONSTER_INK);p(-4,-20,1,3,MONSTER_INK);p(3,-20,1,3,MONSTER_INK);
  p(-3,-18,2,1,MONSTER_INK);p(1,-18,2,1,MONSTER_INK);
  p(-7,0,4,2,MONSTER_INK);p(3,0,4,2,MONSTER_INK);
}

function personBase(p,coat,trim,skin,hair) {
  p(-5,-7,4,8,'#464a6c');p(1,-7,4,8,'#464a6c');
  p(-6,-1,5,3,MONSTER_INK);p(1,-1,5,3,MONSTER_INK);
  p(-7,-15,14,9,trim);p(-5,-14,10,8,coat);
  p(-8,-12,3,6,trim);p(5,-12,3,6,trim);
  p(-5,-22,10,9,hair);p(-4,-20,8,7,skin);
  p(-5,-22,10,3,hair);p(-4,-20,3,2,hair);
  p(-3,-17,2,1,MONSTER_INK);p(2,-17,2,1,MONSTER_INK);
  p(-1,-14,3,1,'#a05266');
}
function teenMonster(p) {
  personBase(p,'#a68ad1','#644877','#efb7a3','#4d3c6e');
  p(-6,-24,12,5,'#6f5092');
  p(-6,-20,2,6,'#745399');p(4,-20,2,6,'#745399');
  p(-2,-12,1,4,'#e9d6ee');p(2,-12,1,4,'#e9d6ee');
  p(-4,-7,8,2,'#c7abd9');
}
function swearMonster(p) {
  personBase(p,'#e3899a','#ad577c','#f1b8a1','#523959');
  p(-5,-23,4,2,'#e78b8b');p(3,-22,2,2,'#e78b8b');
  p(-4,-18,3,1,'#773b5a');p(1,-18,3,1,'#773b5a');
  p(-2,-15,5,2,'#633754');p(-1,-15,3,1,'#fff6c0');
  p(-4,-10,9,2,'#ffd2a9');
}
function maleTeacher(p) {
  personBase(p,'#8099bf','#495f87','#f0b99d','#404766');
  p(-2,-14,4,7,'#ecf3e0');p(0,-13,1,6,'#c16c80');
  p(-5,-18,4,2,'#485375');p(1,-18,4,2,'#485375');
  p(-4,-17,2,1,'#b9dbd9');p(2,-17,2,1,'#b9dbd9');
  p(6,-12,4,8,'#eee1bc');p(7,-10,2,1,'#7d8a9f');
}
function femaleTeacher(p) {
  personBase(p,'#d39ab0','#a26286','#eebb9f','#543d64');
  p(-6,-21,3,8,'#543d64');p(4,-21,3,9,'#543d64');
  p(-5,-24,7,3,'#74527d');
  p(-2,-14,4,3,'#f2ecdb');p(-2,-11,4,1,'#835b82');
  p(7,-15,2,4,'#f1be9e');p(8,-16,2,2,'#f1be9e');
}
function rider(p,coat,helmet) {
  p(-6,-12,10,7,coat);p(-3,-7,7,4,'#435474');
  p(-5,-19,9,7,helmet);p(-4,-17,8,4,'#efb7a2');
  p(-6,-20,10,4,helmet);p(0,-16,3,2,MONSTER_INK);
  p(2,-12,6,2,coat);p(7,-12,2,2,'#efb7a2');
}
function wheel(p,x,r=3) {
  p(x-r,0-r,2*r,2*r,MONSTER_INK);
  p(x-r+1,1-r,2*r-2,2*r-2,'#7d94ad');
  p(x-1,-1,2,2,'#d9e9db');
}
function kickMonster(p) {
  rider(p,'#63c3b1','#587193');
  p(-10,-3,17,2,'#368d92');p(6,-12,2,10,'#3f617c');p(6,-13,4,2,'#438c97');
  wheel(p,-8,2);wheel(p,8,2);
}
function bikeMonster(p) {
  rider(p,'#e8ac61','#88724d');
  p(-8,-6,16,3,'#e09847');p(-7,-3,13,2,'#e7bc70');p(5,-12,2,10,'#576e83');
  p(-7,-9,10,2,'#485f78');p(4,-10,4,2,'#596d83');
  wheel(p,-9,4);wheel(p,8,4);
}
function motorMonster(p) {
  rider(p,'#947dcc','#594d81');
  p(-11,-7,20,6,'#705a9d');p(-4,-10,10,4,'#bb91dc');
  p(-11,-4,10,2,'#a7b6c9');p(8,-9,5,4,'#fff0c2');
  p(7,-7,3,5,'#755a9d');p(-10,-9,4,2,'#f3828f');
  wheel(p,-9,4);wheel(p,9,4);
}

// Original heavy, red-marked exam paper sprite.
function examMonster(p) {
  p(-9,-21,18,22,MONSTER_INK);
  p(-11,-19,18,19,'#bca3ae');
  p(-9,-20,17,19,'#fbe4c0');
  p(-7,-21,17,19,'#fff2d4');
  p(-6,-22,13,2,'#cf6579');
  p(6,-22,4,5,'#f0b7a5');p(6,-18,4,1,'#9b7183');
  p(-5,-18,9,1,'#ae9a93');p(-5,-15,7,1,'#ae9a93');
  p(-5,-11,5,1,'#7d344f');p(3,-12,5,1,'#7d344f');
  monsterEye(p,-6,-10);monsterEye(p,3,-10);
  p(-1,-4,4,2,'#793a56');p(-1,-4,2,1,'#fff0cb');
  p(-8,-6,2,3,'#e76d77');p(8,-7,2,3,'#e76d77');
  p(-11,-12,3,9,'#785369');p(9,-12,3,9,'#785369');
  p(-9,0,6,3,MONSTER_INK);p(3,0,6,3,MONSTER_INK);
}

function drawMonster(c,e,x,y,t) {
  const species=MONSTERS[e.type];
  if (!species) return;
  const special=!!(e.special||species.special);
  const scale=special ? 1.8 : e.boss ? (e.type===11 ? 2.05 : 1.75) : 1;
  const bob=e.dashState==='windup' ? 0 : Math.sin(t*7+e.phase)*.9;
  c.save();
  c.translate(x,y);
  if(!e.airborne){
    c.fillStyle='#396b8159';
    c.beginPath();c.ellipse(0,1,9*scale,3*scale,0,0,Math.PI*2);c.fill();
  }
  const charging=e.dashState==='windup'||e.dashState==='dash';
  if (charging) {
    c.fillStyle=e.dashState==='windup'?'#ff5b608c':'#fb6668b8';
    c.beginPath();c.ellipse(0,-10,12*scale,13*scale,0,0,Math.PI*2);c.fill();
  }
  c.translate(0,bob);
  c.scale(scale,scale);
  if (e.facing<0 && [2,9,10].includes(e.type)) c.scale(-1,1);
  const paint=(px,py,w,h,color)=>{
    c.fillStyle=color;
    c.fillRect(px,py,w,h);
    if (charging) {
      c.fillStyle=e.dashState==='windup'?'#fd303b67':'#ef294a4f';
      c.fillRect(px,py,w,h);
    } else if (e.flash>0) {
      c.fillStyle='#fff0c844';
      c.fillRect(px,py,w,h);
    }
  };
  species.draw(paint,t,e.boss||special);
  c.restore();
  if((e.boss||special)&&!e.airborne) {
    const ratio=Math.max(0,Math.min(1,e.hp/e.maxHp));
    const barY=y-(special?49:44),width=special?46:38;
    c.fillStyle='#40536f';c.fillRect(x-width/2,barY,width,4);
    c.fillStyle=special?'#dd9250':'#ff7177';c.fillRect(x-width/2+1,barY+1,(width-2)*ratio,2);
  }
}

function monsterSpeech(enemy,elapsed) {
  const entries=MONSTERS[enemy.type]?.speech;
  if (!entries?.length) return '';
  return entries[Math.floor((elapsed+(enemy.phase||0))/2.4)%entries.length];
}

function drawMonsterSpeech(c,enemy,x,y,elapsed) {
  const message=monsterSpeech(enemy,elapsed);
  if (!message) return;
  const yp=y-(enemy.special?70:29);
  c.save();
  c.font=SPEECH_FONT;
  c.textAlign='center';c.textBaseline='middle';
  const width=Math.ceil(c.measureText(message).width)+10;
  const left=x-width/2;
  c.fillStyle='#586481';c.fillRect(left-1,yp-1,width+2,16);
  c.fillStyle='#fffdf4';c.fillRect(left,yp,width,14);
  c.fillRect(x-2,yp+13,4,3);c.fillRect(x,yp+16,2,2);
  c.fillStyle=enemy.type===6?'#a74366':'#374e69';
  c.fillText(message,x,yp+7,width-7);
  c.restore();
}
