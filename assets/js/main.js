// ========================================
// NDUKUH CYCLING - MAIN JAVASCRIPT
// ========================================

let appData = { contents: { beranda: [], sepeda: [], info: [], galeri: [], hof: [] } };

function loadData() {
  const saved = localStorage.getItem('ndukuData');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      appData.contents = parsed.contents || { beranda: [], sepeda: [], info: [], galeri: [], hof: [] };
      console.log('✅ Data loaded:', appData.contents);
    } catch(e) { 
      console.error('❌ Error loading data:', e); 
    }
  }
}

// ===== RENDER KONTEN =====
function renderContent(pageName) {
  const container = document.getElementById('dynamicContent');
  if (!container) {
    console.error('❌ Container #dynamicContent tidak ditemukan!');
    return;
  }
  
  const items = appData.contents[pageName] || [];
  console.log('🎨 Rendering page:', pageName, 'with', items.length, 'items');

  if (items.length === 0) {
    container.innerHTML = '<div class="empty-state">Belum ada konten di halaman ini.</div>';
    return;
  }

  // Render berdasarkan tipe halaman
  if (pageName === 'galeri') {
    renderGaleriLayout(container, items);
  } else if (pageName === 'hof') {
    renderHOFLayout(container, items);
  } else {
    let html = '';
    items.forEach(item => { html += renderItem(item); });
    container.innerHTML = html;
  }

  // Pasang event listener untuk kotak yang bisa diklik
  setTimeout(() => {
    document.querySelectorAll('.clickable-box').forEach(box => {
      box.addEventListener('click', function(e) {
        e.preventDefault();
        const id = parseInt(this.dataset.boxId);
        console.log('🖱️ Box clicked, id:', id);
        openBoxPopup(id);
      });
    });
  }, 100);
}

// ===== RENDER GALERI =====
function renderGaleriLayout(container, items) {
  let html = '<div class="galeri-grid">';
  
  items.forEach(item => {
    if (item.type === 'image') {
      html += `<div class="galeri-card">
        <img src="${item.src}" alt="${escapeHtml(item.caption)}">
        ${item.caption ? `<p style="color:${item.captionColor||'#333'}">${escapeHtml(item.caption)}</p>` : ''}
      </div>`;
    } else if (item.type === 'text') {
      html += `<div style="grid-column: 1/-1;">${renderText(item)}</div>`;
    } else if (item.type === 'button') {
      html += `<div style="grid-column: 1/-1;">${renderButton(item)}</div>`;
    } else if (item.type === 'box') {
      html += `<div style="grid-column: 1/-1;">${renderBox(item)}</div>`;
    } else if (item.type === 'hof') {
      html += `<div style="grid-column: 1/-1;">${renderHOF(item)}</div>`;
    }
  });
  
  html += '</div>';
  container.innerHTML = html;
  console.log('✅ Galeri rendered');
}

// ===== RENDER HOF =====
function renderHOFLayout(container, items) {
  let html = '<div class="hof-grid">';
  
  items.forEach(item => {
    if (item.type === 'hof') {
      html += renderHOF(item);
    } else if (item.type === 'text') {
      html += `<div style="grid-column: 1/-1;">${renderText(item)}</div>`;
    } else if (item.type === 'button') {
      html += `<div style="grid-column: 1/-1;">${renderButton(item)}</div>`;
    } else if (item.type === 'image') {
      html += `<div style="grid-column: 1/-1;">${renderImage(item)}</div>`;
    } else if (item.type === 'box') {
      html += `<div style="grid-column: 1/-1;">${renderBox(item)}</div>`;
    }
  });
  
  html += '</div>';
  container.innerHTML = html;
  console.log('✅ HOF rendered');
}

// ===== RENDER ITEM =====
function renderItem(item) {
  if (item.type === 'text') return renderText(item);
  if (item.type === 'button') return renderButton(item);
  if (item.type === 'image') return renderImage(item);
  if (item.type === 'box') return renderBox(item);
  if (item.type === 'hof') return renderHOF(item);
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
    item.children.forEach(child => { childrenHtml += renderItem(child); });
  } else {
    childrenHtml = '<p style="color:#999; font-style:italic;">Kotak kosong</p>';
  }

  const clickableClass = item.clickable !== false ? 'clickable-box' : '';
  const clickAttr = item.clickable !== false ? `data-box-id="${item.id}"` : '';
  const cursorStyle = item.clickable !== false ? 'cursor:pointer; transition:transform 0.2s;' : '';

  return `<div class="${clickableClass}" ${clickAttr} style="background:${item.bgColor}; border:${item.borderWidth}px solid ${item.borderColor}; border-radius:${item.borderRadius}px; padding:${item.padding}px; text-align:${item.align}; margin:20px 0; box-shadow:0 4px 15px rgba(0,0,0,0.1); ${cursorStyle}" onmouseover="${item.clickable!==false?"this.style.transform='scale(1.01)'; this.style.boxShadow='0 8px 25px rgba(0,0,0,0.2)';":''}" onmouseout="${item.clickable!==false?"this.style.transform='scale(1)'; this.style.boxShadow='0 4px 15px rgba(0,0,0,0.1)';":''}">
    ${childrenHtml}
  </div>`;
}

