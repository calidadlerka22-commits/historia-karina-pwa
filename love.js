/* Recuerdos multimedia, avisos y efectos de la historia */
let loveRecorder, loveStream, loveTimer;
const MEDIA_FILE_LIMIT = 5 * 1024 * 1024;
const MEDIA_TOTAL_LIMIT = 25 * 1024 * 1024;
function lovePref(key, value) {
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    return localStorage.getItem(key) || '';
  } catch { return ''; }
}
function mediaStatus(message) {
  document.getElementById('media-status').textContent = message;
}
function renderMedia() {
  const gallery = document.getElementById('media-gallery');
  const editor = document.getElementById('media-editor-list');
  gallery.replaceChildren();
  editor.replaceChildren();
  (appData.attachments || []).forEach((item, index) => {
    const card = document.createElement('article');
    if (item.kind === 'audio' || item.kind === 'video') {
      const player = document.createElement(item.kind);
      player.controls = true;
      player.preload = 'none';
      player.src = item.data;
      if (item.kind === 'video') player.playsInline = true;
      card.appendChild(player);
    }
    const label = document.createElement('p');
    label.textContent = item.name;
    label.style.cssText = 'font-weight:700;color:#742044;margin:.5rem 0;overflow-wrap:anywhere';
    card.appendChild(label);
    const download = document.createElement('a');
    download.href = item.data;
    download.download = item.name;
    download.textContent = 'Descargar archivo';
    card.appendChild(download);
    gallery.appendChild(card);
    const row = document.createElement('p');
    row.style.cssText = 'display:flex;justify-content:space-between;gap:1rem;padding:.5rem 0;overflow-wrap:anywhere';
    const name = document.createElement('span');
    name.textContent = item.name;
    if (item.kind === 'audio') {
      const title = document.createElement('input');
      title.type='text'; title.value=item.name; title.maxLength=120;
      title.setAttribute('aria-label','Nombre del audio');
      title.onchange=()=>{if(title.value.trim()){item.name=title.value.trim();item.category=category.value;name.textContent=item.name;}};
      row.append(title);
      const category = document.createElement('select');
      category.setAttribute('aria-label','Tipo de audio');
      for (const [value,label] of [['song','Canción'],['voice','Mensaje de voz']]) {
        const option = document.createElement('option');
        option.value=value; option.textContent=label;
        category.append(option);
      }
      category.value=item.category || (/^Voz-/i.test(item.name || '')?'voice':'song');
      category.onchange=()=>{item.category=category.value;};
      row.append(category);
    }
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Eliminar';
    remove.onclick = () => {
      appData.attachments.splice(index, 1);
      renderMedia();
      mediaStatus('Archivo eliminado del borrador. Guarda para compartir.');
    };
    row.append(name, remove);
    editor.appendChild(row);
  });
  if (!gallery.childElementCount) {
    const p = document.createElement('p');
    p.textContent = 'Pronto habrá nuevos recuerdos aquí.';
    gallery.appendChild(p);
  }
}
async function addMediaFiles(files) {
  appData.attachments = appData.attachments || [];
  for (const file of Array.from(files || [])) {
    const total = appData.attachments.reduce((sum, item) => sum + (item.size || 0), 0);
    if (file.size > MEDIA_FILE_LIMIT || total + file.size > MEDIA_TOTAL_LIMIT) {
      mediaStatus('El archivo supera el límite de 5 MB o el total de 25 MB.');
      continue;
    }
    const data = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    }).catch(() => null);
    if (!data) { mediaStatus('No se pudo leer el archivo.'); continue; }
    const ext = file.name.toLowerCase().split('.').pop();
    const kind = file.type.startsWith('audio/') || ['mp3','m4a','wav','ogg','flac','aac'].includes(ext) ? 'audio'
      : file.type.startsWith('video/') || ['mp4','mov','webm','avi','mkv'].includes(ext) ? 'video' : 'file';
    appData.attachments.push({ name:file.name, size:file.size, kind, data });
    mediaStatus('Archivo añadido al borrador. Guarda los cambios para compartir.');
  }
  renderMedia();
}
async function startLoveRecording() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
    return mediaStatus('Este navegador no permite grabar audio. Puedes adjuntar una grabación.');
  try {
    loveStream = await navigator.mediaDevices.getUserMedia({ audio:true });
    const mimeType = ['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(type => MediaRecorder.isTypeSupported(type));
    loveRecorder = new MediaRecorder(loveStream, mimeType ? { mimeType } : undefined);
    const chunks = [];
    loveRecorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    loveRecorder.onstop = async () => {
      clearTimeout(loveTimer);
      loveStream.getTracks().forEach(track => track.stop());
      const type = loveRecorder.mimeType || 'audio/webm';
      const ext = type.includes('mp4') ? 'm4a' : 'webm';
      await addMediaFiles([new File(chunks, 'Voz-' + Date.now() + '.' + ext, { type })]);
      document.getElementById('record-start').classList.remove('hidden');
      document.getElementById('record-stop').classList.add('hidden');
    };
    loveRecorder.start();
    document.getElementById('record-start').classList.add('hidden');
    document.getElementById('record-stop').classList.remove('hidden');
    mediaStatus('Grabando audio…');
    loveTimer = setTimeout(stopLoveRecording, 60000);
  } catch {
    loveStream?.getTracks().forEach(track => track.stop());
    mediaStatus('No se pudo acceder al micrófono. Revisa el permiso del navegador.');
  }
}
function stopLoveRecording() {
  if (loveRecorder?.state === 'recording') loveRecorder.stop();
}
function rainOfLove() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const symbols = ['❤️','💕','💖','🌹','✨','💗'];
  for (let i = 0; i < 36; i++) setTimeout(() => {
    const heart = document.createElement('span');
    heart.className = 'love-rain';
    heart.setAttribute('aria-hidden','true');
    heart.textContent = symbols[Math.floor(Math.random()*symbols.length)];
    heart.style.left = Math.random()*100+'vw';
    heart.style.fontSize = (15+Math.random()*18)+'px';
    heart.style.setProperty('--drift', (Math.random()*100-50)+'px');
    heart.style.animationDuration = (3+Math.random()*3)+'s';
    document.body.appendChild(heart);
    heart.onanimationend = () => heart.remove();
  }, i*65);
}
async function enableLoveNotifications() {
  const status = document.getElementById('notification-status');
  if (!('Notification' in window)) {
    status.textContent = 'Este navegador no ofrece avisos. En iPhone abre la app desde la pantalla de inicio.';
    return;
  }
  try {
    const permission = await Notification.requestPermission();
    status.textContent = permission === 'granted' ? 'Avisos activados mientras la app está abierta.' : 'Permiso de avisos no concedido.';
    if (permission === 'granted') lovePref('karina-notices', 'on');
  } catch { status.textContent = 'No se pudieron activar los avisos en este navegador.'; }
}
async function announceLoveUpdate() {
  rainOfLove();
  showToast('Hay una novedad en nuestra historia 💖');
  if (lovePref('karina-notices') !== 'on' || !('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration) await registration.showNotification('Nuestra historia tiene novedades 💖', {
      body:'Abre la app para ver los nuevos recuerdos.', icon:'./icons/icon-192.png', tag:'karina-update'
    });
    else new Notification('Nuestra historia tiene novedades 💖', { body:'Abre la app para ver los nuevos recuerdos.' });
  } catch {}
}

