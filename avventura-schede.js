// Conversione del catalogo, non sostituzione con problemi estranei.
// Figure e campi restano quelli della scheda; ogni modello ha un contratto fisico.
import { labState, labMove, labTotals, renderLab, validateLab, pieceArt } from './avventura-laboratorio.js';
import { balanceArt } from './avventura-arte.js';
import { esc } from './path-play.js';

const nums = text => (String(text).match(/\d+(?:[,.]\d+)?/g)||[]).map(n=>Number(n.replace(',','.')));
const total = pieces => pieces.reduce((n,p)=>n+p.value,0);
const normal = text => String(text).normalize('NFC').toLowerCase().replaceAll('−','-').replaceAll(',','.').replace(/\s/g,'');
const control = (label,cmd,value) => `<button type="button" class="av-button" data-lab="${cmd}" data-value="${esc(value)}">${esc(label)}</button>`;
const requireData = (condition, item) => { if(!condition)throw new Error(`Dati non convertibili: ${item.id} (${item.type})`); };
export const catalogGroup = item => `${item.type}|${item.level}`;
export function catalogPool(items, group) {
  const originals=items.filter(item=>catalogGroup(item)===group);
  if(originals.length!==1)return originals;
  const base=originals[0],variants=[];
  if(group==='add|guidato'){
    for(let start=13;start<=18;start++){
      const card=JSON.parse(JSON.stringify(base));
      card.id=`variante-add-guidato-${start}`;card.originalId=base.id;card.figure=null;
      card.prompt=`Calcola ${start} + 9. Aggiungi prima 10, poi correggi. Traccia entrambi i salti e scrivi il conto.`;
      card.fields=base.fields.map(f=>({...f,answer:String(f.label==='dopo il primo salto'?start+10:start+9)}));
      card.interaction={kind:'line',start,domain:[start-5,start+15],marks:[start],arrows:[]};
      variants.push(card);
    }
  }else if(group==='intervallo|guidato'){
    for(const lower of [80,90,110,120]){
      const card=JSON.parse(JSON.stringify(base)),upper=lower+50;
      card.id=`variante-intervallo-guidato-${lower}`;card.originalId=base.id;card.figure=null;
      card.fields=[{...base.fields[0],answer:`${lower} g`},{...base.fields[1],answer:`${upper} g`}];
      card.referenceText=`Con ${lower} g scende il fumetto; con ${upper} g scende il piatto dei pesetti.`;
      variants.push(card);
    }
  }else if(group==='pesetti|guidato'){
    for(let units=3;units<=8;units++){
      const card=JSON.parse(JSON.stringify(base)),mass=110+units;
      card.id=`variante-pesetti-guidato-${units}`;card.originalId=base.id;card.figure=null;
      card.fields=base.fields.map(f=>({...f,answer:f.label==='peso'?`${mass} g`:f.label==='unità'?String(units):'1'}));
      card.referenceText=`Il fumetto è in equilibrio con un pesetto da 100 g, un pesetto da 10 g e ${units} pesetti da 1 g.`;
      card.observedWeights=[100,10,...Array(units).fill(1)];
      variants.push(card);
    }
  }
  return [...originals,...variants];
}

