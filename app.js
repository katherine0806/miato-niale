// Miato-Niale - Gestiune Servicii Peisagistice
// Core Logic & Database Engine

// ==========================================
// 1. SEED DATA & DATABASE SETUPS
// ==========================================

const SEED_CATALOG = [
    { id: "srv-1", name: "Tundere gazon", price: 150, desc: "Cosirea ierbii, finisarea marginilor și aspirarea resturilor rezultate." },
    { id: "srv-2", name: "Toaletare copaci", price: 400, desc: "Îndepărtarea ramurilor uscate, modelarea coroanei și curățarea locului." },
    { id: "srv-3", name: "Plantare arbuști/flori", price: 600, desc: "Săpat gropi, adăugat pământ fertil special, plantat arbori/arbuști și udare inițială." },
    { id: "srv-4", name: "Instalare irigații", price: 2000, desc: "Proiectare și montaj conducte, aspersoare ascunse, picurătoare și unitate programator." },
    { id: "srv-5", name: "Întreținere generală", price: 250, desc: "Curățare buruieni, fertilizare sezonieră gazon și greblat frunze." }
];

const SEED_CLIENTS = [
    { 
        id: "cl-1", 
        nume: "Andrei Ionescu", 
        telefon: "0722 123 456", 
        localitate: "București",
        adresa: "Strada Paris 34", 
        lat: 44.4532, 
        lng: 26.0905,
        dimensiune_gradina: 300,
        observatii: "Gazon sensibil la umbră, furtun în spate.",
        creat_la: "2026-05-01T10:00:00Z"
    },
    { 
        id: "cl-2", 
        nume: "Maria Dumitrescu", 
        telefon: "0744 987 654", 
        localitate: "București",
        adresa: "Strada Lipscani 12", 
        lat: 44.4312, 
        lng: 26.1025,
        dimensiune_gradina: 150,
        observatii: "Sol argilos, necesită aerare frecventă.",
        creat_la: "2026-05-15T11:30:00Z"
    },
    { 
        id: "cl-3", 
        nume: "Mihai Popescu", 
        telefon: "0731 555 777", 
        localitate: "București",
        adresa: "Calea Victoriei 100", 
        lat: 44.4421, 
        lng: 26.0945,
        dimensiune_gradina: 500,
        observatii: "Pante abrupte, atenție la cosit.",
        creat_la: "2026-04-20T09:15:00Z"
    }
];

const SEED_LOGS = [
    { id: "log-1", client_id: "cl-1", serviciu_id: "srv-1", data: "2026-05-10", pret: 150, note: "Gazonul a fost tuns la înălțimea de 4cm. Aplicat fertilizant azotat." },
    { id: "log-2", client_id: "cl-1", serviciu_id: "srv-2", data: "2026-06-01", pret: 350, note: "Toaletat 2 meri și un vișin. Curățat crengile uscate. Aplicat mastic cicatrizant." },
    { id: "log-3", client_id: "cl-2", serviciu_id: "srv-3", data: "2026-06-15", pret: 600, note: "Plantat 5 bucăți Thuja Smaragd pe limita de nord. Adăugat pământ de conifere." },
    { id: "log-4", client_id: "cl-3", serviciu_id: "srv-5", data: "2026-05-25", pret: 250, note: "Îndepărtat buruieni din ronduri de flori. Tuns gazon." }
];

const SEED_SCHEDULES = [
    { id: "sch-1", client_id: "cl-1", serviciu_id: "srv-1", data: "2026-07-01", note: "Aplicat tratament anti-mușchi.", status: "Programat" },
    { id: "sch-2", client_id: "cl-2", serviciu_id: "srv-4", data: "2026-06-25", note: "Verificare aspersoare + curățat filtre.", status: "Programat" },
    { id: "sch-3", client_id: "cl-3", serviciu_id: "srv-1", data: "2026-06-24", note: "Toaletare gard viu din lemn câinesc.", status: "Programat" }
];

const DB_KEYS = {
    clients: "miatoniale_clients",
    catalog: "miatoniale_catalog",
    logs: "miatoniale_logs",
    schedules: "miatoniale_schedules"
};

