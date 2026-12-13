// ========================================
// NDUKUH CYCLING - MAIN JAVASCRIPT
// ========================================

let appData = { contents: { beranda: [], sepeda: [], info: [] } };

function loadData() {
  const saved = localStorage.getItem('ndukuData');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      appData.contents = parsed.contents || { beranda: [], sepeda: [], info: [] };
    } catch(e) { console.error(e); }
  }
}

// ===== RENDER KONTEN (dengan nested box) =====
function renderContent(pageName) {
  const container = document.getElementById('dynamicContent');
  if (!container) return;
  const items = appData.contents[pageName] || [];

  if (items.length === 0) {
    container.innerHTML = '<div class="empty-state">Belum ada konten.</div>';
    return;
  }

  let html = '';
  items.forEach(item => {
    html += renderItem(item);
  });
  container.innerHTML = html;
}

// Render satu item (bisa teks, tombol, gambar, atau kotak)
function renderItem(item) {
  if (item.type === 'text') {
    return renderText(item);
  } else if (item.type === 'button') {
    return renderButton(item);
  } else if (item.type === 'image') {
    return renderImage(item);
  } else if (item.type === 'box') {
    return renderBox(item);
  }
  return '';
}

function renderText(item) {
  const tag = item.category === 'judul' ? 'h1' : item.category === 'subjudul' ? 'h2' : 'p';
  const style = `text-align:${item.align}; color:${item.color}; font-family:'${item.fontFamily||'Poppins'}', sans-serif; font-weight:${item.bold?'bold':'normal'}; font-style:${item.italic?'italic':'normal'}; text-decoration:${item.underline?'underline':'none'};`;

  if (item.listType === 'ordered') {
    const listItems = item.content.split('\n').filter(l => l.trim()).map(l => `<li>${escapeHtml(l)}</li>`).join('');
    return `<ol style="${style} padding-left:30px; margin:15px 0;">${listItems}</ol>`;
  } else if (item.listType === 'unordered') {
    const listItems = item.content.split('\n').filter(l => l.trim()).map(l => `<li>${escapeHtml(l)}</li>`).join('');
    return `<ul style="${style} padding-left:30px; list-style-type:disc; margin:15px 0;">${listItems}</ul>`;
  }
  return `<${tag} style="${style}">${escapeHtml(item.content)}</${tag}>`;
}

function renderButton(item) {
  const shapes = {
    'rounded-rect': 'padding:12px 30px; border-radius:12px; min-width:150px;',
    'rounded-square': 'padding:20px; border-radius:12px; width:80px; height:80px; display:inline-flex; align-items:center; justify-content:center;',
    'circle': 'padding:20px; border-radius:50%; width:80px; height:80px; display:inline-flex; align-items:center; justify-content:center;',
    'pill': 'padding:12px 35px; border-radius:50px; min-width:150px;'
  };

  if (item.imageSrc) {
    const radius = item.shape === 'circle' ? '50%' : item.shape === 'pill' ? '50px' : '12px';
    return `<div style="text-align:${item.align||'center'}; margin:20px 0;">
      <a href="${escapeHtml(item.link)}" style="display:inline-block; cursor:pointer; transition:transform 0.3s;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
        <img src="${item.imageSrc}" style="max-width:200px; border-radius:${radius}; box-shadow:0 4px 15px rgba(0,0,0,0.2);">
      </a>
    </div>`;
  }
  return `<div style="text-align:${item.align||'center'}; margin:20px 0;">
    <a href="${escapeHtml(item.link)}" class="btn-custom" style="color:${item.textColor}; background:${item.bgColor}; ${shapes[item.shape]||shapes['rounded-rect']}">${escapeHtml(item.label)}</a>
  </div>`;
}

function renderImage(item) {
  const imgHtml = `<img src="${item.src}" alt="${escapeHtml(item.caption)}" style="max-width:100%; border-radius:12px; ${item.link?'cursor:pointer;':''}">`;
  const captionHtml = item.caption ? `<p style="font-size:13px; color:${item.captionColor||'#666'}; margin-top:8px; font-style:italic;">${escapeHtml(item.caption)}</p>` : '';
  
  if (item.link) {
    return `<div style="text-align:${item.align}; margin:20px 0;"><a href="${escapeHtml(item.link)}">${imgHtml}</a>${captionHtml}</div>`;
  }
  return `<div style="text-align:${item.align}; margin:20px 0;">${imgHtml}${captionHtml}</div>`;
}

function renderBox(item) {
  let childrenHtml = '';
  if (item.children && item.children.length > 0) {
    item.children.forEach(child => {
      childrenHtml += renderItem(child);
    });
  } else {
    childrenHtml = '<p style="color:#999; font-style:italic;">Kotak kosong</p>';
  }

  return `<div style="background:${item.bgColor}; border:${item.borderWidth}px solid ${item.borderColor}; border-radius:${item.borderRadius}px; padding:${item.padding}px; text-align:${item.align}; margin:20px 0; box-shadow:0 4px 15px rgba(0,0,0,0.1);">
    ${childrenHtml}
  </div>`;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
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
    if (parent && !parent.contains(event.target)) menu.classList.remove('active');
  });
});

// ===== HIGHLIGHT MENU =====
function highlightActiveMenu() {
  const path = window.location.pathname;
  let currentPage = '';
  if (path.includes('/beranda/')) currentPage = 'beranda';
  else if (path.includes('/sepeda/')) currentPage = 'sepeda';
  else if (path.includes('/info/')) currentPage = 'info';

  document.querySelectorAll('.menu-link').forEach(link => {
    link.classList.remove('active-link');
    if (link.dataset.page === currentPage) link.classList.add('active-link');
  });
}

window.addEventListener('storage', (e) => {
  if (e.key === 'ndukuData') location.reload();
});

loadData();