export function convertCard(item) {
  const alt=item.figure?.alt||'', facts=nums(alt), pnums=nums(item.prompt);
  const task={type:item.type, mode:'build', fields:item.fields||[], figure:item.figure, originalPrompt:item.prompt,
    referenceText:item.referenceText,observedWeights:item.observedWeights};
  const r={id:`scheda-${item.id}`, sourceId:item.originalId||item.id, variantId:item.id, kind:'lab', catalog:true, title:item.title,
    level:item.level, type:item.type, skill:`catalogo-${item.type}`, skillWorld:'piazza',
    a:0,b:0,target:0,operation:'+',weigh:false,artifact:'cubi',tools:['cubi'],tier:'base',
    phase:item.level, task, hint:item.hint||'Confronta il materiale con i dati. Puoi cambiare anche il conto.',
    setup:'Costruisci sul banco e scrivi il conto. I dati della figura rimangono disponibili. Controlliamo soltanto quando consegni.'};
  const fieldNumber=label=>nums(task.fields.find(f=>f.label===label)?.answer)[0];
  if(['gruppi','decine','pesetti','bilancia-leggi','componi_pesetti'].includes(item.type)){
    const label={gruppi:'in tutto',decine:'numero',pesetti:'peso','bilancia-leggi':'massa in grammi'}[item.type];
    r.target=item.type==='componi_pesetti'?pnums[0]:fieldNumber(label);
    r.a=r.target;
    r.artifact=item.type==='gruppi'?'collana':item.type==='decine'?'cubi':'bilancia';
    r.skillWorld=r.artifact==='bilancia'?'misure':'piazza';
    task.mode='composition';task.minimum=item.type==='componi_pesetti';
    task.denominations=r.artifact==='bilancia'?[100,10,1]:[10,5,1];
  } else if(['somma','cambio','tappa'].includes(item.type)){
    [r.a,r.b]=pnums;r.target=r.a+r.b;task.mode='combine';
    if(item.type==='tappa')r.via=Math.ceil(r.a/10)*10;
    if(item.type==='cambio')task.exchange=true;
  } else if(['complemento','cento','consolidamento','tappa-distanza'].includes(item.type)){
    task.mode='line';r.artifact='linea';r.skillWorld='ponti';
    if(item.type==='consolidamento'){r.a=facts[0];r.target=pnums[0];}
    else { r.a=item.interaction?.arrows?.[0]?.[0]??item.interaction?.start; r.target=item.interaction?.marks?.at(-1); }
    task.start=r.a;task.end=r.target;r.b=r.target-r.a;
    if(item.type!=='consolidamento')task.via=Math.ceil(r.a/10)*10;
    // Un primo salto già stampato è un dato, non un'azione del giocatore.
    task.given=item.interaction?.arrows||[];
    if(task.given.length)task.start=item.interaction.start;
  } else if(['sub','add','tappa-add','tappa-sub','tappa-scelta'].includes(item.type)){
    const match=item.prompt.match(/(\d+)\s*([+−-])\s*(\d+)/);
    const subtract=item.type==='sub'||item.type==='tappa-sub'||match?.[2]!=='+'&&item.type==='tappa-scelta';
    if(match){r.a=Number(match[1]);r.b=Number(match[3]);}
    else {r.a=item.interaction.start;r.b=nums(task.fields.at(-1).answer)[0];r.b=subtract?r.a-r.b:r.b-r.a;}
    r.operation=subtract?'−':'+';r.target=subtract?r.a-r.b:r.a+r.b;
    task.mode='line';task.start=r.a;task.end=r.target;r.artifact='linea';r.skillWorld=subtract?'officina':'ponti';
    if(['sub','add'].includes(item.type))task.via=nums(task.fields[0].answer)[0];
    else if(item.type!=='tappa-scelta')task.via=item.interaction.marks[1];
  } else if(['money_grid','money'].includes(item.type)){
    [r.a,r.b]=pnums;r.operation='−';r.target=r.a-r.b;r.artifact='monete';r.skillWorld='mercato';
    task.mode='subtract';task.columns=item.interaction?.columns||10;
    if(item.type==='money'){task.line=true;task.start=r.b;task.end=r.a;task.via=Math.ceil(r.b/10)*10;}
  } else if(['bilancia-laboratorio','tentativi'].includes(item.type)){
    task.mode='mass';r.artifact='bilancia';r.skillWorld='misure';r.weigh=true;
    r.target=item.simulator?.target??nums(task.fields.at(-1).answer)[0];r.a=r.target;
    task.denominations=[100,10,5,1];
    if(item.type==='tentativi')task.intervals=task.fields.filter(f=>f.mode==='review').map(f=>nums(f.answer));
  } else if(['intervallo','bilancia-limiti'].includes(item.type)){
    task.mode='bounds';r.skillWorld='misure';r.artifact='bilancia';
    task.lower=nums(task.fields[0].answer)[0];task.upper=nums(task.fields[1].answer)[0];
    task.tokens=[task.lower,task.upper,...(task.fields[2]?.choices||[]).flatMap(nums)];
    r.target=task.upper;r.a=task.lower;
  } else if(['bilancia','bilancia-confronta'].includes(item.type)){
    task.mode=task.fields[0].label==='ordine'?'order':'compare';r.skillWorld='misure';r.artifact='bilancia';
    task.order=task.mode==='order'?task.fields[0].answer.split('→').map(x=>x.trim()):null;
    if(task.order)task.tokens=[...task.order].sort();
    else {
      const m=alt.match(/A sinistra: (.*?)\. A destra: (.*?)\./);requireData(m,item);
      task.tokens=[m[1],m[2]];task.heavy=task.fields[0].answer;
    }
  } else if(item.type==='lunghezza'){
    r.skillWorld='misure';r.artifact='cubi';
    if(task.fields[0].mode==='review'){
      task.mode='spans';task.adult=facts.at(-2);task.child=facts.at(-1);
      task.tokens=['spannaAdulto','spannaAlunno'];r.target=task.child;
    }else{
      task.mode='length';task.half=nums(task.fields[0].answer)[0];
      r.a=r.b=task.half;r.target=2*task.half-2;
    }
  } else if(item.type==='bilancia-unita'){
    task.mode='unit';task.unit=task.fields[0].answer==='grammo'?'g':'cm';
    task.object=task.unit==='g'?'gomma':'nastro';task.tokens=['g','cm'];r.artifact='cubi';r.skillWorld='misure';
  } else throw new Error(`Tipologia non convertita: ${item.type}`);
  requireData(Number.isFinite(r.target)&&Number.isFinite(r.a),item);
  const guide=r.skillWorld==='misure'?'Pico':r.skillWorld==='mercato'?'Cora':r.skillWorld==='officina'?'Nova':r.skillWorld==='ponti'?'Fiamma':'Bit';
  r.dialogue=[{speaker:guide,text:`Ti propongo questa prova: ${item.prompt}`},{speaker:'Milo',text:'Posso provare sul banco e scrivere come ho ragionato. Se cambio idea, tengo il mio progetto.'}];
  r.prompt=r.dialogue.map(t=>`${t.speaker}: «${t.text}»`).join(' ');
  r.tools=[r.artifact];return r;
}

