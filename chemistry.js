'use strict';

// Question bank: atomic numbers 1-20 and eight specified molecules.
// The atomic number is the proton count; a neutral atom has the same electron count.
const CHEMISTRY_ELEMENTS = [
  ['H','수소',1,1,1], ['He','헬륨',2,1,18],
  ['Li','리튬',3,2,1], ['Be','베릴륨',4,2,2], ['B','붕소',5,2,13],
  ['C','탄소',6,2,14], ['N','질소',7,2,15], ['O','산소',8,2,16],
  ['F','플루오린',9,2,17], ['Ne','네온',10,2,18],
  ['Na','나트륨',11,3,1], ['Mg','마그네슘',12,3,2], ['Al','알루미늄',13,3,13],
  ['Si','규소',14,3,14], ['P','인',15,3,15], ['S','황',16,3,16],
  ['Cl','염소',17,3,17], ['Ar','아르곤',18,3,18],
  ['K','칼륨',19,4,1], ['Ca','칼슘',20,4,2]
].map(([symbol,name,number,period,group])=>({symbol,name,number,period,group}));

// Each composition describes precisely ONE molecule. Subscripts are derived
// from the atom counts so the displayed formula cannot disagree with its key.
const CHEMISTRY_MOLECULES = [
  ['수소',{H:2}], ['산소',{O:2}], ['질소',{N:2}], ['오존',{O:3}],
  ['이산화 탄소',{C:1,O:2}], ['암모니아',{N:1,H:3}],
  ['일산화 탄소',{C:1,O:1}], ['과산화수소',{H:2,O:2}]
].map(([name,atoms])=>({name,atoms,formula:Object.entries(atoms).map(([symbol,count])=>
  symbol+(count===1?'':String(count).replace(/[0-9]/g,n=>'₀₁₂₃₄₅₆₇₈₉'[Number(n)]))).join('')}));

// Twelve question types; neutral atoms only.
const CHEMISTRY_TOPICS = (()=>{
  const bySymbol=Object.fromEntries(CHEMISTRY_ELEMENTS.map(e=>[e.symbol,e]));
  const names=CHEMISTRY_ELEMENTS.map(e=>e.name), symbols=CHEMISTRY_ELEMENTS.map(e=>e.symbol);
  const counts=Array.from({length:20},(_,i)=>(i+1)+'개');
  const groups=[...new Set(CHEMISTRY_ELEMENTS.map(e=>e.group+'족'))];
  const periods=['1주기','2주기','3주기','4주기'];
  const formulas=CHEMISTRY_MOLECULES.map(m=>m.formula);
  const titles=['원소 기호 → 명칭','원소 명칭 → 기호','원소 기호 → 양성자 수','원소 명칭 → 양성자 수','원소 기호 → 전자 수','원소 명칭 → 전자 수','분자 내 원자 수','분자 명칭 → 화학식','원소 기호 → 족','원소 기호 → 주기','원소 명칭 → 족','원소 명칭 → 주기'];
  const topics=titles.map(title=>({title,questions:[]}));
  function add(type,key,prompt,answer,pool,explanation){
    topics[type-1].questions.push({id:type+':'+key,prompt,answer,explanation,choiceCount:4,distractors:[...new Set(pool)].filter(v=>v!==answer)});
  }
  for(const e of CHEMISTRY_ELEMENTS){
    const {symbol:s,name:n,number:a,group:g,period:p}=e;
    const proton='원자 번호 '+a+'는 양성자 수입니다.';
    const electron='중성 원자의 전자 수는 양성자 수와 같으므로 '+a+'개입니다.';
    const position=n+'('+s+')은 '+p+'주기 '+g+'족입니다.';
    add(1,s,'원소 기호 '+s+'의 한글 명칭은?',n,names,n+'의 원소 기호는 '+s+'입니다.');
    add(2,s,n+'의 원소 기호는?',s,symbols,n+'의 원소 기호는 '+s+'입니다.');
    add(3,s,s+' 원자 1개의 양성자 수는?',a+'개',counts,proton);
    add(4,s,n+' 원자 1개의 양성자 수는?',a+'개',counts,proton);
    add(5,s,'중성 '+s+' 원자 1개의 전자 수는?',a+'개',counts,electron);
    add(6,s,'중성 '+n+' 원자 1개의 전자 수는?',a+'개',counts,electron);
    add(9,s,s+'는 주기율표에서 몇 족에 속할까요?',g+'족',groups,position);
    add(10,s,s+'는 주기율표에서 몇 주기에 속할까요?',p+'주기',periods,position);
    add(11,s,n+'은 주기율표에서 몇 족에 속할까요?',g+'족',groups,position);
    add(12,s,n+'은 주기율표에서 몇 주기에 속할까요?',p+'주기',periods,position);
  }
  for(const m of CHEMISTRY_MOLECULES){
    for(const [s,c] of Object.entries(m.atoms)){
      add(7,m.formula+':'+s,m.formula+' 한 분자에 '+bySymbol[s].name+' 원자는 몇 개 들어 있을까요?',c+'개',['0개','1개','2개','3개','4개'],s+' 원자는 '+c+'개입니다.');
    }
    add(8,m.formula,m.name+' 분자의 화학식은?',m.formula,formulas,m.name+' 분자의 화학식은 '+m.formula+'입니다.');
  }
  return topics;
})();
