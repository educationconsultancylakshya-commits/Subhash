// ============ AUTH ============
function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    event.target.classList.add('active');
    document.getElementById(tab + 'Form').classList.add('active');
}

function handleLogin(e) {
    e.preventDefault();
    document.getElementById('loginScreen').classList.remove('active');
    document.getElementById('mainApp').classList.add('active');
    initApp();
}

function logout() {
    document.getElementById('mainApp').classList.remove('active');
    document.getElementById('loginScreen').classList.add('active');
}

// ============ NAVIGATION ============
function navigate(view) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('view-' + view).classList.add('active');
    document.querySelector(`[data-view="${view}"]`).classList.add('active');
    const breadcrumbs = {
        dashboard:"Home / Dashboard", projects:"Home / Projects",
        attributes:"Home / Attribute Studio", upload:"Home / Spec Upload Center",
        processing:"Home / AI Processing", validation:"Home / Validation Desk",
        results:"Home / Results Hub", analytics:"Home / Analytics", settings:"Home / Settings"
    };
    document.getElementById('breadcrumb').textContent = breadcrumbs[view] || view;
    // Lazy render analytics
    if (view === 'analytics') renderAnalyticsCharts();
    if (view === 'validation') renderValidationInit();
    if (view === 'results') renderResults();
    if (view === 'upload') renderUploadTable();
    if (view === 'processing') renderProcessingQueue();
    window.scrollTo(0, 0);
}

// ============ MODAL ============
function openModal(id) { document.getElementById(id).classList.add('active'); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }

// ============ TOAST ============
function toast(msg, type='success') {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = 'toast show ' + type;
    setTimeout(() => t.classList.remove('show'), 2500);
}

// ============ DASHBOARD ============
function renderDashboard() {
    const projects = Store.getProjects();
    const tbody = document.getElementById('recent-projects');
    tbody.innerHTML = projects.slice(0, 5).map(p => `
        <tr>
            <td><strong>${p.name}</strong></td>
            <td>${p.category}</td>
            <td>${p.files}</td>
            <td>${p.accuracy}%</td>
            <td><span class="pill ${statusPill(p.status)}">${p.status}</span></td>
        </tr>
    `).join('');

    // Dashboard chart
    const ctx = document.getElementById('dashChart');
    if (ctx && !ctx.chart) {
        ctx.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
                datasets: [
                    { label:'Files Processed', data:[8,12,15,10,18,7,3], borderColor:'#4f46e5', backgroundColor:'rgba(79,70,229,0.1)', tension:0.4, fill:true },
                    { label:'Attributes Extracted', data:[95,140,180,120,220,80,40], borderColor:'#10b981', backgroundColor:'rgba(16,185,129,0.1)', tension:0.4, fill:true, yAxisID:'y1' }
                ]
            },
            options: {
                responsive: true,
                plugins: { legend: { position: 'bottom' } },
                scales: {
                    y: { position:'left', title:{display:true,text:'Files'} },
                    y1: { position:'right', title:{display:true,text:'Attributes'}, grid:{drawOnChartArea:false} }
                }
            }
        });
    }
}

function statusPill(s) {
    if (s === 'Completed' || s === 'Approved') return 'green';
    if (s === 'In Progress') return 'blue';
    if (s === 'In Review' || s === 'Pending') return 'amber';
    return 'gray';
}

// ============ PROJECTS ============
function renderProjects() {
    const projects = Store.getProjects();
    const grid = document.getElementById('projectsGrid');
    grid.innerHTML = projects.map(p => `
        <div class="project-card" onclick="openProject(${p.id})">
            <h3>${p.name}</h3>
            <div class="cat">${p.category} · Owner: ${p.owner}</div>
            <div class="project-stats">
                <span>Files: <strong>${p.files}</strong></span>
                <span>Accuracy: <strong>${p.accuracy}%</strong></span>
            </div>
            <div class="progress"><div class="progress-fill" style="width:${p.accuracy}%"></div></div>
            <div style="margin-top:12px; display:flex; justify-content:space-between; align-items:center;">
                <span class="pill ${statusPill(p.status)}">${p.status}</span>
                <span style="font-size:11px; color:var(--text-muted);">Updated ${p.updated}</span>
            </div>
        </div>
    `).join('');
}

