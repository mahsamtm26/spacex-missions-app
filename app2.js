// ---------------- Config ----------------
const API = 'https://api.spacexdata.com/v3/missions';

// ---------------- State ----------------
let missions = [];   
let filtered = [];   

// ---------------- Elements ----------------
const missionListEl = document.getElementById('missionList');
const searchBox = document.getElementById('searchBox');
const sortSelect = document.getElementById('sortSelect');
const filterSelect = document.getElementById('filterSelect');

// ---------------- Functions ----------------


const load = async () => {
    try{
        const res = await fetch(API);
        if(!res.ok) throw new Error('API error: ' + res.status);

        missions = await res.json();
        console.log(missions);
        filtered = missions.slice();  // shallow copy 
        populateFilter(missions); 
        render()

    }catch(err){
        console.log('خطا در دریافت داده‌ها:', err);
    }
}

// render

const render = () => {
    missionListEl.innerHTML = '';

    if (filtered.length === 0) {
    missionListEl.innerHTML = '<div class="empty-state">نتیجه‌ای یافت نشد.</div>';
    return;
  }

  filtered.forEach(m => {
            // card
            const card = document.createElement("article");
            card.className = 'mission-card';

            // mission name
            const title = document.createElement('h3');
            title.className = 'mission-title';
            title.textContent = m.mission_name || 'Unknown Mission';
            
            // mission id
            const idEl = document.createElement('div');
            idEl.className = 'mission-id';
            idEl.textContent = m.mission_id ? `ID: ${m.mission_id}` : 'ID: —';

            // mission des
            const desc = document.createElement('p');
            desc.className = 'mission-desc';
            desc.textContent = m.description || 'No description available.';

            const payloads = document.createElement('div');
            payloads.className = 'payloads';
            if (Array.isArray(m.payload_ids) && m.payload_ids.length) {
            m.payload_ids.forEach(pid => {
            const span = document.createElement('span');
            span.className = 'payload-badge';
            span.textContent = pid;
            payloads.appendChild(span);
            });
    }

            // mission links
            const links = document.createElement('div');
            links.className = 'links';
            if (m.wikipedia)
            links.innerHTML += `<a class="info-link" href="${m.wikipedia}" target="_blank" rel="noopener">Wikipedia</a>`;
            if (m.website)
            links.innerHTML += ` <a class="info-link" href="${m.website}" target="_blank" rel="noopener">Website</a>`;
            if (m.twitter)
            links.innerHTML += ` <a class="info-link" href="${m.twitter}" target="_blank" rel="noopener">Twitter</a>`;

            card.append(title, idEl, desc, payloads, links);
            missionListEl.appendChild(card)

            
    });
// =========== mission count=============
    const missionCountEl = document.getElementById('missionCount');
    const visibleCountEl = document.getElementById('visibleCount');

    const updateCounters = () => {
      const total = missions.length;
      const visible = filtered.length;

      const prevTotal = parseInt(missionCountEl.textContent.replace(/,/g,"")) || 0;
      const prevVisible = parseInt(visibleCountEl.textContent.replace(/,/g, '')) || 0;

      missionCountEl.textContent = total.toLocaleString();
  visibleCountEl.textContent = visible.toLocaleString();
    }
    
    updateCounters();
    applySort();
}

// ---------------- Events ----------------

searchBox.addEventListener("input" , () => {
    const query = searchBox.value.trim().toLowerCase();

    filtered = missions.filter( m => {
        const name = (m.mission_name || '').toLowerCase();
        const id = (m.mission_id || '').toLowerCase();
        return name.includes(query) || id.includes(query);
    })
    applySort()
    render()
    updateCounters();
})


sortSelect.addEventListener("change" , () => {
    applySort();
    render();
    updateCounters();
})

// ---------------- Sorting Function ----------------

const applySort = () => {
    const value = sortSelect.value;
if (value === 'name_asc') {
    filtered.sort((a, b) => (a.mission_name || '').localeCompare(b.mission_name || ''));
  } 
  else if (value === 'name_desc') {
    filtered.sort((a, b) => (b.mission_name || '').localeCompare(a.mission_name || ''));
  } 
  else if (value === 'id_asc') {
    filtered.sort((a, b) => (a.mission_id || '').localeCompare(b.mission_id || ''));
  } 
  else if (value === 'id_desc') {
    filtered.sort((a, b) => (b.mission_id || '').localeCompare(a.mission_id || ''));
  }
}

// ==============================

const populateFilter = (missions) =>{
    const ids = new Set();
    missions.forEach(m => {
      if(Array.isArray(m.payload_ids)){
        m.payload_ids.forEach(pid => ids.add(pid));
      }
    });

    ids.forEach(id => {
      const opt = document.createElement("option");
      opt.value = id;
      opt.textContent = id;
      filterSelect.appendChild(opt)
    })
}

// =======================================

filterSelect.addEventListener("change" , () => {
  const selected = filterSelect.value.toLowerCase();

  filtered = missions.filter(m => {
     const name = (m.mission_name || '').toLowerCase();
    const id = (m.mission_id || '').toLowerCase();
    const payloads = Array.isArray(m.payload_ids) ? m.payload_ids.map(p => p.toLowerCase()) : [];

    const matchesFilter = !selected || id === selected || payloads.includes(selected);
     return matchesFilter;
  })

  applySort();  
  render();
})


// ================theme============

const themeToggle = document.querySelector('.theme-toggle');
themeToggle.addEventListener('click', () => {
  document.documentElement.classList.toggle('light');
});


load()