// Helper database loaders
function initDatabase() {
    // Migrate old keys to new keys if they exist
    const oldKeys = {
        clients: "verdecentral_clients",
        catalog: "verdecentral_catalog",
        logs: "verdecentral_logs",
        schedules: "verdecentral_schedules"
    };
    for (const key in oldKeys) {
        const oldVal = localStorage.getItem(oldKeys[key]);
        const newVal = localStorage.getItem(DB_KEYS[key]);
        if (oldVal && !newVal) {
            localStorage.setItem(DB_KEYS[key], oldVal);
        }
    }

    if (!localStorage.getItem(DB_KEYS.clients)) {
        localStorage.setItem(DB_KEYS.clients, JSON.stringify(SEED_CLIENTS));
    } else {
        // Migration for existing clients to split address and locality, and add garden size / observations
        let clients = JSON.parse(localStorage.getItem(DB_KEYS.clients) || "[]");
        let migrated = false;
        clients = clients.map(c => {
            if (c.localitate === undefined) {
                const parts = c.adresa.split(',');
                if (parts.length > 1) {
                    c.localitate = parts[parts.length - 1].trim();
                    c.adresa = parts.slice(0, -1).join(',').trim();
                } else {
                    c.localitate = "București";
                }
                migrated = true;
            }
            if (c.dimensiune_gradina === undefined) {
                c.dimensiune_gradina = c.id === 'cl-1' ? 300 : (c.id === 'cl-2' ? 150 : (c.id === 'cl-3' ? 500 : 200));
                migrated = true;
            }
            if (c.observatii === undefined) {
                c.observatii = c.id === 'cl-1' ? "Gazon sensibil la umbră, furtun în spate." : (c.id === 'cl-2' ? "Sol argilos, necesită aerare frecventă." : (c.id === 'cl-3' ? "Pante abrupte, atenție la cosit." : "Fără observații specifice."));
                migrated = true;
            }
            return c;
        });
        if (migrated) {
            localStorage.setItem(DB_KEYS.clients, JSON.stringify(clients));
        }
    }
    if (!localStorage.getItem(DB_KEYS.catalog)) {
        localStorage.setItem(DB_KEYS.catalog, JSON.stringify(SEED_CATALOG));
    }
    if (!localStorage.getItem(DB_KEYS.logs)) {
        localStorage.setItem(DB_KEYS.logs, JSON.stringify(SEED_LOGS));
    }
    if (!localStorage.getItem(DB_KEYS.schedules)) {
        localStorage.setItem(DB_KEYS.schedules, JSON.stringify(SEED_SCHEDULES));
    }
}

// DB access layers
const db = {
    getClients: () => JSON.parse(localStorage.getItem(DB_KEYS.clients) || "[]"),
    saveClients: (data) => localStorage.setItem(DB_KEYS.clients, JSON.stringify(data)),
    
    getCatalog: () => JSON.parse(localStorage.getItem(DB_KEYS.catalog) || "[]"),
    saveCatalog: (data) => localStorage.setItem(DB_KEYS.catalog, JSON.stringify(data)),
    
    getLogs: () => JSON.parse(localStorage.getItem(DB_KEYS.logs) || "[]"),
    saveLogs: (data) => localStorage.setItem(DB_KEYS.logs, JSON.stringify(data)),
    
    getSchedules: () => JSON.parse(localStorage.getItem(DB_KEYS.schedules) || "[]"),
    saveSchedules: (data) => localStorage.setItem(DB_KEYS.schedules, JSON.stringify(data))
};

// ==========================================
// 2. GLOBALS & APP STATE
// ==========================================

let map = null;
let markers = {};
let selectedClientId = null;
let editingCatalogItemId = null;

// ==========================================
// 3. UI HELPERS & COMPONENT RENDERERS
// ==========================================

