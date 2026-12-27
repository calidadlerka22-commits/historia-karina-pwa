/* Música, voces, álbum, mapa, juego y aniversario */
const EXTRA_DEFAULTS = {
  places:[],
  questions:[
    {question:'¿Qué plan te gustaría repetir conmigo?',choices:['Una cena juntos','Un paseo al atardecer','Una tarde de películas'],answer:''},
    {question:'¿Cómo imaginas nuestro próximo aniversario?',choices:['Un viaje','Una carta y flores','Una cena especial'],answer:''}
  ],
  anniversaryTitle:'Nuestro aniversario',
  anniversaryMessage:'Gracias por otro año de nuestra historia. Te amo.'
};
function extraConfig(){
  const x=appData.extras || {};
  return {places:Array.isArray(x.places)?x.places:[],questions:Array.isArray(x.questions)?x.questions:EXTRA_DEFAULTS.questions.map(q=>({...q,choices:[...q.choices]})),
    anniversaryTitle:x.anniversaryTitle ?? EXTRA_DEFAULTS.anniversaryTitle,anniversaryMessage:x.anniversaryMessage ?? EXTRA_DEFAULTS.anniversaryMessage,
    anniversaryDate:x.anniversaryDate || ''};
}
function extraEl(tag,cls,text){return romanceEl(tag,cls,text);}
function extraEmpty(root,text){root.append(extraEl('p','romance-muted',text));}
function extraAudioKind(item){return item.category || (/^Voz-/i.test(item.name || '')?'voice':'song');}
let extraAudioSignature='',extraAlbum=[],extraSlide=0,extraSlideTimer=null,extraPlaying=false;
function renderExtraAudio(){
  const items=(appData.attachments || []).filter(x=>x.kind==='audio');
  const signature=JSON.stringify(items.map(x=>[x.name,x.size,x.category,x.data]));
  if(signature===extraAudioSignature) return;
  extraAudioSignature=signature;
  const songs=document.getElementById('extra-songs'),voices=document.getElementById('extra-voices');
  songs.replaceChildren(); voices.replaceChildren();
  for(const [root,category,empty] of [[songs,'song','Adjunta una canción en Fotos y Textos para crear la lista.'],[voices,'voice','Graba un audio o adjunta una nota de voz para escucharla aquí.']]){
    const tracks=items.filter(x=>extraAudioKind(x)===category);
    if(!tracks.length){extraEmpty(root,empty);continue;}
    tracks.forEach(item=>{
      const card=extraEl('article','extra-track');
      const audio=extraEl('audio'); audio.controls=true;audio.preload='none';audio.src=item.data;
      audio.addEventListener('play',()=>document.querySelectorAll('#extra-songs audio,#extra-voices audio').forEach(other=>{if(other!==audio)other.pause();}));
      card.append(extraEl('strong','',item.name),audio);root.append(card);
    });
  }
}
function albumItems(){
  return [...(appData.photos || []).map(p=>({kind:'image',data:p.src,name:p.caption || 'Recuerdo'})),
    ...(appData.attachments || []).filter(x=>x.kind==='video').map(x=>({kind:'video',data:x.data,name:x.name}))];
}
function renderExtraAlbum(){
  const root=document.getElementById('extra-album');root.replaceChildren();
  const items=albumItems();
  items.forEach((item,index)=>{
    const b=extraEl('button','extra-film-frame');b.type='button';
    if(item.kind==='image'){const img=extraEl('img');img.src=item.data;img.alt=item.name;img.loading='lazy';b.append(img);}
    else b.append(extraEl('span','extra-video-icon','▶ Video'));
    b.append(extraEl('span','',item.name)); b.onclick=()=>openExtraAlbum(index);root.append(b);
  });
  if(!items.length)extraEmpty(root,'Aún no hay recuerdos en el álbum.');
}
function openExtraAlbum(index=0){
  extraAlbum=albumItems();if(!extraAlbum.length)return;
  extraSlide=index;extraPlaying=false;clearTimeout(extraSlideTimer);
  const dialog=document.getElementById('extra-album-dialog');
  if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');
  showExtraSlide();
}
function showExtraSlide(){
  clearTimeout(extraSlideTimer);
  const stage=document.getElementById('extra-stage');stage.replaceChildren();
  const item=extraAlbum[extraSlide];if(!item)return;
  const media=extraEl(item.kind==='video'?'video':'img');media.src=item.data;
  if(item.kind==='video'){media.controls=true;media.playsInline=true;media.onended=()=>{if(extraPlaying)moveExtraSlide(1);};}
  else media.alt=item.name;
  stage.append(media);
  document.getElementById('extra-slide-caption').textContent=(extraSlide+1)+' / '+extraAlbum.length+' · '+item.name;
  document.getElementById('extra-play-toggle').textContent=extraPlaying?'Pausar película':'Reproducir película';
  if(extraPlaying){
    if(item.kind==='video')media.play().catch(()=>{extraPlaying=false;document.getElementById('extra-play-toggle').textContent='Reproducir película';});
    else extraSlideTimer=setTimeout(()=>moveExtraSlide(1),5000);
  }
}
function moveExtraSlide(direction){if(!extraAlbum.length)return;extraSlide=(extraSlide+direction+extraAlbum.length)%extraAlbum.length;showExtraSlide();}
function toggleExtraPlayback(){extraPlaying=!extraPlaying;showExtraSlide();}
function closeExtraAlbum(){
  extraPlaying=false;clearTimeout(extraSlideTimer);
  document.getElementById('extra-stage').replaceChildren();
  const d=document.getElementById('extra-album-dialog');if(d.close)d.close();else d.removeAttribute('open');
}
function giftOpen(note){showRomanceNote('🎁 '+(note.title || 'Regalo sorpresa'),note.text || '');}
function renderExtraGifts(){
  const root=document.getElementById('extra-gifts');root.replaceChildren();
  const notes=romanceConfig().surprises;
  notes.forEach(note=>{
    const card=extraEl('article','romance-card');
    const available=!note.date || note.date<=localDateKey();
    card.append(extraEl('span','romance-symbol',available?'🎁':'🔒'),extraEl('h3','',note.title || 'Regalo sorpresa'));
    if(note.date)card.append(extraEl('p','romance-muted','Fecha especial · '+note.date));
    const b=extraEl('button','romance-button',available?'Abrir regalo':'Disponible más adelante');b.type='button';b.disabled=!available;b.onclick=()=>giftOpen(note);
    card.append(b);root.append(card);
  });
  if(!notes.length)extraEmpty(root,'Pronto habrá un regalo sorpresa.');
}
/* Mapa esquemático con coordenadas elegidas en el editor */
const MAP_LAND=[
  '24,43 65,22 114,19 162,34 190,58 177,83 147,89 130,111 105,106 83,87 55,77',
  '118,110 145,119 165,146 174,172 153,204 138,189 132,157',
  '185,22 209,15 221,31 205,45 190,38',
  '241,42 271,29 299,38 310,54 335,49 375,28 416,37 448,52 463,73 428,91 393,85 370,109 348,101 328,82 302,87 280,68 257,70',
  '264,78 300,76 325,98 333,126 312,165 293,177 277,150 263,120 253,99',
  '373,102 397,108 411,130 397,137 382,121',
  '399,149 430,142 454,155 462,177 442,190 411,182 392,169',
  '0,225 55,215 124,218 196,211 260,221 330,214 400,219 480,211 480,240 0,240'
];
function mapSvg(){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 480 240');svg.setAttribute('class','extra-map-svg');svg.setAttribute('role','img');svg.setAttribute('aria-label','Mapa esquemático de lugares');
  const bg=document.createElementNS(ns,'rect');bg.setAttribute('width','480');bg.setAttribute('height','240');bg.setAttribute('fill','#dbeaf1');svg.append(bg);
  MAP_LAND.forEach(points=>{const p=document.createElementNS(ns,'polygon');p.setAttribute('points',points);p.setAttribute('fill','#e7d4ba');p.setAttribute('stroke','#c4a98e');svg.append(p);});
  for(let x=0;x<=480;x+=40){const l=document.createElementNS(ns,'path');l.setAttribute('d','M '+x+' 0 V 240');l.setAttribute('stroke','#7798ad55');svg.append(l);}
  for(let y=0;y<=240;y+=40){const l=document.createElementNS(ns,'path');l.setAttribute('d','M 0 '+y+' H 480');l.setAttribute('stroke','#7798ad55');svg.append(l);}
  return svg;
}
function mapMark(svg,place,index){
  const lat=Number(place.lat),lon=Number(place.lon);
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return;
  const ns='http://www.w3.org/2000/svg',g=document.createElementNS(ns,'g');
  const c=document.createElementNS(ns,'circle');c.setAttribute('cx',(lon+180)/360*480);c.setAttribute('cy',(90-lat)/180*240);c.setAttribute('r','5');c.setAttribute('fill','#9b2854');c.setAttribute('stroke','white');c.setAttribute('stroke-width','2');
  const title=document.createElementNS(ns,'title');title.textContent=place.name || 'Lugar '+(index+1);g.append(title,c);svg.append(g);
}
function renderExtraMap(){
  const root=document.getElementById('extra-map'),list=document.getElementById('extra-places');root.replaceChildren();list.replaceChildren();
  const svg=mapSvg();const places=extraConfig().places.filter(p=>p.name && p.lat!=='' && p.lon!=='' && Math.abs(Number(p.lat))<=90 && Math.abs(Number(p.lon))<=180);places.forEach((p,i)=>mapMark(svg,p,i));root.append(svg);
  places.forEach(p=>{
    const card=extraEl('article','extra-track');card.append(extraEl('strong','',p.name || 'Lugar'),extraEl('p','',p.note || ''));
    const link=extraEl('a','','Abrir ubicación en OpenStreetMap');link.href='https://www.openstreetmap.org/?mlat='+encodeURIComponent(p.lat)+'&mlon='+encodeURIComponent(p.lon)+'#map=12/'+encodeURIComponent(p.lat)+'/'+encodeURIComponent(p.lon);link.target='_blank';link.rel='noopener noreferrer';card.append(link);list.append(card);
  });
  if(!places.length)extraEmpty(list,'Añade lugares desde la pestaña 6. Complementos.');
}
let quizIndex=0,quizAnswers=[],quizSignature='';
function renderExtraQuiz(){
  const questions=extraConfig().questions.filter(q=>q.question && q.choices?.length>=2);
  const signature=JSON.stringify(questions);
  if(signature!==quizSignature){quizSignature=signature;quizIndex=0;quizAnswers=[];}
  const root=document.getElementById('extra-quiz');root.replaceChildren();
  if(!questions.length){extraEmpty(root,'Pronto habrá preguntas para jugar.');return;}
  if(quizIndex>=questions.length){
    const correct=questions.filter((q,i)=>q.answer!=='' && q.answer!=null && Number(q.answer)===quizAnswers[i]).length;
    const scored=questions.filter(q=>q.answer!=='' && q.answer!=null).length;
    root.append(extraEl('p','',scored?'Respuestas acertadas · '+correct+' de '+scored:'¡Gracias por compartir tus respuestas!'));
    const reset=extraEl('button','romance-button','Jugar otra vez');reset.type='button';reset.onclick=()=>{quizIndex=0;quizAnswers=[];renderExtraQuiz();};root.append(reset);return;
  }
  const q=questions[quizIndex];root.append(extraEl('p','romance-muted','Pregunta '+(quizIndex+1)+' de '+questions.length),extraEl('h3','',q.question));
  (q.choices || []).forEach((choice,i)=>{
    const b=extraEl('button','extra-choice',choice);b.type='button';b.onclick=()=>{quizAnswers[quizIndex]=i;quizIndex++;rainOfLove();renderExtraQuiz();};root.append(b);
  });
}
function nextAnniversary(date,now=new Date()){
  const parts=date.split('-').map(Number);if(parts.length!==3 || !parts[1] || !parts[2])return null;
  const make=year=>new Date(year,parts[1]-1,Math.min(parts[2],new Date(year,parts[1],0).getDate()));
  let next=make(now.getFullYear());const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  if(next<today)next=make(now.getFullYear()+1);
  return {next,today};
}
function renderAnniversary(){
  const config=extraConfig(),date=config.anniversaryDate || romanceConfig().startDate;
  const root=document.getElementById('extra-anniversary');root.replaceChildren();
  const dates=date?nextAnniversary(date):null;
  root.append(extraEl('h3','',config.anniversaryTitle || 'Nuestro aniversario'));
  if(!dates){extraEmpty(root,'Elige una fecha de aniversario en Complementos.');return;}
  const days=Math.round((Date.UTC(dates.next.getFullYear(),dates.next.getMonth(),dates.next.getDate())-Date.UTC(dates.today.getFullYear(),dates.today.getMonth(),dates.today.getDate()))/86400000);
  root.append(extraEl('p','extra-anniversary-count',days===0?'🎂 ¡Hoy celebramos!':'🎂 Faltan '+days+' días'));
  if(days===0){
    root.append(extraEl('p','',config.anniversaryMessage));
    if(lovePref('karina-anniversary-celebrated')!==localDateKey()){lovePref('karina-anniversary-celebrated',localDateKey());rainOfLove();}
  }
}
function renderExtras(){renderExtraAudio();renderExtraAlbum();renderExtraMap();renderExtraQuiz();renderAnniversary();}
function extraField(label,field,value,type='text'){
  const l=extraEl('label','',label),input=extraEl(type==='textarea'?'textarea':'input');
  if(type!=='textarea')input.type=type;else input.rows=3;
  input.dataset.field=field;input.value=value ?? '';l.append(input);return l;
}
function populateExtrasEditor(){
  const x=extraConfig();
  document.getElementById('extra-anniversary-date').value=x.anniversaryDate;
  document.getElementById('extra-anniversary-title').value=x.anniversaryTitle;
  document.getElementById('extra-anniversary-message').value=x.anniversaryMessage;
  for(const kind of ['places','questions']){
    const root=document.getElementById('extra-edit-'+kind);root.replaceChildren();
    x[kind].forEach((item,index)=>{
      const card=extraEl('div','romance-edit-card');
      if(kind==='places'){
        card.append(extraField('Nombre del lugar','name',item.name),extraField('Latitud','lat',item.lat,'number'),extraField('Longitud','lon',item.lon,'number'),extraField('Recuerdo','note',item.note,'textarea'));
        card.querySelectorAll('input[type=number]').forEach(el=>el.step='any');
        const map=mapSvg();mapMark(map,item,index);
        map.onclick=e=>{const r=map.getBoundingClientRect();if(!r.width||!r.height)return;card.querySelector('[data-field=lat]').value=(90-(e.clientY-r.top)/r.height*180).toFixed(4);card.querySelector('[data-field=lon]').value=(((e.clientX-r.left)/r.width)*360-180).toFixed(4);map.replaceChildren(...mapSvg().childNodes);mapMark(map,{lat:card.querySelector('[data-field=lat]').value,lon:card.querySelector('[data-field=lon]').value},index);};
        card.append(extraEl('p','romance-muted','Toca el mapa para elegir coordenadas aproximadas.'),map);
      } else {
        card.append(extraField('Pregunta','question',item.question),extraField('Opciones, una por línea','choices',(item.choices || []).join('\n'),'textarea'),extraField('Número de respuesta correcta, opcional','answer',item.answer==='' || item.answer==null?'':Number(item.answer)+1,'number'));
      }
      const remove=extraEl('button','romance-remove','Quitar');remove.type='button';remove.onclick=()=>{readExtrasEditor();appData.extras[kind].splice(index,1);populateExtrasEditor();};card.append(remove);root.append(card);
    });
  }
}
function readExtrasEditor(){
  const x={anniversaryDate:document.getElementById('extra-anniversary-date').value,anniversaryTitle:document.getElementById('extra-anniversary-title').value,anniversaryMessage:document.getElementById('extra-anniversary-message').value};
  for(const kind of ['places','questions']){
    x[kind]=Array.from(document.getElementById('extra-edit-'+kind).children).map(card=>{
      const v={};card.querySelectorAll('[data-field]').forEach(f=>v[f.dataset.field]=f.value.trim());
      if(kind==='questions'){v.choices=(v.choices || '').split('\n').map(t=>t.trim()).filter(Boolean);v.answer=v.answer===''?'':Number(v.answer)-1;}
      return v;
    });
  }
  appData.extras=x;
}
function validateExtras(){
  const x=appData.extras;if(!x)return true;
  const badPlace=x.places.some(p=>(p.name || p.note || p.lat || p.lon) && (!p.name || p.lat==='' || p.lon==='' || !Number.isFinite(Number(p.lat)) || !Number.isFinite(Number(p.lon)) || Math.abs(Number(p.lat))>90 || Math.abs(Number(p.lon))>180));
  const badQuestion=x.questions.some(q=>(q.question || q.choices.length || q.answer!=='') && (!q.question || q.choices.length<2 || (q.answer!=='' && (!Number.isInteger(Number(q.answer)) || Number(q.answer)<0 || Number(q.answer)>=q.choices.length))));
  if(badPlace || badQuestion){showToast('Completa los lugares y las preguntas antes de compartir.');return false;}
  return true;
}
function addExtraItem(kind){
  readExtrasEditor();
  appData.extras[kind].push(kind==='places'?{name:'',lat:'',lon:'',note:''}:{question:'',choices:['',''],answer:''});
  /* Las filas nuevas vacías se conservan durante la edición. */
  populateExtrasEditor();
}
document.addEventListener('DOMContentLoaded',()=>{
  let day=localDateKey();
  setInterval(()=>{if(day!==localDateKey()){day=localDateKey();renderAnniversary();}},15000);
  document.getElementById('extra-album-dialog').addEventListener('close',()=>{
    extraPlaying=false;clearTimeout(extraSlideTimer);document.getElementById('extra-stage').replaceChildren();
  });
});

