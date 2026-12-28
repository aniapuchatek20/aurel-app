const ROOM_PHOTOS = {
  'morning-ritual': 'https://pexels.com',
  'evening-reset': 'https://pexels.com',
  'deep-focus': 'https://pexels.com',
  'sleep-mode': 'https://pexels.com',
  'spa-moment': 'https://pexels.com'
};

function initGreeting() {
  const hour = new Date().getHours();
  const el = document.getElementById('greetingHeading');
  if (!el) return;
  if (hour < 12) el.innerText = 'Good morning';
  else if (hour < 18) el.innerText = 'Good afternoon';
  else el.innerText = 'Good evening';
}

function switchTab(tabName) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const target = document.getElementById('view-' + tabName);
  if (target) target.classList.add('active');
  const navBtn = document.querySelector(`.nav-item[data-tab="${tabName}"]`);
  if (navBtn) navBtn.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.innerText = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

function toggleMasterPower() {
  deviceState.power = !deviceState.power;
  saveState();
  renderAll();
  showToast(deviceState.power ? 'AURÉL One turned on' : 'AURÉL One in standby');
}

function getScentMeta(id) {
  return SCENT_CATALOG.find(s => s.id === id) || { name: 'Empty', color: '#B38A58' };
}

function getBlendSummary(blendObj) {
  const parts = [];
  if (blendObj.slot1 > 0) parts.push(`${getScentMeta(deviceState.slots[0].scentId).name} ${blendObj.slot1}%`);
  if (blendObj.slot2 > 0) parts.push(`${getScentMeta(deviceState.slots[1].scentId).name} ${blendObj.slot2}%`);
  if (blendObj.slot3 > 0) parts.push(`${getScentMeta(deviceState.slots[2].scentId).name} ${blendObj.slot3}%`);
  return parts.length ? parts.join(' · ') : 'No scent';
}

function applyAmbientTheme(hexColor, isOn) {
  const glow = isOn ? `${hexColor}66` : 'rgba(180, 170, 160, 0.12)';
  document.documentElement.style.setProperty('--room-glow', glow);
}

function renderHome() {
  const current = atmospheres.find(a => a.id === activeAtmosphereId) || atmospheres[0];
  const heroCard = document.getElementById('homeHeroCard');
  const photoUrl = ROOM_PHOTOS[current.id] || ROOM_PHOTOS['evening-reset'];
  if (heroCard) {
    heroCard.style.backgroundImage = `url('${photoUrl}'), ${current.gradient}`;
  }

  const isLightActive = deviceState.power && deviceState.lightOn;
  const isScentActive = deviceState.power && deviceState.scentOn;
  applyAmbientTheme(deviceState.color, isLightActive);

  const homeHalo = document.getElementById('homeVisualHalo');
  const homeMist = document.getElementById('homeVisualMist');
  if (homeHalo && homeMist) {
    homeHalo.style.opacity = isLightActive ? Math.max(0.35, deviceState.brightness / 100) : '0.2';
    homeHalo.style.boxShadow = isLightActive ? `0 0 ${18 + deviceState.brightness * 0.35}px ${deviceState.color}` : 'none';
    homeMist.className = isScentActive ? 'mist-stream' : 'mist-stream off';
  }

  document.getElementById('heroTitle').innerText = current.name;
  document.getElementById('heroDesc').innerText = current.desc;
  document.getElementById('heroStateBadge').innerText = deviceState.power ? '● ACTIVE' : '○ STANDBY';

  const blendText = isScentActive ? getBlendSummary(current.blend) : 'Scent off';
  const lightText = isLightActive ? `${current.lightPreset} · ${deviceState.brightness}%` : 'Light off';
  document.getElementById('heroPills').innerHTML = `<span class="meta-tag">${lightText}</span><span class="meta-tag">${blendText}</span>`;

  document.getElementById('quickAtmospheresGrid').innerHTML = atmospheres.slice(0, 4).map(a => `
    <button class="quick-tile ${a.id === activeAtmosphereId && deviceState.power ? 'active' : ''}" onclick="quickActivate('${a.id}')">
      <h4>${a.name}</h4><span>${a.mood}</span>
    </button>
  `).join('');

  document.getElementById('homeDevName').innerText = deviceState.name;
  document.getElementById('homeDevMeta').innerText = `${deviceState.room} · Light & 3-Capsule Diffuser`;
  document.getElementById('homeDevStatus').innerText = deviceState.power ? 'Connected' : 'Standby';
  document.getElementById('homeDevStatus').className = deviceState.power ? 'badge badge-connected' : 'badge badge-muted';
  document.getElementById('systemDot').className = deviceState.power ? 'dot' : 'dot off';
  document.getElementById('systemStatusText').innerText = `${deviceState.name} • ${deviceState.power ? 'Active' : 'Standby'}`;
  document.getElementById('masterPowerBtn').className = deviceState.power ? 'power-btn' : 'power-btn off';
}