// Fisher–Yates con seme conservato nella sessione; la casualità non entra nel disegno.
export function shuffledCards(items, seed, previous=[]) {
  const signature=item=>JSON.stringify([item.type,item.level,item.prompt,item.figure?.alt,item.fields]);
  // Le copie con dati identici restano accessibili per ID, ma non gonfiano la varietà.
  const out=[...new Map(items.map(item=>[signature(item),item])).values()];let x=seed>>>0;
  const random=()=>{x+=0x6D2B79F5;let t=x;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
  for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  const old=previous.map(id=>items.find(item=>item.id===id)).filter(Boolean).map(signature);
  if(out.length>1&&old.length&&out.slice(0,old.length).every((c,i)=>signature(c)===old[i]))out.push(out.shift());
  return out.map(item=>item.id);
}
const fail=message=>({correct:false,reason:'catalog',message});
function numericValue(raw){
  const clean=normal(raw).replace(/(?:cm|g|€)$/,'');
  return /^[+-]?\d+(?:\.\d+)?$/.test(clean)?Number(clean):NaN;
}
function numericExpression(text){
  if(!/^\d+(?:\.\d+)?(?:[+-]\d+(?:\.\d+)?)*$/.test(text))return NaN;
  return (text.match(/[+-]?\d+(?:\.\d+)?/g)||[]).reduce((s,n)=>s+Number(n),0);
}
function equations(raw){
  return normal(raw).replace(/(\d)(?:cm|g|€)/g,'$1').split(';').filter(Boolean).map(clause=>{
    const parts=clause.split('='),values=parts.map(numericExpression);
    return {parts,values,valid:parts.length>=2&&values.every(Number.isFinite)&&values.every(v=>Math.abs(v-values[0])<1e-8)};
  });
}
const relation = (raw,left,op,right) => {
  const text=normal(raw),a=normal(left),b=normal(right);
  const reverse={'<':'>','>':'<','=':'='}[op];
  return text.split(';').some(c=>{
    const parts=c.split(/([<>=])/);
    for(let i=0;i<parts.length-2;i+=2)if(parts[i]===a&&parts[i+1]===op&&parts[i+2]===b||
      parts[i]===b&&parts[i+1]===reverse&&parts[i+2]===a)return true;
    return false;
  });
};
function writtenRelationsAreValid(round,state){
  const t=round.task,compare=(a,op,b)=>op==='='?Math.abs(a-b)<1e-8:op==='<'?a<b:a>b;
  const ordered=(t.order||t.mode==='compare')?[...(t.order||[...t.tokens.filter(x=>x!==t.heavy),t.heavy])].map(normal):[];
  return normal(state.equation).replace(/(\d)(?:cm|g|€)/g,'$1').split(';').filter(Boolean).every(clause=>{
    const parts=clause.split(/([<>=])/);
    if(parts.length<3||parts.length%2===0)return false;
    for(let i=0;i<parts.length-2;i+=2){
      const [a,op,b]=parts.slice(i,i+3),na=numericExpression(a),nb=numericExpression(b);
      if(Number.isFinite(na)&&Number.isFinite(nb)){if(!compare(na,op,nb))return false;continue;}
      if(t.mode==='unit'){if(op!=='='||![`${t.object}=${t.unit}`,`${t.unit}=${t.object}`].map(normal).includes(`${a}=${b}`))return false;continue;}
      if(ordered.length){
        if(!ordered.includes(a)||!ordered.includes(b)||!compare(ordered.indexOf(a),op,ordered.indexOf(b)))return false;
        continue;
      }
      if(t.mode==='spans'){
        const sizes={spannaadulto:1/t.adult,spannaalunno:1/t.child};
        if(!(a in sizes)||!(b in sizes)||!compare(sizes[a],op,sizes[b]))return false;continue;
      }
      if(t.mode==='mass'&&(a==='m'||b==='m')){
        if(!compare(a==='m'?round.target:na,op,b==='m'?round.target:nb))return false;continue;
      }
      if(t.mode==='bounds'){
        const lower=op==='<'&&b==='m'&&na<=t.lower||op==='>'&&a==='m'&&nb<=t.lower;
        const upper=op==='<'&&a==='m'&&nb>=t.upper||op==='>'&&b==='m'&&na>=t.upper;
        if(!lower&&!upper)return false;continue;
      }
      return false;
    }
    return true;
  });
}
export function validateCard(round,state){
  const t=round.task,s=state.catalog||{},totals=labTotals(state);
  // Le spiegazioni aperte non vengono giudicate da un confronto di stringhe.
  for(const [i,f] of t.fields.entries())if(f.mode!=='review'){
    const value=s.answers?.[i]??'';
    const unit=String(value).trim().match(/(cm|g|€)$/)?.[1],expectedUnit=f.answer.trim().match(/(cm|g|€)$/)?.[1];
    const valid=f.mode==='number'?Math.abs(numericValue(value)-numericValue(f.answer))<1e-8&&
      (!unit||unit===expectedUnit)&&(!f.label.includes('con segno')||/^\s*[+−-]/.test(value)):normal(value)===normal(f.answer);
    if(!valid)return {...fail(`Confronta «${f.label}» con i dati e con il tuo progetto.`), field:i};
  }
  if(['combine','subtract'].includes(t.mode)){
    const result=validateLab({...round,via:round.via||null},state);
    // Il controllo additivo del resto è altrettanto pertinente della sottrazione.
    if(!result.correct&&!(t.mode==='subtract'&&result.reason==='equation'&&
      totals.a===round.target&&totals.b===round.b&&total(state.pieces)===round.a&&
      equations(state.equation).some(e=>e.valid&&e.parts.includes(`${round.b}+${round.target}`)&&e.values[0]===round.a)))return result;
    if(t.exchange&&!s.exchanged)return fail('Mostra anche un cambio: raggruppa le unità in una decina.');
    if(t.type==='money'&&!equations(state.equation).some(e=>e.valid&&e.values[0]===round.a&&
      e.parts.some(p=>p===`${round.b}+${round.target}`||p===`${round.target}+${round.b}`)))return fail('Registra anche l’addizione di controllo: dal prezzo, con il resto, ritorni al pagamento.');
    if(t.type==='tappa'&&!equations(state.equation).some(e=>e.valid&&e.values[0]===round.target&&
      e.parts.some(p=>p===`${round.via}+${round.target-round.via}`||p===`${round.target-round.via}+${round.via}`)))return fail('Registra anche la nuova somma dopo la tappa alla decina.');
  } else if(t.mode==='composition'||t.mode==='mass'){
    if(total(state.pieces)!==round.target)return fail('Confronta il materiale con la quantità rappresentata o richiesta.');
    if(t.mode==='mass'&&(!state.chest||totals.c!==round.target))return fail('Confronta i piatti della bilancia.');
    if(t.intervals?.some(([lo,hi])=>!relation(state.equation,lo,'<','M')||!relation(state.equation,'M','<',hi)))return fail('Registra anche i due intervalli ricavati dalle prove, usando M per la massa ignota.');
    if(t.minimum){
      const expected=[100,10,1].flatMap(d=>Array(Math.floor(round.target/d)%10).fill(d)).sort((a,b)=>a-b);
      if(state.pieces.map(p=>p.value).sort((a,b)=>a-b).join()!==expected.join())return fail('Confronta i cambi possibili: usa meno pesetti senza cambiare la massa.');
    }
  } else if(t.mode==='line'){
    const hops=s.hops||[],positions=[t.start,...hops.map((_,i)=>t.start+hops.slice(0,i+1).reduce((a,b)=>a+b,0))];
    if(!hops.length||positions.at(-1)!==t.end||t.via!=null&&!positions.includes(t.via))return fail('Ripercorri i salti, la tappa richiesta e il punto di arrivo.');
  } else if(t.mode==='bounds'){
    if(s.lower!==t.lower||s.upper!==t.upper)return fail('Disponi i due limiti ai lati della massa sconosciuta.');
    if(!relation(state.equation,t.lower,'<','M')||!relation(state.equation,'M','<',t.upper))return fail('Registra entrambi i confronti con M, la massa che non conosci.');
  } else if(t.mode==='compare'||t.mode==='order'){
    const wanted=t.order||[...t.tokens.filter(x=>x!==t.heavy),t.heavy];
    if((s.order||[]).join('|')!==wanted.join('|'))return fail('Confronta le cassette con le prove della bilancia.');
    if(!wanted.slice(1).every((name,i)=>relation(state.equation,wanted[i],'<',name)))return fail('Registra i confronti fra gli oggetti, senza inventare masse numeriche.');
  } else if(t.mode==='unit'){
    if(s.unit!==t.unit)return fail('Confronta lo strumento con la grandezza richiesta.');
    if(!relation(state.equation,t.object,'=',t.unit))return fail('Collega nel registro l’oggetto alla sua unità: usa g oppure cm.');
  } else if(t.mode==='spans'){
    if(s.adult!==t.adult||s.child!==t.child)return fail('Ricostruisci entrambe le misurazioni della stessa lavagna.');
    if(!relation(state.equation,'spannaAdulto','>','spannaAlunno')||!relation(state.equation,t.adult,'<',t.child))return fail('Confronta le due unità e i due numeri di spanne nel registro.');
  } else if(t.mode==='length'){
    const orange=total(state.pieces.filter(p=>p.color==='orange')),blue=total(state.pieces.filter(p=>p.color==='blue'));
    if(orange!==t.half||blue!==t.half||totals.c!==2||totals.a!==t.half-1||totals.b!==t.half-1)return fail('Ricostruisci le due metà e separa un centimetro per ciascun bordo.');
  }
  if(['composition','mass','line','length'].includes(t.mode)){
    const goal=t.mode==='line'?t.end:round.target;
    if(!equations(state.equation).some(e=>e.valid&&Math.abs(e.values[0]-goal)<1e-8&&e.parts.some(p=>/[+-]/.test(p))))return fail('Scrivi una relazione vera che descriva il lavoro sul banco, non soltanto il risultato.');
    if(['composition','mass'].includes(t.mode)){
      const signature=values=>values.filter(n=>n!==0).sort((a,b)=>a-b).join(',');
      const grouped=new Map();
      for(const p of state.pieces)grouped.set(p.value,(grouped.get(p.value)||0)+p.value);
      const permitted=[signature(state.pieces.map(p=>p.value)),signature([...grouped.values()])];
      if(!equations(state.equation).some(e=>e.valid&&e.values[0]===goal&&e.parts.some(part=>
        !part.includes('-')&&permitted.includes(signature(part.split('+').map(Number))))))return fail('Il conto è vero: descrivi anche i gruppi o i pesetti che hai effettivamente posato.');
    }
    if(t.mode==='line'){
      let from=t.start;
      for(const hop of s.hops||[]){
        const to=from+hop;
        if(!equations(state.equation).some(e=>e.valid&&e.parts.includes(`${from}${hop<0?'-':'+'}${Math.abs(hop)}`)&&e.values[0]===to))return fail('Registra nel conto tutti i salti che hai effettivamente costruito, separandoli con ;.');
        from=to;
      }
    }
  }
  if(t.line){
    const positions=[t.start];for(const hop of s.hops||[])positions.push(positions.at(-1)+hop);
    if(positions.at(-1)!==t.end||!positions.includes(t.via))return fail('Costruisci anche i salti dal prezzo al pagamento, passando per la decina.');
  }
  if(!writtenRelationsAreValid(round,state))return fail('Controlla tutte le relazioni scritte: una parte del registro non è coerente con i dati o con il progetto.');
  return {correct:true,openReview:t.fields.some(f=>f.mode==='review'&&!/[=+−]/.test(f.answer))};
}

export function cardMove(round,input,cmd,value){
  const state=labState(input,round),s=state.catalog||={},t=round.task;
  if(cmd==='submit')return validateCard(round,state);
  if(cmd==='equation'){state.equation=String(value).slice(0,512);return {};}
  if(cmd==='key'){
    if(!/^(?:\d{1,3}(?:[.,]\d+)?|[+−=<>;,]|[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ ]*)$/.test(value))return {};
    const start=state.caret??state.equation.length,end=state.selectionEnd??start;
    if(state.equation.length-end+start+String(value).length>512)return {};
    state.equation=state.equation.slice(0,start)+value+state.equation.slice(end);state.caret=start+String(value).length;state.selectionEnd=state.caret;return {};
  }
  if(cmd==='answer'){const [index,...text]=String(value).split(':');(s.answers||={})[index]=text.join(':');return {};}
  if(cmd==='hop'){const n=Number(value);if(!Number.isInteger(n)||!n||Math.abs(n)>100)return {};if((s.hops||=[]).length<20)s.hops.push(n);return {};}
  if(cmd==='hop-draft'){s.hopDraft=String(value);return {};}
  if(cmd==='hop-use')return cardMove(round,input,'hop',s.hopDraft);
  if(cmd==='remove-hop'){s.hops?.splice(Number(value),1);return {};}
  if(cmd==='token'){
    if(!t.tokens?.includes(value))return {};
    if(t.mode==='unit')s.unit=value;
    else {s.order=(s.order||[]).filter(x=>x!==value);s.order.push(value);}
    return {};
  }
  if(cmd==='bound'){const [side,n]=String(value).split(':');if(['lower','upper'].includes(side)&&t.tokens.includes(Number(n)))s[side]=Number(n);return {};}
  if(cmd==='span'){const [which,n]=String(value).split(':');if(['adult','child'].includes(which)&&[1,.5,-1,-.5].includes(Number(n)))s[which]=Math.max(0,Math.min(50,(s[which]||0)+Number(n)));return {};}
  const before=state.pieces.filter(p=>p.value===10).length;
  const result=labMove(round,input,cmd,value);
  if(cmd==='group'&&state.pieces.filter(p=>p.value===10).length>before)s.exchanged=true;
  return result;
}

function customWorkspace(round,state){
  const t=round.task,s=state.catalog||{};
  if(t.mode==='line'||t.line){
    let from=t.start;
    const positions=[t.start];for(const hop of s.hops||[])positions.push(positions.at(-1)+hop);
    const lo=Math.min(Math.floor(t.start/10)*10-10,...positions)-5,hi=Math.max(Math.floor(t.start/10)*10+30,...positions)+5;
    const x=n=>20+600*(n-lo)/(hi-lo);
    const drawing=`<svg class="catalog-number-line" viewBox="0 0 640 110" role="img" aria-label="Linea dei salti costruiti; partenza ${t.start}">
      <path d="M20 70H620" stroke="currentColor"/>
      ${Array.from({length:Math.floor((hi-lo)/10)+1},(_,i)=>{const n=Math.ceil(lo/10)*10+i*10;return `<path d="M${x(n)} 65v10" stroke="currentColor"/><text x="${x(n)}" y="95" text-anchor="middle" fill="currentColor" font-size="12">${n}</text>`;}).join('')}
      ${(s.hops||[]).map((hop,i)=>`<path d="M${x(positions[i])} 62Q${(x(positions[i])+x(positions[i+1]))/2} ${12+i%3*8} ${x(positions[i+1])} 62" fill="none" stroke="${hop<0?'#8B5CF6':'#F97316'}" stroke-width="3"/>`).join('')}
      <circle cx="${x(positions.at(-1))}" cy="70" r="4" fill="currentColor"/></svg>`;
    return `<div class="catalog-workspace"><h2>Costruisci i salti</h2><p>Partenza: ${t.start}. Ogni salto si può togliere toccandolo.</p>
      <div class="catalog-hop-stock">${[1,-1].map(sign=>`<div>${[1,2,3,4,5,10,20,30,50,100].map(n=>control(`${sign>0?'+':'−'}${n}`,'hop',sign*n)).join('')}</div>`).join('')}</div>
      <label>Salto scelto da te (da −100 a 100, escluso zero) <input data-card-hop type="number" step="1" value="${esc(s.hopDraft||'')}"></label>
      ${control('Posa questo salto','hop-use','')}
      ${drawing}<div class="catalog-hop-path">${(s.hops||[]).map((hop,i)=>{const a=from;from+=hop;return control(`${a} ⌒ ${from} (${hop>0?'+':''}${hop})`,'remove-hop',i);}).join('')}</div></div>`;
  }
  if(['compare','order','unit'].includes(t.mode)){
    return `<div class="catalog-workspace"><h2>${t.mode==='unit'?'Associa lo strumento e l’unità':'Disponi gli oggetti dal più leggero'}</h2>
      <p>Tocca una tessera per posarla in fondo o per cambiarne la posizione. Non ci sono posti giusti obbligati.</p>
      <div class="av-actions">${t.tokens.map(token=>control(t.mode==='unit'?`${token==='g'?'⚖':'↔'} ${token}`:`▣ ${token}`,'token',token)).join('')}</div>
      <div class="catalog-order" aria-label="Disposizione attuale">${esc(t.mode==='unit'?`${t.object} → ${s.unit||'□'}`:(s.order||[]).join(' → '))}</div></div>`;
  }
  if(t.mode==='bounds')return `<div class="catalog-workspace"><h2>I due limiti</h2><p>Disponi i pesetti intorno alla massa sconosciuta M.</p>
    ${['lower','upper'].map(side=>`<section><h3>${side==='lower'?'Limite inferiore':'Limite superiore'}</h3><div class="av-actions">${[...new Set(t.tokens)].map(n=>control(`${n} g`,'bound',`${side}:${n}`)).join('')}</div></section>`).join('')}
    <p class="catalog-order">${s.lower??'□'} &lt; M &lt; ${s.upper??'□'}</p></div>`;
  if(t.mode==='spans')return `<div class="catalog-workspace"><h2>Misura con le due spanne</h2>${['adult','child'].map(which=>`<section><h3>${which==='adult'?'Adulto':'Alunno'}</h3>
    <div class="catalog-span-line">${Array.from({length:Math.floor(s[which]||0)},()=>`<span style="width:${100/(which==='adult'?t.adult:t.child)}%">↔</span>`).join('')}${(s[which]||0)%1?`<span style="width:${50/(which==='adult'?t.adult:t.child)}%">½</span>`:''}</div>
    <div class="av-actions">${[1,.5,-1,-.5].map(n=>control(`${n>0?'+':''}${String(n).replace('.',',')} spanne`,'span',`${which}:${n}`)).join('')}</div></section>`).join('')}</div>`;
  return undefined;
}
export function renderCard(round,input){
  const state=labState(input,round),s=state.catalog||{};
  const fields=round.task.fields.map((field,i)=>field.mode==='review'?'':`<label class="catalog-field">${esc(field.label)}
    ${field.mode==='choice'?`<select data-card-field="${i}"><option value="">Scegli</option>${field.choices.map(c=>`<option ${s.answers?.[i]===c?'selected':''}>${esc(c)}</option>`).join('')}</select>`:
      `<input type="text" inputmode="decimal" data-card-field="${i}" value="${esc(s.answers?.[i]||'')}" autocomplete="off">`}</label>`).join('');
  const tokens=round.task.mode==='bounds'||round.task.intervals?['M']:round.task.mode==='spans'?['spannaAdulto','spannaAlunno']:round.task.mode==='unit'?[round.task.object,...round.task.tokens]:round.task.tokens?.filter(x=>typeof x==='string')||[];
  const qualitative=['compare','order','unit','bounds','spans'].includes(round.task.mode);
  const figure=round.task.figure?`<details class="catalog-reference" open><summary>Dati della scheda</summary><img src="${esc(round.task.figure.file)}" alt="${esc(round.task.figure.alt)}"></details>`:
    round.task.referenceText?`<section class="catalog-reference"><h2>Dati osservati</h2><p>${esc(round.task.referenceText)}</p>
      ${round.task.observedWeights?`<div class="catalog-known-weights" aria-label="Pesetti osservati">${round.task.observedWeights.map(n=>pieceArt({value:n},'bilancia')).join('')}</div>`:
        round.task.mode==='bounds'?`<div class="catalog-known-balances">${balanceArt('Fumetto','low',round.task.lower,esc)}${balanceArt('Fumetto','high',round.task.upper,esc)}</div>`:''}</section>`:'';
  const grid=round.task.type==='money_grid'?`<div class="catalog-price-grid" aria-label="Schieramento del pagamento; prezzo segnato dal tuo materiale">${Array.from({length:Math.ceil(Math.max(round.a,labTotals(state).b)/round.task.columns)},(_,row)=>`<span class="lab-row">${Array.from({length:round.task.columns},(_,i)=>`<i class="${row*round.task.columns+i<labTotals(state).b?'catalog-shaded':''}"></i>`).join('')}</span>`).join('')}</div>`:'';
  return `${figure}${renderLab(round,input,{workspace:round.task.line?undefined:customWorkspace(round,state),
    afterWorkspace:round.task.line?customWorkspace(round,state):grid,
    names:round.task.mode==='length'?{a:'Prima metà',b:'Seconda metà',c:'Bordi'}:undefined,
    fields,text:true,values:qualitative?round.task.mode==='bounds'?round.task.tokens.map(String):
      round.task.mode==='spans'?[round.task.adult,round.task.child].map(n=>String(n).replace('.',',')):[]:undefined,
    signs:qualitative?['=']:undefined,keys:['<','>',';',',',...tokens]})}
    ${round.task.fields.some(f=>f.mode==='review')?'<p class="catalog-review">Racconta anche il perché a un compagno o a un adulto. Le spiegazioni aperte non ricevono un voto automatico.</p>':''}`;
}