function renderHOF(item) {
  return `<div class="hof-card">
    ${item.imageSrc ? `<img src="${item.imageSrc}" alt="${escapeHtml(item.name)}" class="hof-image">` : '<div class="hof-image-placeholder">👤</div>'}
    <div class="hof-info">
      <h3 class="hof-name">${escapeHtml(item.name)}</h3>
      <p class="hof-title">🏅 ${escapeHtml(item.title)}</p>
      ${item.desc ? `<p class="hof-desc">${escapeHtml(item.desc)}</p>` : ''}
    </div>
  </div>`;
}

// ===== POPUP KOTAK =====
function openBoxPopup(id) {
  console.log('🔓 Opening popup for box id:', id);
  
  const item = findItemById(id);
  if (!item) {
    console.error('❌ Item tidak ditemukan dengan id:', id);
    alert('Kotak tidak ditemukan!');
    return;
  }
  if (item.type !== 'box') {
    console.error('❌ Item bukan kotak:', item.type);
    return;
  }

  let html = `<div class="popup-header">
    <h2>${escapeHtml(item.title || 'Detail')}</h2>
    <button class="popup-close" onclick="closeBoxPopup()">✕</button>
  </div>
  <div class="popup-body">`;

  if (item.children && item.children.length > 0) {
    item.children.forEach(child => {
      html += renderChildForPopup(child);
    });
  } else {
    html += '<p style="color:#888; font-style:italic; text-align:center; padding:30px;">Kotak ini kosong.</p>';
  }

  html += '</div>';

  const overlay = document.getElementById('boxPopupOverlay');
  if (overlay) {
    overlay.innerHTML = `<div class="box-popup-content" onclick="event.stopPropagation()">${html}</div>`;
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    console.log('✅ Popup opened');
  } else {
    console.error('❌ Overlay popup tidak ditemukan!');
  }
}

function renderChildForPopup(child) {
  if (child.type === 'text') {
    const tag = child.category === 'judul' ? 'h3' : child.category === 'subjudul' ? 'h4' : 'p';
    const style = `text-align:${child.align||'left'}; color:${child.color||'#000'}; font-family:'${child.fontFamily||'Poppins'}',sans-serif; font-weight:${child.bold?'bold':'normal'}; font-style:${child.italic?'italic':'normal'}; text-decoration:${child.underline?'underline':'none'}; margin:10px 0;`;
    return `<${tag} style="${style}">${escapeHtml(child.content)}</${tag}>`;
  } else if (child.type === 'button') {
    const shapes = {'rounded-rect':'padding:10px 25px; border-radius:10px;','rounded-square':'padding:15px; border-radius:10px;','circle':'padding:15px; border-radius:50%;','pill':'padding:10px 30px; border-radius:50px;'};
    return `<div style="text-align:center; margin:15px 0;"><a href="${escapeHtml(child.link)}" style="color:${child.textColor}; background:${child.bgColor}; ${shapes[child.shape]||shapes['rounded-rect']} display:inline-block; text-decoration:none; font-weight:600;">${escapeHtml(child.label)}</a></div>`;
  } else if (child.type === 'image') {
    return `<div style="text-align:center; margin:15px 0;"><img src="${child.src}" style="max-width:100%; border-radius:10px; max-height:400px;"><p style="color:${child.captionColor||'#666'}; margin-top:8px; font-style:italic;">${escapeHtml(child.caption||'')}</p></div>`;
  }
  return '';
}

function closeBoxPopup() {
  const overlay = document.getElementById('boxPopupOverlay');
  if (overlay) {
    overlay.style.display = 'none';
    document.body.style.overflow = 'auto';
    console.log('✅ Popup closed');
  }
}

function findItemById(id) {
  for (let page in appData.contents) {
    const item = appData.contents[page].find(i => i.id === id);
    if (item) {
      console.log('🔍 Found item in page:', page);
      return item;
    }
  }
  return null;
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
function closeAllMenus() { document.querySelectorAll('.dropdown-content').forEach(m => m.classList.remove('active')); }
function closeAllMenusExcept(exceptId) {
  document.querySelectorAll('.dropdown-content').forEach(m => { if (m.id !== exceptId) m.classList.remove('active'); });
}
document.addEventListener('click', function(event) {
  document.querySelectorAll('.dropdown-content').forEach(menu => {
    const parent = menu.parentElement;
    if (parent && !parent.contains(event.target)) menu.classList.remove('active');
  });
});

function highlightActiveMenu() {
  const path = window.location.pathname;
  let currentPage = '';
  if (path.includes('/beranda/')) currentPage = 'beranda';
  else if (path.includes('/sepeda/')) currentPage = 'sepeda';
  else if (path.includes('/info/')) currentPage = 'info';
  else if (path.includes('/galeri/')) currentPage = 'galeri';
  else if (path.includes('/hof/')) currentPage = 'hof';

  document.querySelectorAll('.menu-link').forEach(link => {
    link.classList.remove('active-link');
    if (link.dataset.page === currentPage) link.classList.add('active-link');
  });
}

window.addEventListener('storage', (e) => { if (e.key === 'ndukuData') location.reload(); });

loadData();
