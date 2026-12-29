'use strict';

// v1.8.0: the complete question bank is generated locally from the specified
// atomic numbers 1-20, eight distinct molecules and common monatomic ions.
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

// The request did not enumerate specific ions. Use common monatomic ions of
// the same 1-20 elements, with charge relative to their neutral parent atom.
const CHEMISTRY_IONS = [
  ['H',1,'수소 이온'], ['Li',1,'리튬 이온'], ['Na',1,'나트륨 이온'],
  ['K',1,'칼륨 이온'], ['Mg',2,'마그네슘 이온'], ['Ca',2,'칼슘 이온'],
  ['Al',3,'알루미늄 이온'], ['F',-1,'플루오린화 이온'],
  ['Cl',-1,'염화 이온'], ['O',-2,'산화 이온'], ['S',-2,'황화 이온']
].map(([symbol,charge,name])=>({symbol,charge,name,formula:symbol+
  (Math.abs(charge)===1?'':'⁰¹²³⁴⁵⁶⁷⁸⁹'[Math.abs(charge)])+(charge>0?'⁺':'⁻')}));

const CHEMISTRY_TOPICS = (()=>{
  const bySymbol = Object.fromEntries(CHEMISTRY_ELEMENTS.map(e=>[e.symbol,e]));
  const countText = n=>n+'개';
  const numberChoices = (answer,min=0,max=20)=>Array.from({length:max-min+1},(_,i)=>i+min)
    .filter(n=>n!==answer&&Math.abs(n-answer)<=3).map(countText);
  const location = (period,group)=>period+'주기 '+group+'족';
  const groups = [...new Set(CHEMISTRY_ELEMENTS.map(e=>e.group))];
  const names = CHEMISTRY_ELEMENTS.map(e=>e.name);
  const symbols = CHEMISTRY_ELEMENTS.map(e=>e.symbol);
  const question = (id,prompt,answer,pool,explanation,choiceCount=4)=>({
    id,prompt,answer,explanation,choiceCount,distractors:[...new Set(pool)].filter(v=>v!==answer)
  });

  const elementQuestions = CHEMISTRY_ELEMENTS.flatMap(e=>{
    const atom=e.name+'('+e.symbol+')';
    const position=location(e.period,e.group);
    const wrongLocations=[
      ...[1,2,3,4].map(p=>location(p,e.group)),
      ...groups.map(g=>location(e.period,g))
    ];
    return [
      question('symbol:'+e.symbol,e.name+'의 원소기호는?',e.symbol,symbols,e.name+'의 기호는 '+e.symbol+'입니다.'),
      question('element-name:'+e.symbol,'원소기호 '+e.symbol+'에 해당하는 원소 이름은?',e.name,names,'원소기호 '+e.symbol+'의 이름은 '+e.name+'입니다.'),
      question('protons:'+e.symbol,atom+' 원자 1개의 양성자 개수는?',countText(e.number),
        numberChoices(e.number,1), '원자 번호 '+e.number+'는 양성자 수입니다.'),
      question('neutral-electrons:'+e.symbol,'중성인 '+atom+' 원자 1개의 전자 개수는?',countText(e.number),
        numberChoices(e.number,1),'중성 원자의 전자 수는 양성자 수와 같습니다.'),
      question('period:'+e.symbol,'주기율표에서 '+atom+'의 주기는?',e.period+'주기',
        [1,2,3,4].map(n=>n+'주기'),atom+'의 위치는 '+position+'입니다.'),
      question('group:'+e.symbol,'주기율표에서 '+atom+'의 족은?',e.group+'족',
        groups.map(g=>g+'족'),atom+'의 위치는 '+position+'입니다.'),
      question('position:'+e.symbol,atom+'이 속한 주기와 족을 바르게 나타낸 것은?',position,
        wrongLocations,atom+'의 위치는 '+position+'입니다.')
    ];
  });

  const composition = entries=>entries.map(([symbol,n])=>bySymbol[symbol].name+' '+countText(n)).join(', ');
  const formulaChoices = CHEMISTRY_MOLECULES.map(m=>m.formula);
  const moleculeQuestions = CHEMISTRY_MOLECULES.flatMap(m=>{
    const atoms = Object.entries(m.atoms);
    const answer = composition(atoms);
    const alternatives = [];
    // Include close distractors with the same elements but different counts.
    for (const [index,[symbol,count]] of atoms.entries()) {
      for (const n of [1,2,3,4]) if(n!==count) {
        alternatives.push(composition(atoms.map((entry,i)=>i===index?[symbol,n]:entry)));
      }
    }
    // Also test wrong atom types using the other specified molecules.
    alternatives.push(...CHEMISTRY_MOLECULES.map(other=>composition(Object.entries(other.atoms))));
    return [
      question('molecular-formula:'+m.formula,m.name+' 분자의 화학식은?',m.formula,formulaChoices,
        m.formula+' 한 분자는 '+answer+'로 구성됩니다.'),
      ...atoms.map(([symbol,count])=>question('atom-count:'+m.formula+':'+symbol,
        m.formula+' 한 분자에 '+bySymbol[symbol].name+' 원자는 몇 개 들어 있을까요?',
        countText(count),[0,1,2,3,4].map(countText),
        count===1?symbol+' 뒤에 아래 첨자가 없으므로 1개입니다.':symbol+' 뒤의 아래 첨자 '+count+'는 원자 수를 나타냅니다.')),
      question('composition:'+m.formula,m.formula+' 한 분자를 구성하는 원자의 종류와 개수는?',answer,
        alternatives,m.formula+' 한 분자는 '+answer+'로 구성됩니다.')
    ];
  });

  const ionNames = CHEMISTRY_IONS.map(i=>i.name);
  const transfer = (n,direction)=>countText(n)+' '+direction;
  const transferChoices = [1,2,3].flatMap(n=>[transfer(n,'얻음'),transfer(n,'잃음')]);
  const ionQuestions = CHEMISTRY_IONS.flatMap(i=>{
    const e=bySymbol[i.symbol], cation=i.charge>0;
    const kind=cation?'양이온':'음이온';
    const amount=Math.abs(i.charge);
    const change=transfer(amount,cation?'잃음':'얻음');
    const electrons=e.number-i.charge;
    return [
      question('ion-type:'+i.formula,'다음 이온은 양이온일까요, 음이온일까요? '+i.formula,kind,
        ['양이온','음이온'],(cation?'양전하를 띠므로 양이온':'음전하를 띠므로 음이온')+'입니다.',2),
      question('ion-transfer:'+i.formula,'중성인 '+e.name+' 원자에서 '+i.formula+'로 변할 때 전자의 변화는?',change,
        transferChoices,'전하 '+(cation?'+':'−')+amount+'는 전자 '+amount+'개를 '+(cation?'잃은':'얻은')+' 상태입니다.'),
      question('ion-electrons:'+i.formula,i.formula+' 한 개에 들어 있는 전자의 개수는?',countText(electrons),
        [...numberChoices(electrons),countText(e.number)],'원자 번호 '+e.number+'에서 '+amount+'을 '+(cation?'빼면 ':'더하면 ')+electrons+'입니다.'),
      question('ion-name:'+i.formula,i.formula+'의 한글 이온 이름은?',i.name,ionNames,i.formula+': '+i.name+'.')
    ];
  });

  return [
    {title:'원소·주기율표',questions:elementQuestions},
    {title:'이온식',questions:ionQuestions},
    {title:'화학식',questions:moleculeQuestions}
  ];
})();