function filterProjects(q) {
    q = q.toLowerCase();
    document.querySelectorAll('.project-card').forEach(c => {
        c.style.display = c.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
}

function openProject(id) {
    navigate('attributes');
    toast('Opened project — attributes loaded');
}

function addProject(e) {
    e.preventDefault();
    const projects = Store.getProjects();
    projects.unshift({
        id: Date.now(),
        name: document.getElementById('p-name').value,
        category: document.getElementById('p-cat').value,
        owner: document.getElementById('p-owner').value,
        files: 0, accuracy: 0, status:'In Progress',
        updated: new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
    });
    Store.setProjects(projects);
    renderProjects();
    populateUploadProjects();
    closeModal('projectModal');
    toast('Project created');
}

// ============ ATTRIBUTES ============
function renderAttributes(filter='', typeF='') {
    const attrs = Store.getAttrs();
    const tbody = document.getElementById('attrTable');
    const filtered = attrs.filter(a =>
        (!filter || a.name.toLowerCase().includes(filter.toLowerCase())) &&
        (!typeF || a.type === typeF)
    );
    tbody.innerHTML = filtered.map(a => `
        <tr>
            <td><input type="checkbox"></td>
            <td><strong>${a.name}</strong></td>
            <td><span class="type-badge ${a.type.toLowerCase().replace(' ','')}">${a.type}</span></td>
            <td style="color:var(--text-muted); max-width:220px;">${a.desc||'—'}</td>
            <td style="font-size:12px; color:var(--text-muted);">${a.values || '<em>Free text</em>'}</td>
            <td>${a.unit || '—'}</td>
            <td>${a.required ? '<i class="fa-solid fa-check" style="color:var(--success);"></i>' : '—'}</td>
            <td>
                <button class="btn-mini" onclick="editAttr(${a.id})"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-mini danger" onclick="deleteAttr(${a.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function filterAttrs(q) {
    const filter = document.querySelector('#tab-library .search-inline').value;
    const type = document.getElementById('attrTypeFilter').value;
    renderAttributes(filter, type);
}

function switchAttrTab(e, tab) {
    document.querySelectorAll('#view-attributes .tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('#view-attributes .tab-panel').forEach(p => p.classList.remove('active'));
    e.target.classList.add('active');
    document.getElementById('tab-' + tab).classList.add('active');
}

function addAttribute(e) {
    e.preventDefault();
    const attrs = Store.getAttrs();
    attrs.push({
        id: Date.now(),
        name: document.getElementById('a-name').value,
        type: document.getElementById('a-type').value,
        desc: document.getElementById('a-desc').value,
        values: document.getElementById('a-values').value,
        unit: document.getElementById('a-unit').value,
        required: document.getElementById('a-req').checked
    });
    Store.setAttrs(attrs);
    renderAttributes();
    closeModal('attrModal');
    document.querySelectorAll('#attrModal input, #attrModal textarea').forEach(i => i.value='');
    toast('Attribute added');
}

function editAttr(id) {
    const attrs = Store.getAttrs();
    const a = attrs.find(x => x.id === id);
    if (!a) return;
    document.getElementById('a-name').value = a.name;
    document.getElementById('a-type').value = a.type;
    document.getElementById('a-desc').value = a.desc;
    document.getElementById('a-values').value = a.values;
    document.getElementById('a-unit').value = a.unit;
    document.getElementById('a-req').checked = a.required;
    openModal('attrModal');
    // simple: delete then re-add on submit
    deleteAttrSilent(id);
}

function deleteAttr(id) {
    if (!confirm('Delete this attribute?')) return;
    deleteAttrSilent(id);
    renderAttributes();
    toast('Attribute deleted', 'error');
}
function deleteAttrSilent(id) {
    Store.setAttrs(Store.getAttrs().filter(a => a.id !== id));
}

function downloadAttrTemplate() {
    const rows = [
        ['Attribute Name','Type','Description','Allowed Values','Unit','Required'],
        ['Fiber Type','List','Optical fiber classification','OS1|OS2|OM1|OM2|OM3|OM4|OM5','','Yes'],
        ['Fiber Count','Numeric Range','Number of strands','1-288','strands','Yes'],
        ['Connector Type','List','Terminating connector','LC|SC|ST|FC|MPO|MTP','','Yes'],
        ['Voltage Rating','String','Max voltage per UL','300 V|600 V|1000 V','V','Yes'],
        ['Cable Diameter','Numeric','Outer diameter','','mm','No']
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Attributes');
    XLSX.writeFile(wb, 'SpecIQ_Attribute_Template.xlsx');
    toast('Template downloaded');
}

function handleAttrBulkUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        try {
            const wb = XLSX.read(ev.target.result, { type:'binary' });
            const ws = wb.Sheets[wb.SheetNames[0]];
            const rows = XLSX.utils.sheet_to_json(ws, { header:1 });
            const attrs = Store.getAttrs();
            let added = 0;
            rows.slice(1).forEach(r => {
                if (!r[0]) return;
                attrs.push({
                    id: Date.now() + Math.random(),
                    name: r[0], type: r[1] || 'String', desc: r[2] || '',
                    values: r[3] || '', unit: r[4] || '',
                    required: String(r[5]||'').toLowerCase().startsWith('y')
                });
                added++;
            });
            Store.setAttrs(attrs);
            renderAttributes();
            toast(`${added} attributes imported`);
        } catch(err) {
            toast('Error reading file', 'error');
        }
    };
    reader.readAsBinaryString(file);
}

// ============ UPLOAD ============
function populateUploadProjects() {
    const sel = document.getElementById('uploadProject');
    if (!sel) return;
    sel.innerHTML = Store.getProjects().map(p => `<option value="${p.id}">${p.name}</option>`).join('');
}

let uploadedFiles = [];

function handleSpecUpload(e) {
    const files = Array.from(e.target.files);
    if (uploadedFiles.length + files.length > 30) {
        toast('Max 30 files allowed', 'error'); return;
    }
    const brand = document.getElementById('uploadBrand').value;
    files.forEach(f => {
        uploadedFiles.push({
            id: Date.now() + Math.random(),
            name: f.name, brand,
            size: (f.size / 1024).toFixed(0) + ' KB',
            pages: Math.ceil(Math.random()*10)+1,
            status:'queued'
        });
    });
    renderUploadTable();
    toast(`${files.length} file(s) added`);
}

function renderUploadTable() {
    const tbody = document.getElementById('uploadTable');
    if (!tbody) return;
    if (uploadedFiles.length === 0) {
        // seed some
        uploadedFiles = Store.getFiles().map(f => ({ ...f }));
    }
    tbody.innerHTML = uploadedFiles.map((f, i) => `
        <tr>
            <td>${i+1}</td>
            <td><i class="fa-solid fa-file-pdf" style="color:#ef4444;"></i> ${f.name}</td>
            <td>${f.brand}</td>
            <td>${f.size}</td>
            <td>${f.pages}</td>
            <td>${statusIcon(f.status)}</td>
            <td><button class="btn-mini danger" onclick="removeFile('${f.id}')"><i class="fa-solid fa-xmark"></i></button></td>
        </tr>
    `).join('');
}

function statusIcon(s) {
    if (s === 'completed') return '<span class="status-pill" style="color:var(--success);"><i class="fa-solid fa-circle-check"></i> Completed</span>';
    if (s === 'processing') return '<span class="status-pill" style="color:var(--primary);"><span class="spinner"></span> Processing</span>';
    if (s === 'queued') return '<span class="status-pill" style="color:var(--text-muted);"><i class="fa-solid fa-clock"></i> Queued</span>';
    return s;
}

function removeFile(id) {
    uploadedFiles = uploadedFiles.filter(f => String(f.id) !== String(id));
    renderUploadTable();
}

function processUploaded() {
    if (uploadedFiles.length === 0) { toast('Upload files first','error'); return; }
    navigate('processing');
    // simulate progression
    let idx = 0;
    const interval = setInterval(() => {
        if (idx >= uploadedFiles.length) {
            clearInterval(interval);
            toast('AI extraction complete');
            setTimeout(() => navigate('validation'), 800);
            return;
        }
        uploadedFiles[idx].status = 'processing';
        renderProcessingQueue();
        setTimeout(() => {
            uploadedFiles[idx].status = 'completed';
            renderProcessingQueue();
            idx++;
        }, 800);
    }, 900);
}

function renderProcessingQueue() {
    const q = document.getElementById('processingQueue');
    if (!q) return;
    q.innerHTML = uploadedFiles.map(f => `
        <div class="queue-item">
            <i class="fa-solid fa-file-pdf" style="color:#ef4444;"></i>
            <div style="flex:1;">${f.name}</div>
            ${statusIcon(f.status)}
        </div>
    `).join('') || '<p class="hint">No files in queue.</p>';
}

// ============ VALIDATION ============
let currentValFile = 1;
let currentValIndex = 0;

function renderValidationInit() {
    const sel = document.getElementById('valFile');
    const files = Store.getFiles();
    sel.innerHTML = files.map(f => `<option value="${f.id}">${f.name}</option>`).join('');
    sel.value = currentValFile;
    renderValidation();
}

function renderValidation() {
    currentValFile = parseInt(document.getElementById('valFile').value);
    const extractions = Store.getExtractions()[currentValFile] || [];
    const list = document.getElementById('valList');
    list.innerHTML = extractions.map((e, i) => `
        <div class="val-item ${i === currentValIndex ? 'selected':''}" onclick="selectVal(${i})">
            <div class="val-name">${e.attr}</div>
            <div class="val-conf ${confClass(e)}">${e.confidence > 0 ? e.confidence + '%' : 'N/A'}</div>
        </div>
    `).join('');

    const validated = extractions.filter(e => e.approved).length;
    document.getElementById('valProgress').textContent = `${validated}/${extractions.length} validated`;
    document.getElementById('valBar').style.width = extractions.length ? (validated/extractions.length*100) + '%' : '0%';

    selectVal(currentValIndex);
}

function confClass(e) {
    if (e.status === 'missing') return 'missing';
    if (e.confidence >= 90) return 'high';
    if (e.confidence >= 70) return 'mid';
    return 'low';
}

function selectVal(i) {
    currentValIndex = i;
    const extractions = Store.getExtractions()[currentValFile] || [];
    const e = extractions[i];
    if (!e) return;
    document.querySelectorAll('.val-item').forEach((el, idx) => el.classList.toggle('selected', idx === i));
    document.getElementById('valAttrName').textContent = e.attr;

    document.getElementById('valDetail').innerHTML = `
        <div class="val-row"><label>AI Value</label><div class="value">${e.value}</div></div>
        <div class="val-row"><label>Confidence</label><div class="value"><span class="val-conf ${confClass(e)}">${e.confidence}%</span></div></div>
        <div class="val-row"><label>Matched Info</label><div class="value">${e.matched || '—'}</div></div>
        <div class="val-row"><label>Edit Value</label><input id="valEdit" value="${e.value === 'N/A' ? '' : e.value}" placeholder="Correct value..."></div>
        <div class="val-row"><label>Reason Code</label>
            <select><option>—</option><option>Spec Sheet NA</option><option>AI Returned False NA</option><option>False Positive</option><option>Omission</option><option>To Specialist</option></select>
        </div>
        <div class="val-actions">
            <button class="btn-approve" onclick="approveVal()"><i class="fa-solid fa-check"></i> Approve</button>
            <button class="btn-flag" onclick="flagVal()"><i class="fa-solid fa-flag"></i> Flag for Review</button>
            <button class="btn-reject" onclick="rejectVal()"><i class="fa-solid fa-xmark"></i> Reject</button>
        </div>
    `;

    document.getElementById('valSource').innerHTML = e.source
        ? e.source.replace(new RegExp('('+ (e.matched || e.value) +')','i'), '<span class="highlight">$1</span>')
        : '<em style="color:var(--text-muted);">No source snippet — attribute not found in spec sheet.</em>';
}

function approveVal() {
    const extractions = Store.getExtractions();
    const list = extractions[currentValFile];
    list[currentValIndex].approved = true;
    list[currentValIndex].value = document.getElementById('valEdit').value || list[currentValIndex].value;
    Store.setExtractions(extractions);
    toast('Approved');
    currentValIndex = Math.min(currentValIndex + 1, list.length - 1);
    renderValidation();
}
function flagVal() { toast('Flagged for specialist review','error'); }
function rejectVal() {
    const extractions = Store.getExtractions();
    extractions[currentValFile][currentValIndex].value = 'REJECTED';
    Store.setExtractions(extractions);
    toast('Rejected','error');
    renderValidation();
}
function bulkApprove() {
    const extractions = Store.getExtractions();
    let count = 0;
    extractions[currentValFile].forEach(e => { if (e.confidence >= 90) { e.approved = true; count++; } });
    Store.setExtractions(extractions);
    toast(`${count} high-confidence values approved`);
    renderValidation();
}
function saveValidation() { toast('Progress saved'); }

// ============ RESULTS ============
let currentResults = [];

function renderResults() {
    const results = Store.getResults();
    currentResults = results;
    const head = document.getElementById('resultsHead');
    const body = document.getElementById('resultsBody');
    head.innerHTML = `<tr>
        <th>Part #</th><th>Brand</th><th>Fiber Type</th><th>Conductor</th>
        <th>Pairs</th><th>Voltage</th><th>Frequency</th><th>Jacket</th>
        <th>Flame</th><th>Status</th>
    </tr>`;
    body.innerHTML = results.map(r => `
        <tr>
            <td><strong>${r.part}</strong></td>
            <td>${r.brand}</td>
            <td>${r.fiberType}</td>
            <td>${r.conductor}</td>
            <td>${r.pairs}</td>
            <td>${r.voltage}</td>
            <td>${r.freq}</td>
            <td>${r.jacket}</td>
            <td>${r.flame}</td>
            <td><span class="pill ${statusPill(r.status)}">${r.status}</span></td>
        </tr>
    `).join('');
}

function filterResults(q) {
    q = q.toLowerCase();
    document.querySelectorAll('#resultsBody tr').forEach(r => {
        r.style.display = r.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
}
function filterResultBrand(b) {
    document.querySelectorAll('#resultsBody tr').forEach(r => {
        r.style.display = !b || r.textContent.includes(b) ? '' : 'none';
    });
}

function exportExcel() {
    const results = Store.getResults();
    const ws = XLSX.utils.json_to_sheet(results);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Product Data');
    XLSX.writeFile(wb, `SpecIQ_Export_${new Date().toISOString().slice(0,10)}.xlsx`);
    toast('Excel exported');
}
function exportCSV() {
    const results = Store.getResults();
    const headers = Object.keys(results[0]);
    const csv = [headers.join(','), ...results.map(r => headers.map(h => `"${r[h]}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type:'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `SpecIQ_Export_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    toast('CSV exported');
}

// ============ ANALYTICS ============
function renderAnalyticsCharts() {
    const chartConfigs = [
        { id:'chart1', type:'bar', labels:['Fiber','Copper','Connectivity','Power','A/V'], data:[96,94,97,91,89], color:'#4f46e5', title:'Accuracy %' },
        { id:'chart2', type:'doughnut', labels:['High (≥90%)','Medium (70-89%)','Low (<70%)','Missing'], data:[68,18,9,5], colors:['#10b981','#f59e0b','#ef4444','#9ca3af'] },
        { id:'chart3', type:'line', labels:['W1','W2','W3','W4','W5','W6'], data:[18,25,32,28,41,47], color:'#8b5cf6', title:'Files' },
        { id:'chart4', type:'bar', labels:['Cable Diameter','UPC Code','Made In USA','Polish Type','Certifications'], data:[24,18,12,9,5], color:'#f59e0b', title:'Missing count' }
    ];
    chartConfigs.forEach(cfg => {
        const ctx = document.getElementById(cfg.id);
        if (!ctx || ctx.chart) return;
        const data = cfg.type === 'doughnut'
            ? { labels:cfg.labels, datasets:[{ data:cfg.data, backgroundColor:cfg.colors }] }
            : { labels:cfg.labels, datasets:[{ label:cfg.title, data:cfg.data, backgroundColor:cfg.color+'cc', borderColor:cfg.color, tension:0.4, fill: cfg.type==='line' }] };
        ctx.chart = new Chart(ctx, {
            type: cfg.type,
            data,
            options: { responsive:true, plugins:{ legend:{ position:'bottom' } } }
        });
    });
}

// ============ INIT ============
function initApp() {
    renderDashboard();
    renderProjects();
    renderAttributes();
    populateUploadProjects();
}

document.addEventListener('DOMContentLoaded', () => {
    // Ready
});