function showToast(message, type = 'success') {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast ${type === 'error' ? 'btn-alert' : ''}`;
    toast.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            ${type === 'error' ? '<line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>' : '<polyline points="20 6 9 17 4 12"></polyline>'}
        </svg>
        <span>${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Calculate client schedule urgency
function getClientUrgency(client, schedules) {
    const clientSchedules = schedules.filter(s => s.client_id === client.id && s.status === 'Programat');
    if (clientSchedules.length === 0) return { level: 'none', label: 'Fără programare', color: 'grey', days: Infinity };
    
    // Find closest schedule
    let closestDate = new Date(clientSchedules[0].data);
    clientSchedules.forEach(s => {
        const d = new Date(s.data);
        if (d < closestDate) closestDate = d;
    });
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    closestDate.setHours(0, 0, 0, 0);
    
    const diffTime = closestDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const formattedDate = closestDate.toLocaleDateString('ro-RO', { day: 'numeric', month: 'short' });
    
    if (diffDays < 0) {
        return { level: 'overdue', label: `Restanță (${Math.abs(diffDays)}z)`, color: 'red', days: diffDays, dateStr: formattedDate };
    } else if (diffDays <= 3) {
        return { level: 'urgent', label: `Urmează în ${diffDays}z`, color: 'red', days: diffDays, dateStr: formattedDate };
    } else {
        return { level: 'future', label: `Programat (${formattedDate})`, color: 'green', days: diffDays, dateStr: formattedDate };
    }
}

// Update stats at the top of the header
function updateStats() {
    const clients = db.getClients();
    const schedules = db.getSchedules().filter(s => s.status === 'Programat');
    const catalog = db.getCatalog();
    
    document.getElementById("stats-total-clients").innerText = clients.length;
    document.getElementById("stats-scheduled-visits").innerText = schedules.length;
    document.getElementById("stats-catalog-services").innerText = catalog.length;
}

// Render the left sidebar client directory
function renderClientList(searchQuery = '') {
    const container = document.getElementById("client-list-container");
    container.innerHTML = '';
    
    const clients = db.getClients();
    const schedules = db.getSchedules();
    const query = searchQuery.toLowerCase().trim();
    
    const filteredClients = clients.filter(c => 
        c.nume.toLowerCase().includes(query) || 
        c.adresa.toLowerCase().includes(query) ||
        (c.localitate && c.localitate.toLowerCase().includes(query)) ||
        c.telefon.includes(query)
    );
    
    if (filteredClients.length === 0) {
        container.innerHTML = `<div class="empty-state">Niciun client găsit pentru "${searchQuery}"</div>`;
        return;
    }
    
    filteredClients.forEach(client => {
        const urgency = getClientUrgency(client, schedules);
        
        const card = document.createElement("div");
        card.className = `client-card ${selectedClientId === client.id ? 'active' : ''}`;
        card.dataset.id = client.id;
        
        const displayAddress = client.localitate ? `${client.adresa}, ${client.localitate}` : client.adresa;
        
        card.innerHTML = `
            <div class="client-card-name">
                <span>${client.nume}</span>
                <span class="client-urgency-dot dot-${urgency.color}" title="${urgency.label}"></span>
            </div>
            <div class="client-card-phone">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                ${client.telefon}
            </div>
            <div class="client-card-address" title="${displayAddress}">${displayAddress}</div>
            <div class="client-badge-row">
                <span class="badge ${urgency.color === 'red' ? 'badge-orange' : (urgency.color === 'green' ? 'badge-green' : 'badge-sand')}">
                    ${urgency.label}
                </span>
            </div>
        `;
        
        card.addEventListener("click", () => selectClient(client.id));
        container.appendChild(card);
    });
}

// Generate colored HTML marker SVG for Leaflet
function getMarkerSvg(color) {
    return `
        <div style="transform: translate(-10px, -28px);">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="${color}" stroke="#FFFFFF" stroke-width="1.5"/>
            </svg>
        </div>
    `;
}

// Render pins on the Leaflet map
function renderMapMarkers() {
    // Clear old markers from map
    Object.values(markers).forEach(marker => map.removeLayer(marker));
    markers = {};
    
    const clients = db.getClients();
    const schedules = db.getSchedules();
    
    clients.forEach(client => {
        const urgency = getClientUrgency(client, schedules);
        
        let markerColor = '#1A322C'; // Default Moss Dark
        if (urgency.color === 'red') {
            markerColor = '#D84315'; // Terracotta
        }
        if (selectedClientId === client.id) {
            markerColor = '#388E3C'; // Leaf Green
        }
        
        const customIcon = L.divIcon({
            html: getMarkerSvg(markerColor),
            className: 'custom-map-marker',
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            popupAnchor: [0, -32]
        });
        
        const marker = L.marker([client.lat, client.lng], { icon: customIcon }).addTo(map);
        
        // Custom Popup
        marker.bindPopup(`
            <div style="font-family: var(--font-body); padding: 5px;">
                <h4 style="margin: 0 0 4px 0; font-family: var(--font-display); color: #C5A880; font-size:14px;">${client.nume}</h4>
                <p style="margin: 0 0 6px 0; font-size:11px; color:#E5E0D8;">${client.localitate ? `${client.adresa}, ${client.localitate}` : client.adresa}</p>
                <p style="margin: 0; font-size:11px; color:#FAF9F6; font-weight:500;">
                    📅 ${urgency.label}
                </p>
                <button onclick="selectClient('${client.id}')" style="margin-top: 8px; width: 100%; border: none; background: #C5A880; color: #1A322C; font-size: 11px; font-weight: bold; padding: 4px 8px; border-radius: 4px; cursor: pointer; transition: 0.2s;">
                    Deschide Fișă
                </button>
            </div>
        `);
        
        markers[client.id] = marker;
    });
}

// Client selection coordinator
function selectClient(clientId) {
    selectedClientId = clientId;
    
    // On mobile, switch view to details
    const mobDetailsBtn = document.getElementById("mobile-nav-details-btn");
    if (mobDetailsBtn && window.innerWidth <= 1024) {
        document.querySelectorAll(".mobile-nav-btn").forEach(b => b.classList.remove("active"));
        mobDetailsBtn.classList.add("active");
        
        const container = document.querySelector(".dashboard-container");
        container.classList.remove("mobile-view-clients", "mobile-view-details", "mobile-view-catalog");
        container.classList.add("mobile-view-details");
    }
    
    // Highlight list item
    document.querySelectorAll(".client-card").forEach(card => {
        if (card.dataset.id === clientId) {
            card.classList.add("active");
        } else {
            card.classList.remove("active");
        }
    });
    
    // Render details
    const clients = db.getClients();
    const client = clients.find(c => c.id === clientId);
    if (!client) return;
    
    // Update map marker colors
    renderMapMarkers();
    
    // Center map on client
    map.flyTo([client.lat, client.lng], 14, { animate: true, duration: 1.2 });
    
    // Open marker popup
    if (markers[clientId]) {
        markers[clientId].openPopup();
    }
    
    // Toggle Selected panels
    document.getElementById("quick-action-indicator").innerText = `Client activ: ${client.nume}`;
    document.getElementById("selected-client-banner").style.display = "flex";
    
    // Populate Banner Details
    document.getElementById("banner-client-name").innerText = client.nume;
    document.getElementById("banner-client-address").innerText = client.adresa;
    document.getElementById("banner-client-locality").innerText = client.localitate || '';
    document.getElementById("banner-client-size").innerText = client.dimensiune_gradina || '-';
    document.getElementById("banner-client-notes").innerText = client.observatii || 'Fără observații';
    
    const phoneEl = document.getElementById("banner-client-phone");
    phoneEl.innerText = client.telefon;
    phoneEl.href = `tel:${client.telefon.replace(/\s+/g, '')}`;
    
    // Show Client Tabs Panel sections
    document.getElementById("history-no-client").style.display = "none";
    document.getElementById("history-client-selected").style.display = "grid";
    document.getElementById("schedule-no-client").style.display = "none";
    document.getElementById("schedule-client-selected").style.display = "grid";
    
    // Clear log forms
    document.getElementById("form-log-service").reset();
    document.getElementById("form-schedule-visit").reset();
    
    // Set default log date to today
    document.getElementById("log-service-date").value = new Date().toISOString().split('T')[0];
    
    // Render tabs content
    renderHistoryTab();
    renderScheduleTab();
    
    // Update banner badges (e.g. show if scheduling is overdue)
    const schedules = db.getSchedules();
    const urgency = getClientUrgency(client, schedules);
    const badgeContainer = document.getElementById("banner-client-badges");
    badgeContainer.innerHTML = `
        <span class="badge ${urgency.color === 'red' ? 'badge-orange' : (urgency.color === 'green' ? 'badge-green' : 'badge-sand')}">
            ${urgency.label}
        </span>
    `;
}

// Render service logs inside Tab 1
function renderHistoryTab() {
    const tableBody = document.getElementById("history-table-body");
    tableBody.innerHTML = '';
    
    if (!selectedClientId) return;
    
    const logs = db.getLogs().filter(l => l.client_id === selectedClientId);
    const catalog = db.getCatalog();
    
    // Sort logs by date descending
    logs.sort((a, b) => new Date(b.data) - new Date(a.data));
    
    if (logs.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="4" class="empty-state">Niciun serviciu înregistrat anterior pentru acest client.</td></tr>`;
        return;
    }
    
    logs.forEach(log => {
        const service = catalog.find(s => s.id === log.serviciu_id) || { name: "Serviciu șters", price: log.pret };
        
        const row = document.createElement("tr");
        row.innerHTML = `
            <td class="text-date" data-label="Dată">${formatDateStr(log.data)}</td>
            <td data-label="Serviciu"><strong>${service.name}</strong></td>
            <td class="text-price" data-label="Preț">${log.pret} RON</td>
            <td data-label="Detalii">
                ${log.note || '<span class="text-muted">Fără detalii</span>'}
                <div style="margin-top: 4px;">
                    <a href="#" onclick="deleteHistoryLog('${log.id}', event)" class="text-muted" style="color:var(--color-terracotta); font-size:11px;">Șterge înregistrare</a>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Delete historical log
window.deleteHistoryLog = function(logId, event) {
    if (event) event.preventDefault();
    if (!confirm("Sigur doriți să ștergeți această înregistrare din istoric?")) return;
    
    const logs = db.getLogs();
    const updated = logs.filter(l => l.id !== logId);
    db.saveLogs(updated);
    
    showToast("Istoricul a fost actualizat.");
    renderHistoryTab();
    renderClientList();
};

// Render schedules inside Tab 2
function renderScheduleTab() {
    const tableBody = document.getElementById("schedule-table-body");
    tableBody.innerHTML = '';
    
    if (!selectedClientId) return;
    
    const schedules = db.getSchedules().filter(s => s.client_id === selectedClientId);
    const catalog = db.getCatalog();
    
    // Sort schedules by date ascending (closest first)
    schedules.sort((a, b) => new Date(a.data) - new Date(b.data));
    
    if (schedules.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="4" class="empty-state">Nicio vizită programată în viitor.</td></tr>`;
        return;
    }
    
    schedules.forEach(sch => {
        const service = catalog.find(s => s.id === sch.serviciu_id);
        const serviceName = service ? service.name : "Serviciu General";
        
        const row = document.createElement("tr");
        const isCompleted = sch.status === 'Finalizat';
        
        row.innerHTML = `
            <td class="text-date" data-label="Dată">${formatDateStr(sch.data)}</td>
            <td data-label="Vizită">
                <strong>${serviceName}</strong>
                ${sch.note ? `<div style="font-size:0.8rem; color:var(--color-charcoal-light); margin-top:2px;">📝 ${sch.note}</div>` : ''}
            </td>
            <td data-label="Status">
                <span class="badge ${sch.status === 'Programat' ? 'badge-orange' : (isCompleted ? 'badge-green' : 'badge-sand')}">
                    ${sch.status}
                </span>
            </td>
            <td data-label="Acțiuni">
                <div style="display:flex; gap:0.5rem;">
                    ${sch.status === 'Programat' ? `
                        <button onclick="completeScheduledVisit('${sch.id}')" class="btn btn-success btn-sm">Finalizează</button>
                        <button onclick="cancelScheduledVisit('${sch.id}')" class="btn btn-secondary btn-sm" style="color:var(--color-terracotta);">Șterge</button>
                    ` : `
                        <span class="text-muted">-</span>
                    `}
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Actions on Schedule
window.completeScheduledVisit = function(scheduleId) {
    const schedules = db.getSchedules();
    const visitIndex = schedules.findIndex(s => s.id === scheduleId);
    if (visitIndex === -1) return;
    
    const visit = schedules[visitIndex];
    
    // Switch to History tab and pre-fill execution log
    const tabHistoryBtn = document.getElementById("tab-btn-history");
    if (tabHistoryBtn) tabHistoryBtn.click();
    
    // Prepopulate Log Service form
    document.getElementById("log-service-select").value = visit.serviciu_id || "";
    // Trigger price change handler
    document.getElementById("log-service-select").dispatchEvent(new Event('change'));
    
    document.getElementById("log-service-date").value = visit.data;
    document.getElementById("log-service-notes").value = visit.note ? `Realizat conform programării: ${visit.note}` : 'Realizat conform programării.';
    
    // Save state so after logging, this schedule is deleted or updated to completed
    window.pendingScheduleIdToComplete = scheduleId;
    
    showToast("Programarea a fost preluată. Completați prețul și detaliile serviciului pentru a finaliza.", "info");
};

window.cancelScheduledVisit = function(scheduleId) {
    if (!confirm("Sigur doriți să anulați/ștergeți această vizită programată?")) return;
    
    const schedules = db.getSchedules();
    const updated = schedules.filter(s => s.id !== scheduleId);
    db.saveSchedules(updated);
    
    showToast("Vizita programată a fost ștearsă.");
    renderScheduleTab();
    renderClientList();
    updateStats();
};

// Render Global Service Catalog inside Tab 3
function renderCatalog() {
    const tableBody = document.getElementById("catalog-table-body");
    tableBody.innerHTML = '';
    
    const catalog = db.getCatalog();
    
    catalog.forEach(item => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td data-label="Serviciu"><strong>${item.name}</strong></td>
            <td class="text-price" data-label="Preț">${item.price} RON</td>
            <td data-label="Descriere">${item.desc || '<span class="text-muted">Fără descriere</span>'}</td>
            <td data-label="Acțiuni">
                <div style="display:flex; gap:0.4rem;">
                    <button onclick="editCatalogItem('${item.id}')" class="btn btn-secondary btn-sm">Editează</button>
                    <button onclick="deleteCatalogItem('${item.id}')" class="btn btn-secondary btn-sm" style="color:var(--color-terracotta);">Șterge</button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    // Also sync the Select dropdown in logging form and scheduling form
    const selectDropdown = document.getElementById("log-service-select");
    selectDropdown.innerHTML = '<option value="" disabled selected>-- Selectați un serviciu --</option>';
    
    const schedSelectDropdown = document.getElementById("schedule-service-select");
    if (schedSelectDropdown) {
        schedSelectDropdown.innerHTML = '<option value="" disabled selected>-- Selectați un serviciu --</option>';
    }
    
    catalog.forEach(item => {
        const option = document.createElement("option");
        option.value = item.id;
        option.innerText = `${item.name} (${item.price} RON)`;
        selectDropdown.appendChild(option);
        
        if (schedSelectDropdown) {
            const schedOption = option.cloneNode(true);
            schedSelectDropdown.appendChild(schedOption);
        }
    });
}

// Edit catalog item
window.editCatalogItem = function(itemId) {
    const catalog = db.getCatalog();
    const item = catalog.find(i => i.id === itemId);
    if (!item) return;
    
    editingCatalogItemId = itemId;
    document.getElementById("catalog-item-id").value = itemId;
    document.getElementById("catalog-service-name").value = item.name;
    document.getElementById("catalog-service-price").value = item.price;
    document.getElementById("catalog-service-desc").value = item.desc || '';
    
    document.getElementById("catalog-form-title").innerText = "Modifică Serviciu Catalog";
    document.getElementById("btn-submit-catalog").innerText = "Actualizează Serviciu";
    document.getElementById("btn-cancel-catalog-edit").style.display = "inline-flex";
};

// Delete catalog item
window.deleteCatalogItem = function(itemId) {
    if (!confirm("Sigur doriți să ștergeți acest serviciu din catalog? Serviciile din istoric vor fi păstrate.")) return;
    
    const catalog = db.getCatalog();
    const updated = catalog.filter(i => i.id !== itemId);
    db.saveCatalog(updated);
    
    showToast("Serviciul a fost șters din catalog.");
    renderCatalog();
    updateStats();
};

// ==========================================
// 4. UTILITIES
// ==========================================

function formatDateStr(dateStr) {
    try {
        const date = new Date(dateStr);
        return date.toLocaleDateString('ro-RO', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch(e) {
        return dateStr;
    }
}

// Calculate next service date based on typical landscaping intervals
function calculateNextVisitDate(baseDateStr, serviceId) {
    const baseDate = new Date(baseDateStr);
    let intervalDays = 30; // Default
    
    // Core services intervals
    switch (serviceId) {
        case 'srv-1': // Mowing
            intervalDays = 14;
            break;
        case 'srv-2': // Tree trimming
            intervalDays = 180;
            break;
        case 'srv-3': // Plant flowers
            intervalDays = 90;
            break;
        case 'srv-4': // Irrigation install/maintenance
            intervalDays = 365;
            break;
        case 'srv-5': // General maintenance
            intervalDays = 30;
            break;
        default:
            intervalDays = 30;
    }
    
    baseDate.setDate(baseDate.getDate() + intervalDays);
    return baseDate.toISOString().split('T')[0];
}

async function geocodeAddress(locality, address) {
    const query = `${address}, ${locality}, Romania`;
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`);
        const data = await response.json();
        if (data && data.length > 0) {
            return {
                lat: parseFloat(data[0].lat),
                lng: parseFloat(data[0].lon)
            };
        }
    } catch (e) {
        console.error("Geocoding failed for full query:", query, e);
    }
    
    // Fallback: search just by locality
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(locality + ", Romania")}`);
        const data = await response.json();
        if (data && data.length > 0) {
            return {
                lat: parseFloat(data[0].lat),
                lng: parseFloat(data[0].lon)
            };
        }
    } catch (e) {
        console.error("Geocoding failed for locality:", locality, e);
    }
    
    // Final fallback coordinates: center of Bucharest
    return { lat: 44.4396, lng: 26.0963 };
}

// ==========================================
// 5. EVENT LISTENERS & FORM SUBMISSIONS
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    // Initialize LocalStorage database
    initDatabase();
    
    // Mobile navigation switching logic
    document.querySelectorAll(".mobile-nav-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const view = btn.dataset.view;
            
            // Toggle active button style
            document.querySelectorAll(".mobile-nav-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            // Toggle mobile classes on container
            const container = document.querySelector(".dashboard-container");
            container.classList.remove("mobile-view-clients", "mobile-view-details", "mobile-view-catalog");
            container.classList.add(`mobile-view-${view}`);
            
            // If details view or catalog view is selected, handle tabs
            if (view === 'catalog') {
                const catalogTabBtn = document.getElementById("tab-btn-catalog");
                if (catalogTabBtn) catalogTabBtn.click();
            } else if (view === 'details') {
                // If on details view, default back to history if catalog was open
                const activeTabBtn = document.querySelector(".tab-btn.active");
                if (activeTabBtn && activeTabBtn.dataset.tab === 'tab-catalog') {
                    const historyTabBtn = document.getElementById("tab-btn-history");
                    if (historyTabBtn) historyTabBtn.click();
                }
                
                // Trigger map resize since its container size changed
                if (map) {
                    setTimeout(() => {
                        map.invalidateSize();
                    }, 100);
                }
            }
        });
    });
    
    // Set up Leaflet Map
    map = L.map('map', {
        zoomControl: true
    }).setView([44.4396, 26.0963], 13); // Default Bucharest University Square
    
    // CartoDB Voyager theme layer (beautiful natural landscape tones)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(map);
    
    // Map click capturing coordinates (disabled as coordinates are now automatic)
    map.on('click', (e) => {
        // Coordonatele sunt acum determinate automat din adresă și localitate.
    });

    // Sidebar Search input
    document.getElementById("client-search").addEventListener("input", (e) => {
        renderClientList(e.target.value);
    });

    // Modal Control: Client
    const addClientModal = document.getElementById("add-client-modal");
    document.getElementById("btn-open-add-client-modal").addEventListener("click", () => {
        document.getElementById("client-modal-title").innerText = "Înregistrare Client Nou";
        document.getElementById("form-client").reset();
        document.getElementById("client-id").value = "";
        addClientModal.classList.add("active");
    });
    
    document.getElementById("btn-close-client-modal").addEventListener("click", () => {
        addClientModal.classList.remove("active");
    });
    
    document.getElementById("btn-cancel-client-form").addEventListener("click", () => {
        addClientModal.classList.remove("active");
    });

    // Form Submit: Save Client (Create / Update)
    document.getElementById("form-client").addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const id = document.getElementById("client-id").value;
        const name = document.getElementById("client-name").value.trim();
        const phone = document.getElementById("client-phone").value.trim();
        const locality = document.getElementById("client-locality").value.trim();
        const address = document.getElementById("client-address").value.trim();
        const gardenSize = parseInt(document.getElementById("client-garden-size").value) || "";
        const clientNotes = document.getElementById("client-notes").value.trim();
        
        showToast("Se determină coordonatele pe hartă...", "info");
        
        // Geocode locality + address in background
        const coords = await geocodeAddress(locality, address);
        const lat = coords.lat;
        const lng = coords.lng;
        
        let clients = db.getClients();
        
        if (id) {
            // Update mode
            clients = clients.map(c => c.id === id ? { ...c, nume: name, telefon: phone, localitate: locality, adresa: address, lat, lng, dimensiune_gradina: gardenSize, observatii: clientNotes } : c);
            db.saveClients(clients);
            showToast(`Clientul "${name}" a fost actualizat.`);
        } else {
            // Create mode
            const newClient = {
                id: "cl-" + Date.now(),
                nume: name,
                telefon: phone,
                localitate: locality,
                adresa: address,
                lat,
                lng,
                dimensiune_gradina: gardenSize,
                observatii: clientNotes,
                creat_la: new Date().toISOString()
            };
            clients.push(newClient);
            db.saveClients(clients);
            showToast(`Clientul "${name}" a fost înregistrat.`);
            selectedClientId = newClient.id; // Auto select new
        }
        
        addClientModal.classList.remove("active");
        renderClientList();
        renderMapMarkers();
        updateStats();
        
        if (selectedClientId) {
            selectClient(selectedClientId);
        }
    });

    // Edit Client button handler
    const editClientBtn = document.getElementById("btn-edit-client");
    if (editClientBtn) {
        editClientBtn.addEventListener("click", () => {
            const clients = db.getClients();
            const client = clients.find(c => c.id === selectedClientId);
            if (!client) return;
            
            document.getElementById("client-modal-title").innerText = "Editare Detalii Client";
            document.getElementById("client-id").value = client.id;
            document.getElementById("client-name").value = client.nume;
            document.getElementById("client-phone").value = client.telefon;
            document.getElementById("client-locality").value = client.localitate || "";
            document.getElementById("client-address").value = client.adresa || "";
            document.getElementById("client-garden-size").value = client.dimensiune_gradina || "";
            document.getElementById("client-notes").value = client.observatii || "";
            
            addClientModal.classList.add("active");
        });
    }

    // Delete Client button handler
    const deleteClientBtn = document.getElementById("btn-delete-client");
    if (deleteClientBtn) {
        deleteClientBtn.addEventListener("click", () => {
            if (!selectedClientId) return;
            
            const clients = db.getClients();
            const client = clients.find(c => c.id === selectedClientId);
            if (!client) return;
            
            if (!confirm(`Sigur doriți să ștergeți clientul "${client.nume}"? Toate programările și istoricul serviciilor sale vor fi șterse definitiv!`)) return;
            
            // Remove client
            const updatedClients = clients.filter(c => c.id !== selectedClientId);
            db.saveClients(updatedClients);
            
            // Cascading delete client's logs
            const logs = db.getLogs();
            const updatedLogs = logs.filter(l => l.client_id !== selectedClientId);
            db.saveLogs(updatedLogs);
            
            // Cascading delete client's schedules
            const schedules = db.getSchedules();
            const updatedSchedules = schedules.filter(s => s.client_id !== selectedClientId);
            db.saveSchedules(updatedSchedules);
            
            showToast(`Clientul "${client.nume}" a fost șters.`);
            
            // Reset selected client state
            selectedClientId = null;
            
            // On mobile, switch back to clients list
            const mobClientsBtn = document.querySelector(".mobile-nav-btn[data-view='clients']");
            if (mobClientsBtn && window.innerWidth <= 1024) {
                mobClientsBtn.click();
            }
            
            // Hide selected client banner
            document.getElementById("selected-client-banner").style.display = "none";
            document.getElementById("quick-action-indicator").innerText = "Niciun client selectat";
            
            // Reset tab contents
            document.getElementById("history-no-client").style.display = "block";
            document.getElementById("history-client-selected").style.display = "none";
            document.getElementById("schedule-no-client").style.display = "block";
            document.getElementById("schedule-client-selected").style.display = "none";
            
            // Refresh list, map markers, stats
            renderClientList();
            renderMapMarkers();
            updateStats();
        });
    }

    // Form Submit: Log completed service
    document.getElementById("form-log-service").addEventListener("submit", (e) => {
        e.preventDefault();
        
        if (!selectedClientId) {
            showToast("Vă rugăm să selectați un client din listă.", "error");
            return;
        }
        
        const serviceId = document.getElementById("log-service-select").value;
        const date = document.getElementById("log-service-date").value;
        const price = parseFloat(document.getElementById("log-service-price").value);
        const notes = document.getElementById("log-service-notes").value.trim();
        
        if (!serviceId) {
            showToast("Selectați un tip de serviciu.", "error");
            return;
        }
        
        const logs = db.getLogs();
        const newLog = {
            id: "log-" + Date.now(),
            client_id: selectedClientId,
            serviciu_id: serviceId,
            data: date,
            pret: price,
            note: notes
        };
        logs.push(newLog);
        db.saveLogs(logs);
        
        // If we completed a pending schedule, delete it now
        if (window.pendingScheduleIdToComplete) {
            const schedules = db.getSchedules();
            const updatedSch = schedules.filter(s => s.id !== window.pendingScheduleIdToComplete);
            db.saveSchedules(updatedSch);
            window.pendingScheduleIdToComplete = null;
        }
        
        showToast("Serviciul a fost înregistrat cu succes în istoric!");
        
        // Automated Next-Visit Scheduling
        const schedules = db.getSchedules();
        const hasFutureSchedule = schedules.some(s => s.client_id === selectedClientId && s.serviciu_id === serviceId && s.status === 'Programat');
        
        if (!hasFutureSchedule) {
            const nextDateStr = calculateNextVisitDate(date, serviceId);
            const autoSchedule = {
                id: "sch-" + (Date.now() + 1),
                client_id: selectedClientId,
                serviciu_id: serviceId,
                data: nextDateStr,
                note: "Programare generată automat la finalizarea serviciului precedent.",
                status: "Programat"
            };
            schedules.push(autoSchedule);
            db.saveSchedules(schedules);
            
            showToast(`Următoarea vizită a fost programată automat pe data de ${formatDateStr(nextDateStr)}!`, "info");
        }
        
        document.getElementById("form-log-service").reset();
        document.getElementById("log-service-date").value = new Date().toISOString().split('T')[0];
        
        renderHistoryTab();
        renderScheduleTab();
        renderClientList();
        updateStats();
    });

    // Auto-populate pricing inside Log form when service changes
    document.getElementById("log-service-select").addEventListener("change", (e) => {
        const serviceId = e.target.value;
        const catalog = db.getCatalog();
        const service = catalog.find(s => s.id === serviceId);
        
        if (service) {
            document.getElementById("log-service-price").value = service.price;
        }
    });

    // Form Submit: Schedule next visit
    document.getElementById("form-schedule-visit").addEventListener("submit", (e) => {
        e.preventDefault();
        
        if (!selectedClientId) {
            showToast("Vă rugăm să selectați un client din listă.", "error");
            return;
        }
        
        const serviceId = document.getElementById("schedule-service-select").value;
        const date = document.getElementById("schedule-date").value;
        const notes = document.getElementById("schedule-notes").value.trim();
        
        if (!serviceId) {
            showToast("Selectați un tip de serviciu pentru programare.", "error");
            return;
        }
        
        const schedules = db.getSchedules();
        const newSchedule = {
            id: "sch-" + Date.now(),
            client_id: selectedClientId,
            serviciu_id: serviceId,
            data: date,
            note: notes,
            status: "Programat"
        };
        
        schedules.push(newSchedule);
        db.saveSchedules(schedules);
        
        showToast("Vizită programată cu succes!");
        
        document.getElementById("form-schedule-visit").reset();
        
        // Update tabs and urgency markers
        renderScheduleTab();
        renderClientList();
        updateStats();
        
        // Refresh banner badges
        const client = db.getClients().find(c => c.id === selectedClientId);
        const urgency = getClientUrgency(client, schedules);
        const badgeContainer = document.getElementById("banner-client-badges");
        badgeContainer.innerHTML = `
            <span class="badge ${urgency.color === 'red' ? 'badge-orange' : (urgency.color === 'green' ? 'badge-green' : 'badge-sand')}">
                ${urgency.label}
            </span>
        `;
    });

    // Form Submit: Catalog Item (Create / Update)
    document.getElementById("form-catalog-item").addEventListener("submit", (e) => {
        e.preventDefault();
        
        const name = document.getElementById("catalog-service-name").value.trim();
        const price = parseInt(document.getElementById("catalog-service-price").value);
        const desc = document.getElementById("catalog-service-desc").value.trim();
        
        let catalog = db.getCatalog();
        
        if (editingCatalogItemId) {
            catalog = catalog.map(item => item.id === editingCatalogItemId ? { ...item, name, price, desc } : item);
            db.saveCatalog(catalog);
            showToast("Serviciul de catalog a fost actualizat.");
            resetCatalogForm();
        } else {
            const newItem = {
                id: "srv-" + Date.now(),
                name,
                price,
                desc
            };
            catalog.push(newItem);
            db.saveCatalog(catalog);
            showToast("Serviciu nou adăugat în catalog.");
            document.getElementById("form-catalog-item").reset();
        }
        
        renderCatalog();
        updateStats();
    });

    // Cancel Catalog Editing
    const cancelCatalogBtn = document.getElementById("btn-cancel-catalog-edit");
    cancelCatalogBtn.addEventListener("click", resetCatalogForm);
    
    function resetCatalogForm() {
        editingCatalogItemId = null;
        document.getElementById("catalog-item-id").value = "";
        document.getElementById("form-catalog-item").reset();
        document.getElementById("catalog-form-title").innerText = "Adaugă Serviciu în Catalog";
        document.getElementById("btn-submit-catalog").innerText = "Adaugă Serviciu";
        cancelCatalogBtn.style.display = "none";
    }

    // Tabs switching coordinator
    document.querySelectorAll(".tab-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const tabId = btn.dataset.tab;
            
            // Toggle tab active button styles
            document.querySelectorAll(".tab-btn").forEach(tb => tb.classList.remove("active"));
            btn.classList.add("active");
            
            // Toggle tab panels
            document.querySelectorAll(".tab-content").forEach(content => {
                if (content.id === tabId) {
                    content.classList.add("active");
                } else {
                    content.classList.remove("active");
                }
            });
            
            // Hide banner when looking at global catalog
            const banner = document.getElementById("selected-client-banner");
            if (tabId === 'tab-catalog') {
                banner.style.display = "none";
            } else if (selectedClientId) {
                banner.style.display = "flex";
            }
        });
    });

    // Toggle map collapse
    const toggleMapBtn = document.getElementById("btn-toggle-map");
    if (toggleMapBtn) {
        toggleMapBtn.addEventListener("click", () => {
            const mapContainer = document.getElementById("map");
            const toggleMapText = document.getElementById("toggle-map-text");
            
            if (mapContainer.classList.contains("collapsed")) {
                mapContainer.classList.remove("collapsed");
                toggleMapText.innerText = "Ascunde Hartă";
                setTimeout(() => {
                    map.invalidateSize({ animate: true });
                }, 300);
                showToast("Harta este vizibilă.");
            } else {
                mapContainer.classList.add("collapsed");
                toggleMapText.innerText = "Arată Hartă";
                showToast("Harta a fost ascunsă.");
            }
        });
    }

    // Initial render loops
    renderClientList();
    renderMapMarkers();
    renderCatalog();
    updateStats();
});