function quickActivate(id) {
  activeAtmosphereId = id;
  deviceState.power = true;
  const chosen = atmospheres.find(a => a.id === id);
  if (chosen) {
    deviceState.brightness = chosen.brightness;
    deviceState.color = chosen.color;
    deviceState.slots[0].ratio = chosen.blend.slot1;
    deviceState.slots[1].ratio = chosen.blend.slot2;
    deviceState.slots[2].ratio = chosen.blend.slot3;
  }
  saveState();
  renderAll();
  showToast(`Activated: ${chosen.name}`);
}

function renderAtmospheresList() {
  document.getElementById('atmospheresListContainer').innerHTML = atmospheres.map(a => {
    const photoUrl = ROOM_PHOTOS[a.id] || ROOM_PHOTOS['evening-reset'];
    return `
      <div class="atmo-card ${a.id === activeAtmosphereId ? 'active' : ''}" onclick="openAtmosphereDetails('${a.id}')">
        <div class="atmo-banner" style="background:${a.gradient};">
          <img src="${photoUrl}" alt="${a.name}" class="atmo-banner-img" onerror="this.style.display='none'" />
          <span class="active-pill" style="margin:0; align-self:flex-start;">${a.mood}</span>
          <span style="font-size:18px; text-shadow:0 2px 6px rgba(0,0,0,0.4);">${a.favorite ? '★' : ''}</span>
        </div>
        <div class="atmo-body">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <h3>${a.name}</h3>
            ${a.id === activeAtmosphereId
              ? '<span class="badge badge-connected">● Active</span>'
              : `<button class="btn-secondary" style="padding:6px 12px; font-size:12px;" onclick="event.stopPropagation(); quickActivate('${a.id}')">Activate</button>`}
          </div>
          <p>${a.desc}</p>
          <div class="atmo-tags">
            <span class="tag-soft">☀ ${a.lightPreset} · ${a.brightness}%</span>
            <span class="tag-soft">✦ ${getBlendSummary(a.blend)}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function openCurrentDetails() { openAtmosphereDetails(activeAtmosphereId); }

function openAtmosphereDetails(id) {
  selectedDetailId = id;
  const a = atmospheres.find(item => item.id === id);
  if (!a) return;
  const photoUrl = ROOM_PHOTOS[a.id] || ROOM_PHOTOS['evening-reset'];
  const banner = document.getElementById('detailBanner');
  banner.style.backgroundImage = `url('${photoUrl}'), ${a.gradient}`;
  document.getElementById('detailMoodLabel').innerText = a.mood.toUpperCase();
  document.getElementById('detailTitle').innerText = a.name;
  document.getElementById('detailDesc').innerText = a.desc;
  document.getElementById('detailLightInfo').innerText = `${a.lightPreset} · ${a.brightness}%`;
  document.getElementById('detailScentInfo').innerText = getBlendSummary(a.blend);
  document.getElementById('favToggleBtn').innerText = a.favorite ? '★ Favorited' : '☆ Favorite';
  switchTab('atmosphere-details');
}
function activateSelectedAtmosphere() { quickActivate(selectedDetailId); switchTab('home'); }

function toggleFavoriteSelected() {
  const a = atmospheres.find(item => item.id === selectedDetailId);
  if (!a) return;
  a.favorite = !a.favorite;
  saveState(); openAtmosphereDetails(selectedDetailId); renderAtmospheresList();
  showToast(a.favorite ? 'Added to favorites' : 'Removed from favorites');
}

function deleteSelectedAtmosphere() {
  if (atmospheres.length <= 1) { showToast('At least one atmosphere must remain'); return; }
  atmospheres = atmospheres.filter(a => a.id !== selectedDetailId);
  if (activeAtmosphereId === selectedDetailId) activeAtmosphereId = atmospheres[0].id;
  saveState(); renderAll(); switchTab('atmospheres');
  showToast('Atmosphere deleted');
}

function editSelectedAtmosphere() {
  const a = atmospheres.find(item => item.id === selectedDetailId);
  if (!a) return;
  editingAtmosphereId = a.id;
  document.getElementById('createHeading').innerText = 'Edit Atmosphere';
  document.getElementById('createNameInput').value = a.name;
  document.getElementById('createDescInput').value = a.desc;
  document.getElementById('createBrightSlider').value = a.brightness;
  document.getElementById('createBrightVal').innerText = a.brightness + '%';
  document.querySelectorAll('#moodPills .choice-pill').forEach(btn => btn.classList.toggle('selected', btn.innerText === a.mood));
  document.querySelectorAll('#lightPresetPills .choice-pill').forEach(btn => btn.classList.toggle('selected', btn.innerText === a.lightPreset));
  renderCreateBlendSliders(a.blend);
  switchTab('create');
}

function startCreateNew() {
  editingAtmosphereId = null;
  document.getElementById('createHeading').innerText = 'Create Atmosphere';
  document.getElementById('createNameInput').value = '';
  document.getElementById('createDescInput').value = '';
  document.getElementById('createBrightSlider').value = 65;
  document.getElementById('createBrightVal').innerText = '65%';
  renderCreateBlendSliders({ slot1: 50, slot2: 50, slot3: 0 });
  switchTab('create');
}

function selectSinglePill(btn) {
  btn.parentElement.querySelectorAll('.choice-pill').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
}

function renderCreateBlendSliders(blend) {
  document.getElementById('createBlendContainer').innerHTML = deviceState.slots.map((s, idx) => {
    const val = blend['slot' + (idx + 1)] || 0;
    return `<div class="slot-box"><div class="slot-top"><span>Slot ${s.slot}: ${getScentMeta(s.scentId).name}</span><span class="control-val" id="createSlotVal${idx}">${val}%</span></div><input type="range" id="createSlotRange${idx}" min="0" max="100" step="10" value="${val}" oninput="document.getElementById('createSlotVal${idx}').innerText = this.value + '%'" /></div>`;
  }).join('');
}

function saveAtmosphere() {
  const name = document.getElementById('createNameInput').value.trim();
  if (!name) { showToast('Please enter a name'); return; }
  const mood = document.querySelector('#moodPills .choice-pill.selected')?.innerText || 'Calm';
  const lightPreset = document.querySelector('#lightPresetPills .choice-pill.selected')?.innerText || 'Warm white';
  const brightness = parseInt(document.getElementById('createBrightSlider').value, 10);
  const desc = document.getElementById('createDescInput').value.trim() || `Custom ${mood.toLowerCase()} ritual.`;
  const blend = {
    slot1: parseInt(document.getElementById('createSlotRange0').value, 10),
    slot2: parseInt(document.getElementById('createSlotRange1').value, 10),
    slot3: parseInt(document.getElementById('createSlotRange2').value, 10)
  };
  if (editingAtmosphereId) {
    const idx = atmospheres.findIndex(a => a.id === editingAtmosphereId);
    if (idx !== -1) atmospheres[idx] = { ...atmospheres[idx], name, mood, desc, lightPreset, brightness, blend };
    showToast('Atmosphere updated');
  } else {
    const newAtmo = {
      id: 'custom-' + Date.now(), name, mood, desc, lightPreset, brightness,
      color: '#F5C682', blend,
      gradient: 'linear-gradient(135deg, #6E5A47 0%, #C7A986 100%)', favorite: true
    };
    atmospheres.unshift(newAtmo);
    activeAtmosphereId = newAtmo.id;
    showToast('New atmosphere saved');
  }
  editingAtmosphereId = null; saveState(); renderAll(); switchTab('atmospheres');
}
function openDeviceControl() { renderDeviceControl(); switchTab('device-control'); }

function renderVisualizer() {
  const halo = document.getElementById('visualHalo');
  const mist = document.getElementById('visualMist');
  const statusLine = document.getElementById('visualStatusLine');
  const vialsRow = document.getElementById('visualVialsRow');
  if (!halo || !vialsRow) return;

  const isLightActive = deviceState.power && deviceState.lightOn;
  const isScentActive = deviceState.power && deviceState.scentOn;

  halo.style.opacity = isLightActive ? Math.max(0.35, deviceState.brightness / 100) : '0.2';
  halo.style.boxShadow = isLightActive ? `0 0 ${20 + deviceState.brightness * 0.35}px ${deviceState.color}` : 'none';
  mist.className = isScentActive ? 'mist-stream' : 'mist-stream off';

  statusLine.innerText = !deviceState.power
    ? 'Standby Mode'
    : `${isLightActive ? `Light ${deviceState.brightness}%` : 'Light Off'} · ${isScentActive ? `Mist ${deviceState.mistIntensity}%` : 'Diffuser Off'}`;

  vialsRow.innerHTML = deviceState.slots.map(s => {
    const meta = getScentMeta(s.scentId);
    return `
      <div class="vial-item">
        <div style="font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${meta.name}</div>
        <div class="vial-bar-bg">
          <div class="vial-bar-fill" style="width:${s.level}%; background:${meta.color};"></div>
        </div>
        <div style="opacity:0.75;">${s.level}% · Mix ${s.ratio}%</div>
      </div>
    `;
  }).join('');
}

function renderDeviceControl() {
  document.getElementById('ctrlTitle').innerText = deviceState.name;
  document.getElementById('deviceNameInput').value = deviceState.name;
  document.getElementById('deviceRoomInput').value = deviceState.room;
  document.getElementById('lightPowerToggle').checked = deviceState.lightOn;
  document.getElementById('scentPowerToggle').checked = deviceState.scentOn;
  document.getElementById('brightnessSlider').value = deviceState.brightness;
  document.getElementById('brightnessVal').innerText = deviceState.brightness + '%';
  document.getElementById('tempSlider').value = deviceState.temp;
  document.getElementById('tempVal').innerText = `${deviceState.temp < 3200 ? 'Warm White' : 'Neutral'} (${deviceState.temp}K)`;
  document.getElementById('mistIntensitySlider').value = deviceState.mistIntensity;
  document.getElementById('mistIntensityVal').innerText = deviceState.mistIntensity + '%';

  renderVisualizer();

  document.getElementById('capsuleSlotsContainer').innerHTML = deviceState.slots.map((s, idx) => `
    <div class="slot-box">
      <div class="slot-top">
        <span>Capsule Slot ${s.slot} <small style="color:var(--taupe);">(${s.level}% left)</small></span>
        <select class="slot-select" onchange="changeSlotCapsule(${idx}, this.value)">
          ${SCENT_CATALOG.map(c => `<option value="${c.id}" ${c.id === s.scentId ? 'selected' : ''}>${c.name}</option>`).join('')}
        </select>
      </div>
      <div style="display:flex; align-items:center; gap:10px;">
        <input type="range" min="0" max="100" step="10" value="${s.ratio}" oninput="changeSlotRatio(${idx}, this.value)" />
        <span class="control-val" style="min-width:38px; text-align:right;">${s.ratio}%</span>
      </div>
    </div>
  `).join('');

  document.getElementById('devCardTitle').innerText = deviceState.name;
  document.getElementById('devCardCapsulesPreview').innerHTML = deviceState.slots.map(s =>
    `<span class="tag-soft">Slot ${s.slot}: ${getScentMeta(s.scentId).name} (${s.level}%)</span>`
  ).join('');
}

function changeSlotCapsule(idx, id) { deviceState.slots[idx].scentId = id; saveState(); renderAll(); showToast(`Slot ${idx + 1}: ${getScentMeta(id).name}`); }
function changeSlotRatio(idx, val) { deviceState.slots[idx].ratio = parseInt(val, 10); saveState(); renderDeviceControl(); renderHome(); }

function selectLightColor(el) {
  document.querySelectorAll('#lightSwatches .swatch').forEach(s => s.classList.remove('selected'));
  el.classList.add('selected');
  deviceState.color = el.getAttribute('data-color');
  saveState(); renderAll(); showToast('Ambient tone updated');
}

function updateDeviceState() {
  deviceState.lightOn = document.getElementById('lightPowerToggle').checked;
  deviceState.scentOn = document.getElementById('scentPowerToggle').checked;
  deviceState.brightness = parseInt(document.getElementById('brightnessSlider').value, 10);
  deviceState.temp = parseInt(document.getElementById('tempSlider').value, 10);
  deviceState.mistIntensity = parseInt(document.getElementById('mistIntensitySlider').value, 10);
  saveState(); renderDeviceControl(); renderHome();
}

function saveDeviceSettings() {
  deviceState.name = document.getElementById('deviceNameInput').value.trim() || 'AURÉL One';
  deviceState.room = document.getElementById('deviceRoomInput').value.trim() || 'Living Room';
  saveState(); renderAll(); showToast('Device settings saved');
}

async function connectBluetoothDevice() {
  const btn = document.getElementById('bleConnectBtn');
  if (!navigator.bluetooth) { showToast('Web Bluetooth works in Chrome / Edge'); return; }
  try {
    showToast('Scanning for AURÉL One...');
    const device = await navigator.bluetooth.requestDevice({ filters: [{ namePrefix: 'AUREL' }], optionalServices: ['0000ffe0-0000-1000-8000-00805f9b34fb'] });
    deviceState.bleConnected = true; btn.innerText = '● BLE Linked';
    showToast(`Paired with ${device.name}`);
  } catch (err) { showToast('Bluetooth pairing cancelled'); }
}

let musicConnected = { spotify: false, apple: false };
function toggleMusicService(service) {
  musicConnected[service] = !musicConnected[service];
  const isSpot = service === 'spotify';
  const badge = document.getElementById(isSpot ? 'spotifyBadge' : 'appleBadge');
  badge.innerText = musicConnected[service] ? 'Connected' : 'Connect';
  badge.className = musicConnected[service] ? 'badge badge-connected' : 'badge badge-muted';
  document.getElementById(isSpot ? 'spotifyStatusText' : 'appleStatusText').innerText = musicConnected[service] ? 'Synced with playlists' : 'Tap to connect';
  showToast(`${isSpot ? 'Spotify' : 'Apple Music'} ${musicConnected[service] ? 'connected' : 'disconnected'}`);
}

function renderAll() { renderHome(); renderAtmospheresList(); renderDeviceControl(); }
initGreeting();
renderCreateBlendSliders({ slot1: 50, slot2: 50, slot3: 0 });
renderAll();
