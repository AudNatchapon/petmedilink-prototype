const state = {
  data: null,
  role: 'owner', // 'owner' | 'sitter' | 'vet'
  activeTab: 'home', // 'home' | 'profile' | 'vaccine' | 'scan' | 'share'
  selectedPetId: 'pet_01',
  activeMemberId: 'usr_01',
  vaccineTab: 'first', // 'first' | 'annual'
  showAddReminder: false,
  healthExpanded: true,
  clinicExpanded: false,
  scanMode: 'med', // 'med' | 'appointment'
  selectedSampleId: 'sample_01',
  selectedApptSampleId: 'appt_01',
  ocrResult: null,
  ocrLoading: false,
  shareTarget: 'vet', // 'vet' | 'sitter' | 'household'
  shareExpiry: '24 ชั่วโมง',
  sharePermissions: {
    allergies: true,
    meds: true,
    vaccines: true,
    soap: true
  },
  showMcpJson: false
};

const ICONS = {
  check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  plus: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  alert: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  calendar: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  clinic: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6v4"/><path d="M14 14h-4"/><path d="M14 18h-4"/><path d="M14 8h-4"/><path d="M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2"/><path d="M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18"/></svg>`,
  camera: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
  chevronDown: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
  shield: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`
};

async function init() {
  try {
    const res = await fetch('./data/dataset.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    state.data = await res.json();
    bindGlobalEvents();
    populateMemberSelect();
    render();
  } catch (err) {
    document.getElementById('screen-body').innerHTML = `
      <div class="card">
        <div class="section-title">ไม่สามารถโหลดชุดข้อมูลได้</div>
        <p class="item-meta" style="margin-top:6px;">กรุณาเปิดผ่านเว็บเซิร์ฟเวอร์ (เช่น Vercel หรือ Live Server) เพื่อให้โหลดไฟล์ <code>data/dataset.json</code> ได้ถูกต้อง</p>
      </div>
    `;
  }
}

function bindGlobalEvents() {
  document.querySelectorAll('#role-pills .role-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      state.role = btn.dataset.role;
      document.querySelectorAll('#role-pills .role-pill').forEach(b => b.classList.toggle('active', b === btn));
      render();
    });
  });

  document.querySelectorAll('#bottom-nav .nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab;
      render();
    });
  });

  document.getElementById('active-member-select').addEventListener('change', (e) => {
    state.activeMemberId = e.target.value;
    const member = getActiveMember();
    showToast(`สลับผู้ใช้งานเป็น: ${member.name}`);
    render();
  });
}

function populateMemberSelect() {
  const select = document.getElementById('active-member-select');
  select.innerHTML = state.data.householdMembers
    .map(m => `<option value="${m.id}" ${m.id === state.activeMemberId ? 'selected' : ''}>${m.name}</option>`)
    .join('');
}

function getSelectedPet() {
  return state.data.pets.find(p => p.id === state.selectedPetId) || state.data.pets[0];
}

function getActiveMember() {
  return state.data.householdMembers.find(m => m.id === state.activeMemberId) || state.data.householdMembers[0];
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function render() {
  const body = document.getElementById('screen-body');
  const nav = document.getElementById('bottom-nav');
  const memberWrap = document.getElementById('household-switch-wrap');

  if (state.role === 'owner') {
    nav.style.display = 'grid';
    memberWrap.style.display = 'flex';
    document.querySelectorAll('#bottom-nav .nav-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === state.activeTab);
    });
    if (state.activeTab === 'home') body.innerHTML = renderHome();
    else if (state.activeTab === 'profile') body.innerHTML = renderProfile();
    else if (state.activeTab === 'vaccine') body.innerHTML = renderVaccine();
    else if (state.activeTab === 'scan') body.innerHTML = renderScan();
    else if (state.activeTab === 'share') body.innerHTML = renderShare();
  } else if (state.role === 'sitter') {
    nav.style.display = 'none';
    memberWrap.style.display = 'none';
    body.innerHTML = renderSitterView();
  } else if (state.role === 'vet') {
    nav.style.display = 'none';
    memberWrap.style.display = 'none';
    body.innerHTML = renderVetView();
  }

  attachScreenHandlers();
}

/* ==================== 1. HOME SCREEN ==================== */
function renderHome() {
  const pet = getSelectedPet();
  const tasks = state.data.dailyCareTasks.filter(t => t.petId === pet.id);
  const reminders = state.data.reminders;

  return `
    <div class="card">
      <div class="greeting-row">
        <div>
          <div class="greeting-title">สวัสดี, ${getActiveMember().name}</div>
          <div class="greeting-sub">ข้อมูลชุดเดียวกัน · อัปเดตตรงกันทั้งบ้าน</div>
        </div>
        <span class="badge badge-success">ซิงก์แล้ว</span>
      </div>
      <div class="member-strip">
        ${state.data.householdMembers.map(m => `
          <div class="member-chip">
            <span class="member-avatar">${m.initials}</span>
            <span>${m.name}</span>
            ${m.active ? '<span class="online-dot" title="ออนไลน์"></span>' : ''}
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="section-header">
        <span class="section-title">สัตว์เลี้ยงของคุณ</span>
        <button class="section-action" data-go-tab="profile">ดูโปรไฟล์</button>
      </div>
      <div class="pet-row">
        <button class="pet-avatar-btn" id="btn-add-pet-demo">
          <div class="pet-add-circle">${ICONS.plus}</div>
          <span class="pet-avatar-name">เพิ่มสัตว์</span>
        </button>
        ${state.data.pets.map(p => `
          <button class="pet-avatar-btn ${p.id === pet.id ? 'active' : ''}" data-select-pet="${p.id}">
            <div class="pet-circle">
              <img src="${p.photoUrl}" alt="${p.name}" />
            </div>
            <span class="pet-avatar-name">${p.name}</span>
          </button>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="section-header">
        <span class="section-title">ดูแลน้อง ${pet.name} วันนี้ (คนในบ้าน)</span>
        <span class="badge badge-info">${tasks.filter(t => t.completed).length}/${tasks.length} เสร็จ</span>
      </div>
      <div class="list-stack">
        ${tasks.length === 0 ? `<div class="item-meta">ไม่มีรายการป้อนยาวันนี้</div>` : tasks.map(t => `
          <div class="item-box">
            <div class="item-left">
              <button class="check-btn ${t.completed ? 'checked' : ''}" data-toggle-task="${t.id}">
                ${t.completed ? ICONS.check : ''}
              </button>
              <div>
                <div class="item-title ${t.completed ? 'done-text' : ''}">${t.title}</div>
                <div class="item-meta">
                  เวลา ${t.time} ${t.completed ? `· ติ๊กโดย <strong>${t.completedBy}</strong> (${t.completedAt})` : '· รอดำเนินการ'}
                </div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="section-header">
        <span class="section-title">แจ้งเตือน &amp; การนัดหมาย</span>
        <button class="section-action" id="btn-toggle-add-rem">${state.showAddReminder ? 'ปิด' : '+ เพิ่มนัดหมาย'}</button>
      </div>

      ${state.showAddReminder ? `
        <div class="item-box" style="flex-direction:column; margin-bottom:10px; background:#FFFFFF;">
          <div class="form-group" style="width:100%;">
            <label class="form-label">หัวข้อนัดหมาย / แจ้งเตือน</label>
            <input type="text" id="new-rem-title" class="input-field" placeholder="เช่น ตรวจเลือดติดตามอาการ" />
          </div>
          <div class="form-group" style="width:100%;">
            <label class="form-label">วันที่และเวลา</label>
            <input type="text" id="new-rem-date" class="input-field" value="10 ธ.ค. 2569 · 10:00 น." />
          </div>
          <div class="form-group" style="width:100%;">
            <label class="form-label">คลินิก / โรงพยาบาลสัตว์</label>
            <input type="text" id="new-rem-clinic" class="input-field" value="คลินิกสัตว์แฮปปี้เพ็ท" />
          </div>
          <button class="btn-primary" id="btn-save-rem">บันทึกและตั้งแจ้งเตือน LINE OA</button>
        </div>
      ` : ''}

      <div class="list-stack">
        ${reminders.map(r => {
          const rPet = state.data.pets.find(p => p.id === r.petId);
          return `
            <div class="item-box">
              <div>
                <div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
                  <span class="badge badge-${r.statusTone}">${r.status}</span>
                  <span class="badge badge-neutral">${rPet ? rPet.name : ''}</span>
                </div>
                <div class="item-title">${r.title}</div>
                <div class="item-meta">${ICONS.calendar} ${r.date} · ${r.clinicName}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <div class="card">
      <div class="section-header">
        <span class="section-title">คลินิกที่เชื่อมต่อ</span>
        <span class="badge badge-success">MCP Ready</span>
      </div>
      <div class="list-stack">
        ${state.data.clinics.map(c => `
          <div class="item-box">
            <div class="item-left">
              <div style="color: var(--accent-blue); margin-top:2px;">${ICONS.clinic}</div>
              <div>
                <div class="item-title">${c.name}</div>
                <div class="item-meta">${c.branch} · โทร ${c.phone}</div>
              </div>
            </div>
            <span class="badge badge-info">QR/MCP</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

/* ==================== 2. PROFILE SCREEN ==================== */
function renderProfile() {
  const pet = getSelectedPet();
  const records = state.data.medicalRecords.filter(r => r.petId === pet.id);
  const clinic = state.data.clinics.find(c => c.id === pet.primaryClinicId);

  return `
    <div class="card">
      <img src="${pet.photoUrl}" alt="${pet.name}" class="profile-hero-img" />
      <div style="display:flex; justify-content:space-between; align-items:flex-start;">
        <div>
          <div style="font-size:20px; font-weight:700;">${pet.name}</div>
          <div class="item-meta">${pet.species} · ${pet.breed} · เพศ${pet.gender}</div>
        </div>
        <button class="badge badge-info" style="border:none; cursor:pointer;" data-go-tab="share">แชร์ QR</button>
      </div>
      <div class="item-meta" style="margin-top:8px;">
        <strong>Microchip ID:</strong> ${pet.microchipId}<br/>
        <strong>ลักษณะพิเศษ:</strong> ${pet.specialMark}
      </div>

      ${pet.allergies.length > 0 ? `
        <div class="allergy-banner" style="margin-top:10px;">
          ${ICONS.alert}
          <span>แพ้ยา: ${pet.allergies.join(', ')}</span>
        </div>
      ` : ''}

      <div class="stat-grid-3">
        <div class="stat-cell">
          <div class="stat-label">อายุ</div>
          <div class="stat-val">${pet.age}</div>
        </div>
        <div class="stat-cell">
          <div class="stat-label">น้ำหนัก</div>
          <div class="stat-val">${pet.weight}</div>
        </div>
        <div class="stat-cell">
          <div class="stat-label">การเลี้ยงดู</div>
          <div class="stat-val" style="font-size:11px;">${pet.careType}</div>
        </div>
      </div>
    </div>

    <div class="card">
      <button class="section-header" id="btn-toggle-health" style="width:100%; background:none; border:none; cursor:pointer; margin-bottom:${state.healthExpanded ? '10px' : '0'};">
        <span class="section-title">ประวัติการรักษาและยา (SOAP Timeline)</span>
        <span>${ICONS.chevronDown}</span>
      </button>
      ${state.healthExpanded ? `
        <div class="list-stack">
          ${records.length === 0 ? `<div class="item-meta">ยังไม่มีประวัติการรักษา</div>` : records.map(rec => `
            <div class="item-box" style="flex-direction:column;">
              <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
                <span class="badge badge-info">${rec.date}</span>
                <span class="badge badge-neutral">${rec.source}</span>
              </div>
              <div class="item-title" style="margin-top:4px;">${rec.clinic} (${rec.vet})</div>
              <div class="soap-grid">
                <span class="soap-key">S</span><span>${rec.soap.S}</span>
                <span class="soap-key">O</span><span>${rec.soap.O}</span>
                <span class="soap-key">A</span><span>${rec.soap.A}</span>
                <span class="soap-key">P</span><span>${rec.soap.P}</span>
              </div>
              <div style="width:100%; margin-top:8px; padding-top:8px; border-top:1px solid var(--border-subtle);">
                <div class="form-label">รายการยาที่ได้รับ:</div>
                ${rec.medications.map(m => `
                  <div style="font-size:12px; margin-top:3px;"><strong>${m.name} (${m.dose})</strong> — ${m.instruction}</div>
                `).join('')}
              </div>
              ${rec.labelPreview ? `
                <div class="med-label-card" style="width:100%;">
                  <div style="font-weight:700; color:var(--text-secondary); font-size:11px;">ภาพจำลองซองยาต้นฉบับ (แนบตรวจสอบ)</div>
                  <div style="margin-top:4px;"><strong>${rec.labelPreview.header}</strong></div>
                  <div>${rec.labelPreview.drugLine}</div>
                  <div style="color:var(--text-secondary);">${rec.labelPreview.usageLine}</div>
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>

    <div class="card">
      <button class="section-header" id="btn-toggle-clinic" style="width:100%; background:none; border:none; cursor:pointer; margin-bottom:${state.clinicExpanded ? '10px' : '0'};">
        <span class="section-title">ข้อมูลคลินิกประจำ</span>
        <span>${ICONS.chevronDown}</span>
      </button>
      ${state.clinicExpanded && clinic ? `
        <div class="item-meta">
          <strong>${clinic.name}</strong> (${clinic.branch})<br/>
          เบอร์ติดต่อ: ${clinic.phone}
        </div>
      ` : ''}
    </div>
  `;
}

/* ==================== 3. VACCINE SCREEN ==================== */
function renderVaccine() {
  const pet = getSelectedPet();
  const vacData = state.data.vaccines[pet.id] || { alert: '', items: [] };

  return `
    <div class="card">
      <div class="section-header" style="margin-bottom:6px;">
        <span class="section-title">สมุดวัคซีน: ${pet.name}</span>
        <span class="badge badge-info">${pet.species}</span>
      </div>
      ${vacData.alert ? `
        <div class="alert-box">
          <span style="flex-shrink:0;">${ICONS.alert}</span>
          <span>${vacData.alert}</span>
        </div>
      ` : ''}
      <div class="seg-tabs">
        <button class="seg-tab ${state.vaccineTab === 'first' ? 'active' : ''}" data-vac-tab="first">ปีแรก (1st Year)</button>
        <button class="seg-tab ${state.vaccineTab === 'annual' ? 'active' : ''}" data-vac-tab="annual">รายปี (Annually)</button>
      </div>
    </div>

    ${vacData.items.map(v => {
      const list = state.vaccineTab === 'first' ? v.doses : v.annual;
      return `
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div class="section-title">${v.name}</div>
            ${v.required ? '<span class="badge badge-info">จำเป็น</span>' : ''}
          </div>
          <div class="item-meta" style="margin-bottom:8px;">${v.subtitle}</div>
          ${list.length === 0 ? `<div class="item-meta">ยังไม่มีรายการในหมวดนี้</div>` : list.map((d, idx) => `
            <div class="dose-row">
              <div>
                <div class="item-title">${d.label}</div>
                <div class="item-meta">
                  ${d.vaccinationDate ? `ฉีดแล้ว: ${d.vaccinationDate}` : d.appointmentDate ? `วันนัด: ${d.appointmentDate}` : 'ยังไม่กำหนดวันนัด'}
                  ${d.clinic ? ` · ${d.clinic}` : ''}
                </div>
              </div>
              ${d.status === 'done'
                ? `<span class="badge badge-success">${ICONS.check} ฉีดแล้ว</span>`
                : `<button class="badge badge-warning" style="border:none; cursor:pointer;" data-mark-vac="${v.id}:${idx}">บันทึกฉีดแล้ว</button>`
              }
            </div>
          `).join('')}
        </div>
      `;
    }).join('')}
  `;
}

/* ==================== 4. AI SCAN MEDICATION & APPOINTMENT SCREEN ==================== */
function renderScan() {
  const pet = getSelectedPet();
  const isMed = state.scanMode === 'med';
  const samples = isMed ? state.data.ocrSamples : state.data.appointmentSamples;
  const activeSampleId = isMed ? state.selectedSampleId : state.selectedApptSampleId;

  return `
    <div class="card">
      <div class="section-title">AI สแกนซองยา &amp; ใบนัดหมาย</div>
      <div class="item-meta" style="margin-top:2px;">ถ่ายรูปซองยาหรือใบนัดหมายของ <strong>${pet.name}</strong> เพื่อแปลงข้อมูลและตั้งแจ้งเตือนอัตโนมัติ</div>

      <div class="seg-tabs">
        <button class="seg-tab ${isMed ? 'active' : ''}" data-scan-mode="med">สแกนซองยา</button>
        <button class="seg-tab ${!isMed ? 'active' : ''}" data-scan-mode="appointment">สแกนใบนัดหมาย</button>
      </div>

      <div class="form-group">
        <label class="form-label">${isMed ? 'เลือกตัวอย่างซองยาเพื่อทดสอบ OCR' : 'เลือกตัวอย่างใบนัดหมายเพื่อทดสอบ OCR'}</label>
        <select id="ocr-sample-select" class="input-field">
          ${samples.map(s => `<option value="${s.id}" ${s.id === activeSampleId ? 'selected' : ''}>${s.title}</option>`).join('')}
        </select>
      </div>

      <button class="btn-primary" id="btn-run-ocr">
        ${ICONS.camera}
        <span>${state.ocrLoading ? 'กำลังประมวลผล AI OCR...' : (isMed ? 'สแกนซองยาด้วย AI' : 'สแกนใบนัดหมายด้วย AI')}</span>
      </button>
    </div>

    ${state.ocrResult && isMed ? `
      <div class="card">
        <div class="section-header">
          <span class="section-title">ผลลัพธ์จากซองยา (ตรวจสอบก่อนบันทึก)</span>
          <span class="badge badge-success">ความมั่นใจ ${state.ocrResult.confidence}%</span>
        </div>
        <div class="med-label-card" style="margin-bottom:10px;">
          <div class="form-label">ข้อความดิบที่อ่านได้จากซองยา:</div>
          <div style="margin-top:2px; color:var(--text-secondary);">${state.ocrResult.rawText}</div>
        </div>
        <div class="form-group">
          <label class="form-label">ชื่อยา (Fuzzy Match จากฐานข้อมูลยา)</label>
          <input type="text" id="ocr-drug-name" class="input-field" value="${state.ocrResult.drugName}" />
        </div>
        <div class="form-group">
          <label class="form-label">ขนาดยา</label>
          <input type="text" id="ocr-dose" class="input-field" value="${state.ocrResult.dose}" />
        </div>
        <div class="form-group">
          <label class="form-label">วิธีใช้</label>
          <input type="text" id="ocr-instruction" class="input-field" value="${state.ocrResult.instruction}" />
        </div>
        <div class="form-group">
          <label class="form-label">คลินิกที่จ่ายยา</label>
          <input type="text" id="ocr-clinic" class="input-field" value="${state.ocrResult.clinic}" />
        </div>
        <button class="btn-primary" id="btn-save-ocr">บันทึกลงไทม์ไลน์ &amp; สร้างเตือนป้อนยา</button>
      </div>
    ` : ''}

    ${state.ocrResult && !isMed ? `
      <div class="card">
        <div class="section-header">
          <span class="section-title">ผลลัพธ์จากใบนัดหมาย (ตรวจสอบก่อนบันทึก)</span>
          <span class="badge badge-success">ความมั่นใจ ${state.ocrResult.confidence}%</span>
        </div>
        <div class="med-label-card" style="margin-bottom:10px;">
          <div class="form-label">ข้อความดิบที่อ่านได้จากใบนัด:</div>
          <div style="margin-top:2px; color:var(--text-secondary);">${state.ocrResult.rawText}</div>
        </div>
        <div class="form-group">
          <label class="form-label">หัวข้อนัดหมาย</label>
          <input type="text" id="appt-title" class="input-field" value="${state.ocrResult.appointmentTitle}" />
        </div>
        <div class="form-group">
          <label class="form-label">วันที่และเวลานัด</label>
          <input type="text" id="appt-date" class="input-field" value="${state.ocrResult.date}" />
        </div>
        <div class="form-group">
          <label class="form-label">คลินิก / โรงพยาบาลสัตว์</label>
          <input type="text" id="appt-clinic" class="input-field" value="${state.ocrResult.clinic}" />
        </div>
        <div class="form-group">
          <label class="form-label">หมายเหตุการเตรียมตัว</label>
          <input type="text" id="appt-note" class="input-field" value="${state.ocrResult.note}" />
        </div>
        <button class="btn-primary" id="btn-save-appt-ocr">บันทึกนัดหมาย &amp; ตั้งแจ้งเตือน LINE OA</button>
      </div>
    ` : ''}
  `;
}

/* ==================== 5. SHARE & QR SCREEN ==================== */
function renderShare() {
  const pet = getSelectedPet();

  return `
    <div class="card">
      <div class="section-title">แชร์ข้อมูลน้อง ${pet.name}</div>
      <div class="item-meta" style="margin-top:2px;">เลือกผู้รับและขอบเขตข้อมูลที่อนุญาตให้เข้าถึง</div>

      <div class="seg-tabs" style="grid-template-columns: repeat(3, 1fr); margin-top:12px;">
        <button class="seg-tab ${state.shareTarget === 'vet' ? 'active' : ''}" data-share-target="vet">สัตวแพทย์</button>
        <button class="seg-tab ${state.shareTarget === 'sitter' ? 'active' : ''}" data-share-target="sitter">ผู้ฝากเลี้ยง</button>
        <button class="seg-tab ${state.shareTarget === 'household' ? 'active' : ''}" data-share-target="household">คนในบ้าน</button>
      </div>

      ${state.shareTarget === 'sitter' ? `
        <div class="form-group">
          <label class="form-label">ระยะเวลาการเข้าถึงชั่วคราว (ผู้รับฝากเลี้ยง)</label>
          <select id="share-expiry-select" class="input-field">
            <option value="24 ชั่วโมง" ${state.shareExpiry === '24 ชั่วโมง' ? 'selected' : ''}>24 ชั่วโมง</option>
            <option value="3 วัน (ช่วงฝากเลี้ยง)" ${state.shareExpiry === '3 วัน (ช่วงฝากเลี้ยง)' ? 'selected' : ''}>3 วัน (ช่วงฝากเลี้ยง)</option>
            <option value="7 วัน" ${state.shareExpiry === '7 วัน' ? 'selected' : ''}>7 วัน</option>
          </select>
        </div>
      ` : ''}

      <div class="list-stack" style="margin-top:8px;">
        <label class="item-box" style="cursor:pointer;">
          <span class="item-title">ประวัติแพ้ยาและโรคประจำตัว</span>
          <input type="checkbox" data-perm="allergies" ${state.sharePermissions.allergies ? 'checked' : ''} />
        </label>
        <label class="item-box" style="cursor:pointer;">
          <span class="item-title">รายการยาปัจจุบันและตารางป้อนยา</span>
          <input type="checkbox" data-perm="meds" ${state.sharePermissions.meds ? 'checked' : ''} />
        </label>
        <label class="item-box" style="cursor:pointer;">
          <span class="item-title">สมุดวัคซีนดิจิทัล</span>
          <input type="checkbox" data-perm="vaccines" ${state.sharePermissions.vaccines ? 'checked' : ''} />
        </label>
        ${state.shareTarget === 'vet' ? `
          <label class="item-box" style="cursor:pointer;">
            <span class="item-title">ประวัติการรักษาข้ามคลินิก (SOAP)</span>
            <input type="checkbox" data-perm="soap" ${state.sharePermissions.soap ? 'checked' : ''} />
          </label>
        ` : ''}
      </div>

      <div class="qr-container">
        ${renderSvgQr()}
        <div class="item-meta" style="margin-top:8px; text-align:center;">
          รหัสอ้างอิง: <strong>PML-${pet.id.toUpperCase()}-${state.shareTarget.toUpperCase()}</strong>
          ${state.shareTarget === 'sitter' ? ` · หมดอายุใน ${state.shareExpiry}` : ''}
        </div>
      </div>

      <button class="btn-primary" id="btn-preview-recipient">
        ${state.shareTarget === 'vet' ? 'เปิดดูมุมมองสัตวแพทย์ (Vet View)' : state.shareTarget === 'sitter' ? 'เปิดดูมุมมองผู้รับฝากเลี้ยง (Pet Sitter)' : 'คัดลอกลิงก์เชิญคนในบ้าน'}
      </button>
    </div>
  `;
}

/* ==================== 6. PET SITTER VIEW ==================== */
function renderSitterView() {
  const pet = getSelectedPet();
  const tasks = state.data.dailyCareTasks.filter(t => t.petId === pet.id);
  const clinic = state.data.clinics.find(c => c.id === pet.primaryClinicId);

  return `
    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="badge badge-warning">โหมดผู้รับฝากเลี้ยง (ชั่วคราว)</span>
        <span class="item-meta">หมดอายุใน ${state.shareExpiry}</span>
      </div>
      <div style="display:flex; gap:12px; align-items:center; margin-top:12px;">
        <img src="${pet.photoUrl}" alt="${pet.name}" style="width:56px; height:56px; border-radius:14px; object-fit:cover;" />
        <div>
          <div style="font-size:17px; font-weight:700;">${pet.name}</div>
          <div class="item-meta">${pet.species} · ${pet.breed} · ${pet.weight}</div>
        </div>
      </div>
      ${pet.allergies.length > 0 ? `
        <div class="allergy-banner" style="margin-top:10px;">
          ${ICONS.alert}
          <span>ห้ามให้ยา / แพ้: ${pet.allergies.join(', ')}</span>
        </div>
      ` : ''}
    </div>

    <div class="card">
      <div class="section-title" style="margin-bottom:8px;">ตารางป้อนยาและดูแลที่ต้องทำ</div>
      <div class="list-stack">
        ${tasks.map(t => `
          <div class="item-box">
            <div class="item-left">
              <button class="check-btn ${t.completed ? 'checked' : ''}" data-sitter-task="${t.id}">
                ${t.completed ? ICONS.check : ''}
              </button>
              <div>
                <div class="item-title ${t.completed ? 'done-text' : ''}">${t.title}</div>
                <div class="item-meta">เวลา ${t.time} ${t.completed ? `· บันทึกโดย ${t.completedBy}` : ''}</div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <div class="section-title" style="margin-bottom:6px;">ติดต่อฉุกเฉิน &amp; คลินิกประจำ</div>
      <div class="item-meta">
        <strong>เจ้าของ:</strong> ${state.data.owner.name}<br/>
        <strong>คลินิกประจำ:</strong> ${clinic ? `${clinic.name} (${clinic.phone})` : '-'}
      </div>
    </div>
  `;
}

/* ==================== 7. VET / CLINIC QR & MCP VIEW ==================== */
function renderVetView() {
  const pet = getSelectedPet();
  const records = state.data.medicalRecords.filter(r => r.petId === pet.id);

  return `
    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="badge badge-info">${ICONS.shield} Vet View (สแกน QR สำเร็จ)</span>
        <span class="badge badge-success">MCP Ready</span>
      </div>
      <div style="display:flex; gap:12px; align-items:center; margin-top:12px;">
        <img src="${pet.photoUrl}" alt="${pet.name}" style="width:58px; height:58px; border-radius:14px; object-fit:cover;" />
        <div>
          <div style="font-size:18px; font-weight:700;">${pet.name} (${pet.species})</div>
          <div class="item-meta">${pet.breed} · อายุ ${pet.age} · น้ำหนัก ${pet.weight}</div>
          <div class="item-meta">Microchip: ${pet.microchipId}</div>
        </div>
      </div>

      ${pet.allergies.length > 0 ? `
        <div class="allergy-banner" style="margin-top:10px;">
          ${ICONS.alert}
          <span>คำเตือนแพ้ยา: ${pet.allergies.join(', ')}</span>
        </div>
      ` : ''}
    </div>

    <div class="card">
      <div class="section-header">
        <span class="section-title">ประวัติการรักษาข้ามคลินิก (${records.length} ครั้ง)</span>
      </div>
      <div class="list-stack">
        ${records.map(rec => `
          <div class="item-box" style="flex-direction:column;">
            <div style="display:flex; justify-content:space-between; width:100%;">
              <strong>${rec.clinic}</strong>
              <span class="badge badge-neutral">${rec.date}</span>
            </div>
            <div class="soap-grid">
              <span class="soap-key">S</span><span>${rec.soap.S}</span>
              <span class="soap-key">O</span><span>${rec.soap.O}</span>
              <span class="soap-key">A</span><span>${rec.soap.A}</span>
              <span class="soap-key">P</span><span>${rec.soap.P}</span>
            </div>
            <div style="margin-top:6px; font-size:12px;">
              <strong>ยา:</strong> ${rec.medications.map(m => `${m.name} ${m.dose}`).join(', ')}
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <button class="btn-primary" id="btn-toggle-mcp">
        ${state.showMcpJson ? 'ซ่อนข้อมูลโครงสร้าง MCP / JSON' : 'ดึงข้อมูลเข้า PIMS ผ่าน MCP (ดู JSON)'}
      </button>
      ${state.showMcpJson ? `
        <pre style="margin-top:10px; background:#1D1D1F; color:#F5F5F7; padding:10px; border-radius:10px; font-size:10px; overflow-x:auto;">${JSON.stringify({
          petId: pet.id,
          name: pet.name,
          microchip: pet.microchipId,
          allergies: pet.allergies,
          latestVisit: records[0] ? records[0].soap : null
        }, null, 2)}</pre>
      ` : ''}
    </div>
  `;
}

function renderSvgQr() {
  return `
    <svg width="128" height="128" viewBox="0 0 29 29" shape-rendering="crispEdges" style="background:#FFFFFF; padding:8px; border-radius:12px; border:1px solid var(--border-subtle);">
      <path fill="#1D1D1F" d="M0,0h7v7h-7z M1,1v5h5v-5z M2,2h3v3h-3z M22,0h7v7h-7z M23,1v5h5v-5z M24,2h3v3h-3z M0,22h7v7h-7z M1,23v5h5v-5z M2,24h3v3h-3z
      M9,1h2v2h-2z M13,0h2v3h-2z M17,1h3v2h-3z M9,5h4v2h-4z M15,5h2v4h-2z M19,6h2v3h-2z
      M1,9h3v2h-3z M6,9h3v2h-3z M11,9h2v4h-2z M15,11h4v2h-4z M21,9h3v2h-3z M26,9h2v3h-2z
      M0,13h2v3h-2z M4,13h4v2h-4z M13,14h3v3h-3z M18,14h2v2h-2z M22,13h3v4h-3z M27,14h2v2h-2z
      M1,17h3v2h-3z M6,17h2v3h-2z M10,18h3v2h-3z M15,18h3v3h-3z M20,18h2v2h-2z M25,18h3v2h-3z
      M9,22h3v2h-3z M14,22h2v3h-2z M18,21h3v2h-3z M23,22h3v3h-3z M9,26h4v2h-4z M16,26h3v2h-3z M21,26h2v3h-2z M25,26h4v3h-4z"/>
    </svg>
  `;
}

/* ==================== EVENT HANDLERS ==================== */
function attachScreenHandlers() {
  document.querySelectorAll('[data-select-pet]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedPetId = btn.dataset.selectPet;
      render();
    });
  });

  document.querySelectorAll('[data-go-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.goTab;
      render();
    });
  });

  const addPetBtn = document.getElementById('btn-add-pet-demo');
  if (addPetBtn) {
    addPetBtn.addEventListener('click', () => showToast('ต้นแบบรองรับสัตว์เลี้ยงจำลอง 3 ตัว (ถุงเงิน, กะทิ, โมจิ)'));
  }

  document.querySelectorAll('[data-toggle-task]').forEach(btn => {
    btn.addEventListener('click', () => {
      const task = state.data.dailyCareTasks.find(t => t.id === btn.dataset.toggleTask);
      if (!task) return;
      task.completed = !task.completed;
      if (task.completed) {
        task.completedBy = getActiveMember().name;
        task.completedAt = 'เมื่อสักครู่';
        showToast(`บันทึกแล้วโดย ${task.completedBy}`);
      } else {
        task.completedBy = null;
        task.completedAt = null;
      }
      render();
    });
  });

  document.querySelectorAll('[data-sitter-task]').forEach(btn => {
    btn.addEventListener('click', () => {
      const task = state.data.dailyCareTasks.find(t => t.id === btn.dataset.sitterTask);
      if (!task) return;
      task.completed = !task.completed;
      task.completedBy = task.completed ? 'ผู้รับฝากเลี้ยง' : null;
      task.completedAt = task.completed ? 'เมื่อสักครู่' : null;
      showToast(task.completed ? 'อัปเดตสถานะส่งกลับให้เจ้าของแล้ว' : 'ยกเลิกสถานะ');
      render();
    });
  });

  const toggleRemBtn = document.getElementById('btn-toggle-add-rem');
  if (toggleRemBtn) {
    toggleRemBtn.addEventListener('click', () => {
      state.showAddReminder = !state.showAddReminder;
      render();
    });
  }

  const saveRemBtn = document.getElementById('btn-save-rem');
  if (saveRemBtn) {
    saveRemBtn.addEventListener('click', () => {
      const title = document.getElementById('new-rem-title').value.trim();
      const date = document.getElementById('new-rem-date').value.trim();
      const clinicName = document.getElementById('new-rem-clinic').value.trim();
      if (!title) return showToast('กรุณากรอกหัวข้อนัดหมาย');
      state.data.reminders.unshift({
        id: 'rem_' + Date.now(),
        petId: state.selectedPetId,
        type: 'appointment',
        title,
        status: 'นัดแล้ว',
        statusTone: 'info',
        date: date || 'เร็วๆ นี้',
        clinicName: clinicName || 'คลินิกสัตว์'
      });
      state.showAddReminder = false;
      showToast('เพิ่มนัดหมายและตั้งเตือน LINE OA แล้ว');
      render();
    });
  }

  const toggleHealthBtn = document.getElementById('btn-toggle-health');
  if (toggleHealthBtn) {
    toggleHealthBtn.addEventListener('click', () => {
      state.healthExpanded = !state.healthExpanded;
      render();
    });
  }

  const toggleClinicBtn = document.getElementById('btn-toggle-clinic');
  if (toggleClinicBtn) {
    toggleClinicBtn.addEventListener('click', () => {
      state.clinicExpanded = !state.clinicExpanded;
      render();
    });
  }

  document.querySelectorAll('[data-vac-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.vaccineTab = btn.dataset.vacTab;
      render();
    });
  });

  document.querySelectorAll('[data-mark-vac]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [vacId, idxStr] = btn.dataset.markVac.split(':');
      const vac = (state.data.vaccines[state.selectedPetId]?.items || []).find(v => v.id === vacId);
      if (!vac) return;
      const list = state.vaccineTab === 'first' ? vac.doses : vac.annual;
      const dose = list[Number(idxStr)];
      if (dose) {
        dose.status = 'done';
        dose.vaccinationDate = '1 ธ.ค. 2569';
        showToast('บันทึกการฉีดวัคซีนเรียบร้อยแล้ว');
        render();
      }
    });
  });

  document.querySelectorAll('[data-scan-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.scanMode = btn.dataset.scanMode;
      state.ocrResult = null;
      render();
    });
  });

  const sampleSelect = document.getElementById('ocr-sample-select');
  if (sampleSelect) {
    sampleSelect.addEventListener('change', (e) => {
      if (state.scanMode === 'med') state.selectedSampleId = e.target.value;
      else state.selectedApptSampleId = e.target.value;
      state.ocrResult = null;
      render();
    });
  }

  const runOcrBtn = document.getElementById('btn-run-ocr');
  if (runOcrBtn) {
    runOcrBtn.addEventListener('click', () => {
      state.ocrLoading = true;
      render();
      setTimeout(() => {
        state.ocrLoading = false;
        if (state.scanMode === 'med') {
          state.ocrResult = state.data.ocrSamples.find(s => s.id === state.selectedSampleId);
          showToast('สกัดข้อมูลจากซองยาสำเร็จ');
        } else {
          state.ocrResult = state.data.appointmentSamples.find(s => s.id === state.selectedApptSampleId);
          showToast('สกัดข้อมูลจากใบนัดหมายสำเร็จ');
        }
        render();
      }, 600);
    });
  }

  const saveApptOcrBtn = document.getElementById('btn-save-appt-ocr');
  if (saveApptOcrBtn) {
    saveApptOcrBtn.addEventListener('click', () => {
      const title = document.getElementById('appt-title').value.trim();
      const date = document.getElementById('appt-date').value.trim();
      const clinicName = document.getElementById('appt-clinic').value.trim();
      const note = document.getElementById('appt-note').value.trim();
      if (!title) return showToast('กรุณากรอกหัวข้อนัดหมาย');

      state.data.reminders.unshift({
        id: 'rem_' + Date.now(),
        petId: state.selectedPetId,
        type: 'appointment',
        title: note ? `${title} (${note})` : title,
        status: 'นัดแล้ว',
        statusTone: 'info',
        date,
        clinicName
      });

      state.ocrResult = null;
      state.activeTab = 'home';
      showToast('บันทึกนัดหมายและตั้งแจ้งเตือน LINE OA แล้ว');
      render();
    });
  }

  const saveOcrBtn = document.getElementById('btn-save-ocr');
  if (saveOcrBtn) {
    saveOcrBtn.addEventListener('click', () => {
      const drugName = document.getElementById('ocr-drug-name').value.trim();
      const dose = document.getElementById('ocr-dose').value.trim();
      const instruction = document.getElementById('ocr-instruction').value.trim();
      const clinic = document.getElementById('ocr-clinic').value.trim();
      const pet = getSelectedPet();

      state.data.medicalRecords.unshift({
        id: 'rec_' + Date.now(),
        petId: pet.id,
        date: '1 ธ.ค. 2569',
        clinic,
        vet: 'ระบุจากซองยา',
        source: 'AI OCR จากซองยา',
        ocrConfidence: state.ocrResult.confidence,
        soap: {
          S: state.ocrResult.symptom,
          O: `น้ำหนัก ${pet.weight}`,
          A: 'บันทึกจากการสแกนซองยา',
          P: `จ่ายยา ${drugName} ${dose}`
        },
        medications: [{ name: drugName, dose, instruction }],
        labelPreview: {
          header: clinic,
          petName: `น้อง${pet.name}`,
          drugLine: `${drugName} (${dose})`,
          usageLine: instruction
        }
      });

      state.data.dailyCareTasks.unshift({
        id: 'task_' + Date.now(),
        petId: pet.id,
        title: `ป้อนยา ${drugName} ${dose}`,
        time: 'หลังอาหาร',
        completed: false,
        completedBy: null,
        completedAt: null
      });

      state.ocrResult = null;
      state.activeTab = 'profile';
      showToast('บันทึกลงไทม์ไลน์และตารางป้อนยาแล้ว');
      render();
    });
  }

  document.querySelectorAll('[data-share-target]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.shareTarget = btn.dataset.shareTarget;
      render();
    });
  });

  const expirySelect = document.getElementById('share-expiry-select');
  if (expirySelect) {
    expirySelect.addEventListener('change', (e) => {
      state.shareExpiry = e.target.value;
      render();
    });
  }

  document.querySelectorAll('[data-perm]').forEach(chk => {
    chk.addEventListener('change', (e) => {
      state.sharePermissions[e.target.dataset.perm] = e.target.checked;
    });
  });

  const previewBtn = document.getElementById('btn-preview-recipient');
  if (previewBtn) {
    previewBtn.addEventListener('click', () => {
      if (state.shareTarget === 'household') {
        showToast('คัดลอกลิงก์เชิญสมาชิกในบ้านเรียบร้อย');
      } else {
        state.role = state.shareTarget;
        document.querySelectorAll('#role-pills .role-pill').forEach(b => b.classList.toggle('active', b.dataset.role === state.role));
        render();
      }
    });
  }

  const toggleMcpBtn = document.getElementById('btn-toggle-mcp');
  if (toggleMcpBtn) {
    toggleMcpBtn.addEventListener('click', () => {
      state.showMcpJson = !state.showMcpJson;
      render();
    });
  }
}

init();
