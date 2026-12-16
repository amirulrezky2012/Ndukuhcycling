// ========================================
// NDUKUH CYCLING - MAIN JAVASCRIPT
// VERSI PALING SEDERHANA & PASTI BEKERJA
// ========================================

// ===== 1. LOAD DATA =====
let appData = { contents: { beranda: [], sepeda: [], info: [], galeri: [], hof: [] } };

try {
  const saved = localStorage.getItem('ndukuData');
  if (saved) {
    const parsed = JSON.parse(saved);
    if (parsed && parsed.contents) {
      appData.contents = parsed.contents;
    }
  }
  console.log('✅ Data loaded:', appData.contents);
} catch(e) {
  console.error('❌ Load error:', e);
}

// ===== 2. FUNGSI ESCAPE =====
function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

// ===== 3. RENDER FUNCTIONS =====
function renderText(item) {
  const tag = item.category === 'judul' ? 'h1' : item.category === 'subjudul' ? 'h2' : 'p';
  const style = `text-align:${item.align||'left'}; color:${item.color||'#000'}; font-family:'${item.fontFamily||'Poppins'}', sans-serif; font-weight:${item.bold?'bold':'normal'}; font-style:${item.italic?'italic':'normal'}; text-decoration:${item.underline?'underline':'none'};`;
  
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
      <a href="${escapeHtml(item.link)}" style="display:inline-block;">
        <img src="${item.imageSrc}" style="max-width:200px; border-radius:${radius}; box-shadow:0 4px 15px rgba(0,0,0,0.2);">
      </a>
    </div>`;
  }
  return `<div style="text-align:${item.align||'center'}; margin:20px 0;">
    <a href="${escapeHtml(item.link)}" class="btn-custom" style="color:${item.textColor}; background:${item.bgColor}; ${shapes[item.shape]||shapes['rounded-rect']} display:inline-block; text-decoration:none; font-weight:600;">${escapeHtml(item.label)}</a>
  </div>`;
}

function renderImage(item) {
  const imgHtml = `<img src="${item.src}" alt="${escapeHtml(item.caption)}" style="max-width:100%; border-radius:12px;">`;
  const captionHtml = item.caption ? `<p style="font-size:13px; color:${item.captionColor||'#666'}; margin-top:8px; font-style:italic;">${escapeHtml(item.caption)}</p>` : '';
  
  if (item.link) {
    return `<div style="text-align:${item.align||'center'}; margin:20px 0;"><a href="${escapeHtml(item.link)}">${imgHtml}</a>${captionHtml}</div>`;
  }
  return `<div style="text-align:${item.align||'center'}; margin:20px 0;">${imgHtml}${captionHtml}</div>`;
}

function renderBox(item) {
  let childrenHtml = '';
  if (item.children && item.children.length > 0) {
    item.children.forEach(child => { 
      if (child.type === 'text') childrenHtml += renderText(child);
      else if (child.type === 'button') childrenHtml += renderButton(child);
      else if (child.type === 'image') childrenHtml += renderImage(child);
    });
  } else {
    childrenHtml = '<p style="color:#999; font-style:italic;">Kotak kosong</p>';
  }

  const isClickable = item.clickable !== false;
  const clickableAttr = isClickable ? `data-box-id="${item.id}" class="clickable-box"` : '';
  const cursorStyle = isClickable ? 'cursor:pointer;' : '';

  return `<div ${clickableAttr} style="background:${item.bgColor}; border:${item.borderWidth}px solid ${item.borderColor}; border-radius:${item.borderRadius}px; padding:${item.padding}px; text-align:${item.align}; margin:20px 0; box-shadow:0 4px 15px rgba(0,0,0,0.1); ${cursorStyle}">
    ${childrenHtml}
  </div>`;
}

function renderHOF(item) {
  return `<div class="hof-card" style="background:linear-gradient(135deg, #fffbe6 0%, #fff9e0 100%); border:2px solid #e4c63b; border-radius:15px; padding:25px; text-align:center; box-shadow:0 5px 20px rgba(228,198,59,0.2);">
    ${item.imageSrc ? `<img src="${item.imageSrc}" alt="${escapeHtml(item.name)}" style="width:120px; height:120px; border-radius:50%; object-fit:cover; border:4px solid #e4c63b; margin:0 auto 15px; display:block; box-shadow:0 5px 15px rgba(0,0,0,0.2);">` : '<div style="width:120px; height:120px; border-radius:50%; background:linear-gradient(135deg, #ffcd06 0%, #bb6e02 100%); display:flex; align-items:center; justify-content:center; font-size:50px; margin:0 auto 15px; border:4px solid #e4c63b;">👤</div>'}
    <h3 style="font-family:Audiowide,sans-serif; color:#bb6e02; font-size:20px; margin:0 0 10px 0;">${escapeHtml(item.name)}</h3>
    <p style="color:#e4c63b; font-weight:700; font-size:14px; margin:0 0 10px 0; padding:8px; background:rgba(228,198,59,0.15); border-radius:20px; display:inline-block;">🏅 ${escapeHtml(item.title)}</p>
    ${item.desc ? `<p style="color:#666; font-size:13px; margin:10px 0 0 0; line-height:1.6;">${escapeHtml(item.desc)}</p>` : ''}
  </div>`;
}

function renderItem(item) {
  if (!item || !item.type) return '';
  switch(item.type) {
    case 'text': return renderText(item);
    case 'button': return renderButton(item);
    case 'image': return renderImage(item);
    case 'box': return renderBox(item);
    case 'hof': return renderHOF(item);
    default: return '';
  }
}

// ===== 4. POPUP DENGAN EVENT DELEGATION (PALING RELIABLE) =====
document.addEventListener('click', function(e) {
  const box = e.target.closest('.clickable-box') || e.target.closest('[data-box-id]');
  if (box) {
    e.preventDefault();
    e.stopPropagation();
    const id = parseInt(box.dataset.boxId);
    console.log('🖱️ Box clicked, id:', id);
    openBoxPopup(id);
  }
});

function openBoxPopup(id) {
  console.log('🔓 Opening popup for id:', id);
  
  let item = null;
  for (let page in appData.contents) {
    const found = appData.contents[page].find(i => i.id === id);
    if (found) { item = found; break; }
  }
  
  if (!item) {
    console.error('❌ Item not found:', id);
    alert('Kotak tidak ditemukan!');
    return;
  }
  
  if (item.type !== 'box') {
    console.error('❌ Not a box:', item.type);
    return;
  }

  let html = `<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px; padding-bottom:15px; border-bottom:2px solid #e4c63b;">
    <h2 style="color:#e4c63b; font-family:Audiowide,sans-serif; margin:0; font-size:24px;">${escapeHtml(item.title || 'Detail')}</h2>
    <button onclick="closeBoxPopup()" style="background:#c0392b; color:#fff; border:none; width:35px; height:35px; border-radius:50%; font-size:18px; cursor:pointer;">✕</button>
  </div>
  <div style="color:#fff; font-family:Poppins,sans-serif;">`;

  if (item.children && item.children.length > 0) {
    item.children.forEach(child => {
      if (child.type === 'text') {
        const tag = child.category === 'judul' ? 'h3' : child.category === 'subjudul' ? 'h4' : 'p';
        const style = `text-align:${child.align||'left'}; color:${child.color||'#000'}; font-family:'${child.fontFamily||'Poppins'}',sans-serif; font-weight:${child.bold?'bold':'normal'}; font-style:${child.italic?'italic':'normal'}; text-decoration:${child.underline?'underline':'none'}; margin:10px 0;`;
        html += `<${tag} style="${style}">${escapeHtml(child.content)}</${tag}>`;
      } else if (child.type === 'button') {
        const shapes = {'rounded-rect':'padding:10px 25px; border-radius:10px;','rounded-square':'padding:15px; border-radius:10px;','circle':'padding:15px; border-radius:50%;','pill':'padding:10px 30px; border-radius:50px;'};
        html += `<div style="text-align:center; margin:15px 0;"><a href="${escapeHtml(child.link)}" style="color:${child.textColor}; background:${child.bgColor}; ${shapes[child.shape]||shapes['rounded-rect']} display:inline-block; text-decoration:none; font-weight:600;">${escapeHtml(child.label)}</a></div>`;
      } else if (child.type === 'image') {
        html += `<div style="text-align:center; margin:15px 0;"><img src="${child.src}" style="max-width:100%; border-radius:10px; max-height:400px;"><p style="color:${child.captionColor||'#666'}; margin-top:8px; font-style:italic;">${escapeHtml(child.caption||'')}</p></div>`;
      }
    });
  } else {
    html += '<p style="color:#888; font-style:italic; text-align:center; padding:30px;">Kotak ini kosong.</p>';
  }

  html += '</div>';

  // Buat overlay jika belum ada
  let overlay = document.getElementById('boxPopupOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'boxPopupOverlay';
    overlay.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(0,0,0,0.85); z-index:10000; display:flex; justify-content:center; align-items:center; padding:20px; backdrop-filter:blur(5px);';
    overlay.onclick = function(e) { if (e.target === overlay) closeBoxPopup(); };
    document.body.appendChild(overlay);
  }
  
  overlay.innerHTML = `<div style="background:linear-gradient(135deg, #1a1a1a 0%, #141414 100%); border:2px solid #e4c63b; border-radius:20px; padding:30px; max-width:700px; width:100%; max-height:85vh; overflow-y:auto; position:relative; box-shadow:0 20px 60px rgba(0,0,0,0.8);" onclick="event.stopPropagation()">${html}</div>`;
  overlay.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  console.log('✅ Popup opened');
}

function closeBoxPopup() {
  const overlay = document.getElementById('boxPopupOverlay');
  if (overlay) {
    overlay.style.display = 'none';
    document.body.style.overflow = 'auto';
    console.log('✅ Popup closed');
  }
}

// ===== 5. RENDER CONTENT =====
function renderContent(pageName) {
  const container = document.getElementById('dynamicContent');
  if (!container) {
    console.error('❌ Container #dynamicContent not found!');
    return;
  }
  
  const items = appData.contents[pageName] || [];
  console.log('🎨 Rendering page:', pageName, 'with', items.length, 'items');

  if (items.length === 0) {
    container.innerHTML = '<div style="text-align:center; padding:80px 20px; color:#999; font-style:italic; font-size:16px;">Belum ada konten di halaman ini.</div>';
    return;
  }

  let html = '';
  
  if (pageName === 'galeri') {
    html = '<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(250px, 1fr)); gap:20px; padding:20px 0;">';
    items.forEach(item => {
      if (item.type === 'image') {
        html += `<div style="background:#fff; border-radius:12px; overflow:hidden; box-shadow:0 4px 15px rgba(0,0,0,0.1); border:2px solid #f0f0f0;">
          <img src="${item.src}" alt="${escapeHtml(item.caption)}" style="width:100%; height:200px; object-fit:cover; display:block;">
          ${item.caption ? `<p style="padding:12px; margin:0; text-align:center; font-size:14px; color:${item.captionColor||'#333'};">${escapeHtml(item.caption)}</p>` : ''}
        </div>`;
      } else {
        html += `<div style="grid-column: 1/-1;">${renderItem(item)}</div>`;
      }
    });
    html += '</div>';
  } else if (pageName === 'hof') {
    html = '<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:25px; padding:20px 0;">';
    items.forEach(item => {
      if (item.type === 'hof') {
        html += renderHOF(item);
      } else {
        html += `<div style="grid-column: 1/-1;">${renderItem(item)}</div>`;
      }
    });
    html += '</div>';
  } else {
    items.forEach(item => { html += renderItem(item); });
  }
  
  container.innerHTML = html;
  console.log('✅ Page rendered successfully');
}

// ===== 6. DROPDOWN MENU =====
function toggleMenu(menuId) {
  const menu = document.getElementById(menuId);
  if (menu) {
    document.querySelectorAll('.dropdown-content').forEach(m => { 
      if (m.id !== menuId) m.classList.remove('active'); 
    });
    menu.classList.toggle('active');
  }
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
    if (link.dataset && link.dataset.page === currentPage) link.classList.add('active-link');
  });
}

// ===== 7. AUTO-RENDER SAAT HALAMAN SIAP =====
document.addEventListener('DOMContentLoaded', function() {
  const path = window.location.pathname;
  let pageName = null;
  
  if (path.includes('/beranda/')) pageName = 'beranda';
  else if (path.includes('/sepeda/')) pageName = 'sepeda';
  else if (path.includes('/info/')) pageName = 'info';
  else if (path.includes('/galeri/')) pageName = 'galeri';
  else if (path.includes('/hof/')) pageName = 'hof';
  
  if (pageName) {
    console.log('🚀 Auto-rendering page:', pageName);
    renderContent(pageName);
    highlightActiveMenu();
  }
});

window.addEventListener('storage', (e) => { 
  if (e.key === 'ndukuData') {
    console.log('🔄 Data changed, reloading...');
    location.reload();
  } 
});
