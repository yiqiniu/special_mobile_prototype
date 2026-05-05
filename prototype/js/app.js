/* ============= 一起牛 · 后台管理 V3 原型 — 应用逻辑 ============= */

// ---- Navigation Stack ----
const pageStack = ['login'];
let currentPage = 'login';

// ---- Page titles (for app bar) ----
const pageTitles = {
  workspace: '工作台',
  business: '业务',
  order: '订单管理',
  'order-detail': '订单详情',
  'order-create': '新建订单',
  'order-confirm': '确认订单',
  'order-pay': '在线付款',
  customer: '客户管理',
  'customer-detail': '客户详情',
  audit: '授权申请',
  'auth-create': '新建授权申请',
  ai: 'AI 助手'
};

// Pages that hide the back button
const noBackPages = ['workspace', 'business', 'customer', 'ai', 'login'];

// Pages that show the bottom add bar — {text, target(navigateTo)}
const addBarConfig = {
  order:      { text: '新建订单',     target: 'order-create' },
  audit:      { text: '新建授权申请', target: 'auth-create' }
};

// ---- Load a page from its template ----
async function showPage(id) {
  const contentArea = document.getElementById('contentArea');
  const appBar = document.getElementById('appBar');
  const nav = document.getElementById('bottomNav');
  const isLogin = id === 'login';

  // Show/hide app bar and bottom nav
  appBar.style.display = isLogin ? 'none' : 'flex';
  if (nav) nav.style.display = isLogin ? 'none' : 'flex';

  // Load page content
  await loadPageContent(id, contentArea);

  // Update page title
  document.getElementById('pageTitle').textContent = pageTitles[id] || '一起牛';

  // Back button visibility
  const backBtn = document.getElementById('backBtn');
  backBtn.style.visibility = noBackPages.includes(id) ? 'hidden' : 'visible';

  // Update active tab in bottom nav
  document.querySelectorAll('.bottom-nav .tab').forEach(t => {
    t.classList.toggle('active', t.dataset.page === id);
  });

  // Manage bottom add bar
  const addBar = document.getElementById('pageAddBar');
  const addBtn = document.getElementById('addBarBtn');
  if (addBarConfig[id]) {
    const cfg = addBarConfig[id];
    addBtn.innerHTML = '<i class="fas fa-plus"></i> ' + cfg.text;
    addBtn.onclick = function() { navigateTo(cfg.target); };
    addBar.classList.add('show');
  } else {
    addBar.classList.remove('show');
  }

  // Scroll to top
  contentArea.scrollTop = 0;
  currentPage = id;
}

async function loadPageContent(id, container) {
  try {
    const resp = await fetch(`pages/${id}.html`);
    if (!resp.ok) throw new Error('Page not found');
    const html = await resp.text();
    container.innerHTML = html;
  } catch (e) {
    // Fallback: show error with instructions
    container.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:40px;text-align:center;color:var(--text-light)">
      <i class="fas fa-exclamation-triangle" style="font-size:48px;color:var(--orange);margin-bottom:16px"></i>
      <h3 style="font-size:18px;color:var(--text);margin-bottom:8px">页面加载失败</h3>
      <p style="font-size:14px;margin-bottom:16px">请通过本地服务器访问原型：</p>
      <pre style="background:#1a1a2e;color:#fff;padding:14px 20px;border-radius:10px;font-size:13px;text-align:left;line-height:1.8">
  cd prototype
  python3 -m http.server 8080</pre>
      <p style="font-size:13px;margin-top:12px">然后打开浏览器访问 <strong>http://localhost:8080</strong></p>
    </div>`;
  }
}

// ---- Navigation ----
function navigateTo(id) {
  if (id !== 'login') pageStack.push(id);
  showPage(id);
}

function goBack() {
  if (pageStack.length > 1) {
    pageStack.pop();
    showPage(pageStack[pageStack.length - 1]);
  }
}

function switchTab(id) {
  pageStack.length = 1;
  pageStack.push(id);
  showPage(id);
}

// ---- Drawer ----
function toggleDrawer() {
  const overlay = document.getElementById('drawerOverlay');
  const drawer = document.getElementById('drawer');
  overlay.classList.toggle('show');
  drawer.classList.toggle('show');
}

// ---- Copy text to clipboard ----
function copyText(text, btn) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      const orig = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-check" style="font-size:10px"></i>';
      setTimeout(() => { btn.innerHTML = orig; }, 1500);
    }).catch(() => {
      fallbackCopy(text, btn);
    });
  } else {
    fallbackCopy(text, btn);
  }
}
function fallbackCopy(text, btn) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch(e) {}
  document.body.removeChild(ta);
  const orig = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-check" style="font-size:10px"></i>';
  setTimeout(() => { btn.innerHTML = orig; }, 1500);
}
