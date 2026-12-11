// ========================================
// NDUKUH CYCLING - MAIN JAVASCRIPT
// ========================================

let appData = { contents: { beranda: [], sepeda: [], info: [] } };

// ===== LOAD DATA =====
function loadData() {
  const saved = localStorage.getItem('ndukuData');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      appData.contents = parsed.contents || { beranda: [], sepeda: [], info: [] };
    } catch(e) {
      console.error('Error loading data:', e);
    }
  }
}

// ===== RENDER KONTEN =====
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
    // ===== TEKS =====
    if (item.type === 'text') {
      const tag = item.category === 'judul' ? 'h1' : item.category === 'subjudul' ? 'h2' : 'p';
      const style = `text-align:${item.align}; color:${item.color}; font-family:'${item.fontFamily || 'Poppins'}', sans-serif; font-weight:${item.bold ? 'bold' : 'normal'}; font-style:${item.italic ? 'italic' : 'normal'}; text-decoration:${item.underline ? 'underline' : 'none'};`;

      if (item.listType === 'ordered') {
        const listItems = item.content.split('\n').filter(l => l.trim()).map(l => `<li>${escapeHtml(l)}</li>`).join('');
        html += `<ol style="${style} padding-left:30px; margin:15px 0;">${listItems}</ol>`;
      } else if (item.listType === 'unordered') {
        const listItems = item.content.split('\n').filter(l => l.trim()).map(l => `<li>${escapeHtml(l)}</li>`).join('');
        html += `<ul style="${style} padding-left:30px; list-style-type:disc; margin:15px 0;">${listItems}</ul>`;
      } else {
        html += `<${tag} style="${style}">${escapeHtml(item.content)}</${tag}>`;
      }
    }
    // ===== TOMBOL =====
    else if (item.type === 'button') {
      if (item.imageSrc) {
        // Tombol dengan gambar
        const radius = item.shape === 'circle' ? '50%' : item.shape === 'pill' ? '50px' : '12px';
        html += `<div style="text-align:center; margin:20px 0;">
          <a href="${escapeHtml(item.link)}" style="display:inline-block; cursor:pointer; transition:transform 0.3s;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
            <img src="${item.imageSrc}" alt="${escapeHtml(item.label || 'Tombol')}" style="max-width:200px; border-radius:${radius}; box-shadow:0 4px 15px rgba(0,0,0,0.2);">
          </a>
        </div>`;
      } else {
        // Tombol dengan teks
        const shapeStyles = {
          'rounded-rect': 'padding:12px 30px; border-radius:12px; min-width:150px;',
          'rounded-square': 'padding:20px; border-radius:12px; width:80px; height:80px; display:inline-flex; align-items:center; justify-content:center;',
          'circle': 'padding:20px; border-radius:50%; width:80px; height:80px; display:inline-flex; align-items:center; justify-content:center;',
          'pill': 'padding:12px 35px; border-radius:50px; min-width:150px;'
        };
        html += `<div style="text-align:center; margin:20px 0;">
          <a href="${escapeHtml(item.link)}" class="btn-custom" style="color:${item.textColor}; background:${item.bgColor}; ${shapeStyles[item.shape] || shapeStyles['rounded-rect']}">${escapeHtml(item.label)}</a>
        </div>`;
      }
    }
    // ===== GAMBAR =====
    else if (item.type === 'image') {
      const imgHtml = `<img src="${item.src}" alt="${escapeHtml(item.caption)}" style="max-width:100%; border-radius:12px; ${item.link ? 'cursor:pointer;' : ''}">`;
      if (item.link) {
        html += `<div style="text-align:${item.align}; margin:20px 0;">
          <a href="${escapeHtml(item.link)}">${imgHtml}</a>
          ${item.caption ? `<p style="font-size:13px; color:#666; margin-top:8px; font-style:italic;">${escapeHtml(item.caption)}</p>` : ''}
        </div>`;
      } else {
        html += `<div style="text-align:${item.align}; margin:20px 0;">
          ${imgHtml}
          ${item.caption ? `<p style="font-size:13px; color:#666; margin-top:8px; font-style:italic;">${escapeHtml(item.caption)}</p>` : ''}
        </div>`;
      }
    }
    // ===== KOTAK =====
    else if (item.type === 'box') {
      html += `<div style="background:${item.bgColor}; border:${item.borderWidth}px solid ${item.borderColor}; border-radius:${item.borderRadius}px; padding:${item.padding}px; text-align:${item.align}; margin:20px 0; box-shadow:0 4px 15px rgba(0,0,0,0.1);">
        <p style="margin:0; color:#333; font-family:'Poppins', sans-serif;"><b>Kotak Kontainer</b></p>
        <p style="margin:8px 0 0 0; color:#555; font-size:14px; font-family:'Poppins', sans-serif;">Isi kotak bisa ditambahkan melalui admin.</p>
      </div>`;
    }
  });

  container.innerHTML = html;
}

// ===== ESCAPE HTML =====
function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

// ===== DROPDOWN MENU =====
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

document.addEventListener('click', function(event) {
  document.querySelectorAll('.dropdown-content').forEach(menu => {
    const parent = menu.parentElement;
    if (parent && !parent.contains(event.target)) {
      menu.classList.remove('active');
    }
  });
});

// ===== HIGHLIGHT MENU AKTIF =====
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

// ===== AUTO REFRESH SAAT ADMIN UPDATE =====
window.addEventListener('storage', (e) => {
  if (e.key === 'ndukuData') {
    location.reload();
  }
});

// ===== INISIALISASI =====
loadData();
