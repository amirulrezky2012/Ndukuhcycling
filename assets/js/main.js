// ============ DATA STORAGE ============
let appData = {
  contents: {
    beranda: [],
    sepeda: [],
    info: []
  }
};

function loadData() {
  const saved = localStorage.getItem('ndukuData');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      appData.contents = parsed.contents || { beranda: [], sepeda: [], info: [] };
    } catch(e) {
      console.error('Error loading data', e);
    }
  }
}

function saveData() {
  localStorage.setItem('ndukuData', JSON.stringify(appData));
}

// ============ RENDER KONTEN DINAMIS ============
function renderContent(pageName) {
  const container = document.getElementById('dynamicContent');
  if (!container) return;

  const items = appData.contents[pageName] || [];
  if (items.length === 0) {
    container.innerHTML = '<div class="empty-state">Belum ada konten di halaman ini.<br>Admin dapat menambahkannya melalui panel admin.</div>';
    return;
  }

  let html = '';
  items.forEach(item => {
    if (item.type === 'text') {
      const tag = item.category === 'judul' ? 'h1' : item.category === 'subjudul' ? 'h2' : 'p';
      html += `<${tag} style="text-align:${item.align}; color:${item.color};">${escapeHtml(item.content)}</${tag}>`;
    } else if (item.type === 'button') {
      html += `<div style="text-align:center; margin: 15px 0;">
        <a href="${escapeHtml(item.link)}" class="btn-custom" style="color:${item.textColor}; background:${item.bgColor};">${escapeHtml(item.label)}</a>
      </div>`;
    } else if (item.type === 'image') {
      html += `<div style="text-align:${item.align}; margin: 15px 0;">
        <img src="${item.src}" alt="${escapeHtml(item.caption)}">
        ${item.caption ? `<p style="font-size:12px; color:#666; margin-top:5px;">${escapeHtml(item.caption)}</p>` : ''}
      </div>`;
    }
  });

  container.innerHTML = html;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, m => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[m]));
}

// ============ DROPDOWN MENU ============
function toggleMenu(menuId) {
  const menu = document.getElementById(menuId);
  if (menu) {
    closeAllMenusExcept(menuId);
    menu.classList.toggle('active');
  }
}

function closeAllMenus() {
  document.querySelectorAll('.dropdown-content').forEach(m => m.classList.remove('active'));
}

function closeAllMenusExcept(exceptId) {
  document.querySelectorAll('.dropdown-content').forEach(m => {
    if (m.id !== exceptId) m.classList.remove('active');
  });
}

// Tutup dropdown saat klik di luar
document.addEventListener('click', function(event) {
  document.querySelectorAll('.dropdown').forEach(dropdown => {
    const menu = dropdown.querySelector('.dropdown-content');
    if (dropdown && menu && !dropdown.contains(event.target)) {
      menu.classList.remove('active');
    }
  });
});

// ============ HIGHLIGHT MENU AKTIF ============
function highlightActiveMenu() {
  const path = window.location.pathname;
  let currentPage = '';

  if (path.includes('/beranda/')) currentPage = 'beranda';
  else if (path.includes('/sepeda/')) currentPage = 'sepeda';
  else if (path.includes('/info/')) currentPage = 'info';

  document.querySelectorAll('.menu-link').forEach(link => {
    link.classList.remove('active-link');
    if (link.dataset.page === currentPage) {
      link.classList.add('active-link');
    }
  });
}

// ============ INISIALISASI ============
loadData();