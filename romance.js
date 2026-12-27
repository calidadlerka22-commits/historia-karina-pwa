/* Experiencias de Nuestra Historia */
const ROMANCE_DEFAULTS = {
  startDate:'',
  surprises:[{title:'Una carta para ti', date:'', text:'Gracias por cada sonrisa y por cada momento que compartimos. Te amo.'}],
  stars:[
    {title:'Tu sonrisa', text:'Tu sonrisa ilumina mis días.'},
    {title:'Nuestros recuerdos', text:'Cada momento contigo tiene un lugar especial en mi corazón.'},
    {title:'Nuestro futuro', text:'Me emociona todo lo que nos falta por vivir juntos.'}
  ]
};
function romanceConfig() {
  const r = appData.romance || {};
  return {
    startDate:typeof r.startDate === 'string' ? r.startDate : '',
    surprises:Array.isArray(r.surprises) ? r.surprises : ROMANCE_DEFAULTS.surprises.map(x=>({...x})),
    stars:Array.isArray(r.stars) ? r.stars : ROMANCE_DEFAULTS.stars.map(x=>({...x}))
  };
}
function romanceEl(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
}
function showRomanceNote(title, text) {
  const dialog = document.getElementById('romance-dialog');
  document.getElementById('romance-note-title').textContent = title;
  document.getElementById('romance-note-text').textContent = text;
  if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open','');
  rainOfLove();
}
function closeRomanceNote() {
  const dialog = document.getElementById('romance-dialog');
  if (dialog.close) dialog.close(); else dialog.removeAttribute('open');
}
function localDateKey(now = new Date()) {
  return now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + '-' + String(now.getDate()).padStart(2,'0');
}
function updateLoveClock() {
  const root = document.getElementById('love-clock');
  if (!root) return;
  const date = romanceConfig().startDate;
  const start = date ? new Date(date + 'T00:00:00') : null;
  const valid = start && Number.isFinite(start.getTime());
  if (!valid) {
    root.replaceChildren(romanceEl('p','romance-muted','Cada día juntos es un nuevo recuerdo. La fecha de inicio se elige en el editor.'));
    return;
  }
  const minutes = Math.max(0, Math.floor((Date.now()-start.getTime())/60000));
  const units = [[Math.floor(minutes/1440),'días'],[Math.floor(minutes/60)%24,'horas'],[minutes%60,'minutos']];
  root.replaceChildren();
  units.forEach(([n,label])=>{
    const block=romanceEl('div','romance-unit');
    block.append(romanceEl('strong','',String(n)),romanceEl('span','',label));
    root.append(block);
  });
}
function renderRomance() {
  const config=romanceConfig();
  updateLoveClock();
  const timeline=document.getElementById('love-timeline');
  const surprises=document.getElementById('love-surprises');
  const stars=document.getElementById('love-stars');
  timeline.replaceChildren(); surprises.replaceChildren(); stars.replaceChildren();
  (appData.photos || []).forEach(photo=>{
    const item=romanceEl('li','romance-timeline-item');
    const button=romanceEl('button','romance-timeline-button');
    button.type='button';
    const img=romanceEl('img');
    img.src=photo.src; img.alt=photo.caption || 'Recuerdo'; img.loading='lazy';
    const content=romanceEl('span','romance-timeline-text');
    content.append(romanceEl('small','',photo.date || 'Recuerdo'),romanceEl('strong','',photo.caption || 'Un momento juntos'));
    button.append(img,content);
    button.onclick=()=>openLightbox(photo);
    item.append(button); timeline.append(item);
  });
  config.surprises.forEach(note=>{
    const card=romanceEl('article','romance-card');
    const available=!note.date || note.date <= localDateKey();
    card.append(romanceEl('span','romance-symbol',available?'💌':'🎁'),romanceEl('h3','',note.title || 'Carta sorpresa'));
    if (note.date) card.append(romanceEl('p','romance-muted',available?'Disponible desde '+note.date:'Disponible el '+note.date));
    const button=romanceEl('button','romance-button',available?'Abrir sorpresa':'Aún no disponible');
    button.type='button'; button.disabled=!available;
    button.onclick=()=>showRomanceNote(note.title,note.text);
    card.append(button); surprises.append(card);
  });
  if (!config.surprises.length) surprises.append(romanceEl('p','romance-muted','Pronto habrá una sorpresa.'));
  config.stars.forEach((note,index)=>{
    const button=romanceEl('button','romance-star','★');
    button.type='button'; button.style.setProperty('--star-delay',(-index*.35)+'s');
    button.setAttribute('aria-label','Abrir dedicatoria '+(note.title || (index+1)));
    button.title=note.title || 'Dedicatoria';
    button.onclick=()=>showRomanceNote(note.title,note.text);
    stars.append(button);
  });
  if (!config.stars.length) stars.append(romanceEl('p','romance-muted','Pronto habrá estrellas con dedicatorias.'));
}
function romanceNight(enabled) {
  document.body.classList.toggle('romance-night',enabled);
  const button=document.getElementById('romance-night-toggle');
  if (button) {
    button.setAttribute('aria-pressed',String(enabled));
    button.textContent=enabled?'☀️ Volver al día':'🌙 Modo noche';
  }
  lovePref('karina-night-mode',enabled?'on':'off');
}
function populateRomanceEditor() {
  const config=romanceConfig();
  document.getElementById('romance-start-date').value=config.startDate;
  ['surprises','stars'].forEach(kind=>{
    const list=document.getElementById('romance-edit-'+kind);
    list.replaceChildren();
    config[kind].forEach((note,index)=>{
      const card=romanceEl('div','romance-edit-card');
      const label=romanceEl('label','','Título');
      const title=romanceEl('input');
      title.value=note.title || ''; title.maxLength=100; title.dataset.field='title';
      label.append(title); card.append(label);
      if (kind==='surprises') {
        const dateLabel=romanceEl('label','','Fecha para abrir (opcional)');
        const date=romanceEl('input'); date.type='date'; date.value=note.date || ''; date.dataset.field='date';
        dateLabel.append(date); card.append(dateLabel);
      }
      const textLabel=romanceEl('label','','Dedicatoria');
      const text=romanceEl('textarea'); text.rows=3; text.value=note.text || ''; text.dataset.field='text';
      textLabel.append(text); card.append(textLabel);
      const remove=romanceEl('button','romance-remove','Quitar');
      remove.type='button'; remove.onclick=()=>{ readRomanceEditor(); appData.romance[kind].splice(index,1); populateRomanceEditor(); };
      card.append(remove); list.append(card);
    });
  });
}
function readRomanceEditor() {
  const date=document.getElementById('romance-start-date');
  if (!date) return;
  const result={startDate:date.value};
  ['surprises','stars'].forEach(kind=>{
    result[kind]=Array.from(document.getElementById('romance-edit-'+kind).children).map(card=>{
      const note={};
      card.querySelectorAll('[data-field]').forEach(field=>{note[field.dataset.field]=field.value;});
      return note;
    });
  });
  appData.romance=result;
}
function addRomanceNote(kind) {
  readRomanceEditor();
  appData.romance[kind].push({title:'',text:'',...(kind==='surprises'?{date:''}:{})});
  populateRomanceEditor();
}
document.addEventListener('DOMContentLoaded',()=>{
  romanceNight(lovePref('karina-night-mode')==='on');
  let day=localDateKey();
  setInterval(()=>{
    updateLoveClock();
    if (day !== localDateKey()) { day=localDateKey(); renderRomance(); }
  },15000);
});

