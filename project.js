/* ========== 模拟数据：32 条项目记录 ========== */
// 表格默认显示顺序与图一致：13, 1, 18, 28, 20, 24, 11, 27, 19, 其余顺延
const projectOrder = [13, 1, 18, 28, 20, 24, 11, 27, 19, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 17, 21, 22, 23, 25, 26, 29, 30, 31, 32];

function makeBid(n) {
  // 标段编号示例：福建省XXXX项目{n}20251103{nn}
  return '福建省XXXX项目' + n + '20251103' + String(n).padStart(2, '0');
}

const creators = ['系统管理员', '张监管', '李监管', '王审核', '赵录入', '陈管理'];

const projectList = projectOrder.map((n) => ({
  name: '福建省XXXX项目' + n,
  bid: makeBid(n),
  bought: '未购买',
  policy: '-',
  source: '监管部门同步',
  creator: creators[n % creators.length],
  createTime:
    '2026-05-' +
    String((n % 27) + 1).padStart(2, '0') +
    ' ' +
    (n % 2 ? '09' : '14') +
    ':' +
    String((n * 7) % 60).padStart(2, '0') +
    ':' +
    String((n * 13) % 60).padStart(2, '0')
}));

/* ========== 状态 ========== */
const state = {
  data: projectList.slice(),
  filtered: projectList.slice(),
  page: 1,
  pageSize: 10,
  sortKey: null,
  sortDir: null // 'asc' | 'desc'
};

/* ========== 渲染表格 ========== */
function renderTable() {
  const tbody = document.getElementById('project-tbody');
  if (!tbody) return;
  const total = document.getElementById('total-count');
  const start = (state.page - 1) * state.pageSize;
  const slice = state.filtered.slice(start, start + state.pageSize);
  total.textContent = state.filtered.length;

  if (slice.length === 0) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="9">暂无匹配数据</td></tr>';
    renderPager();
    return;
  }

  tbody.innerHTML = slice
    .map(
      (row, idx) => `
        <tr>
          <td class="td-check"><label class="th-check-box"><input type="checkbox" class="row-check" data-idx="${start + idx}" /><span class="th-check-mark"></span></label></td>
          <td class="col-name" title="${row.name}">${row.name}</td>
          <td class="col-bid" title="${row.bid}">${row.bid}</td>
          <td class="col-bought">${
            row.bought === '已购买'
              ? '<span class="buy-tag buy-yes">已购买</span>'
              : '<span class="buy-tag buy-no">未购买</span>'
          }</td>
          <td class="col-policy">${row.policy || '-'}</td>
          <td>${row.source}</td>
          <td>${row.creator}</td>
          <td class="col-time">${row.createTime}</td>
          <td><button class="btn-view" data-act="view" data-idx="${start + idx}">查看详情</button></td>
        </tr>
      `
    )
    .join('');

  renderPager();
}

/* ========== 分页器 ========== */
function renderPager() {
  const totalPages = Math.max(1, Math.ceil(state.filtered.length / state.pageSize));
  if (state.page > totalPages) state.page = totalPages;
  const nums = document.getElementById('pg-nums');
  const prev = document.getElementById('pg-prev');
  const next = document.getElementById('pg-next');
  const jump = document.getElementById('pg-jump');

  prev.disabled = state.page <= 1;
  next.disabled = state.page >= totalPages;

  // 渲染页码：超过 4 个时省略中间
  let pages = [];
  if (totalPages <= 4) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (state.page > 3) pages.push('…');
    for (let i = Math.max(2, state.page - 1); i <= Math.min(totalPages - 1, state.page + 1); i++) pages.push(i);
    if (state.page < totalPages - 2) pages.push('…');
    pages.push(totalPages);
  }

  nums.innerHTML = pages
    .map((p) =>
      p === '…'
        ? '<span class="pg-ellipsis">…</span>'
        : `<button class="pg-num${p === state.page ? ' active' : ''}" data-page="${p}">${p}</button>`
    )
    .join('');

  if (jump) jump.value = state.page;
}

/* ========== 筛选 ========== */
function applyFilter() {
  const name = (document.getElementById('f-name').value || '').trim();
  const bid = (document.getElementById('f-bid').value || '').trim();
  const source = document.getElementById('f-source').value;

  state.filtered = state.data.filter((row) => {
    if (name && row.name.indexOf(name) === -1) return false;
    if (bid && row.bid.indexOf(bid) === -1) return false;
    if (source && row.source !== source) return false;
    return true;
  });

  // 维持当前排序
  if (state.sortKey) applySort();
  state.page = 1;
  renderTable();
}

function resetFilter() {
  document.getElementById('f-name').value = '';
  document.getElementById('f-bid').value = '';
  document.getElementById('f-source').value = '';
  state.filtered = state.data.slice();
  state.sortKey = null;
  state.sortDir = null;
  document.querySelectorAll('.th-sort').forEach((th) => th.classList.remove('asc', 'desc'));
  state.page = 1;
  renderTable();
}

/* ========== 排序 ========== */
function applySort() {
  const key = state.sortKey;
  const dir = state.sortDir === 'asc' ? 1 : -1;
  state.filtered.sort((a, b) => {
    const va = (a[key] || '').toString();
    const vb = (b[key] || '').toString();
    // 数字开头的按数字比较，否则按字符串
    const na = parseInt(va, 10);
    const nb = parseInt(vb, 10);
    if (!isNaN(na) && !isNaN(nb) && /^\d+/.test(va) && /^\d+/.test(vb)) {
      return (na - nb) * dir;
    }
    return va.localeCompare(vb, 'zh-CN') * dir;
  });
}

function handleSort(e) {
  const th = e.target.closest('.th-sort');
  if (!th) return;
  const key = th.dataset.sort;
  if (state.sortKey === key) {
    state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
  } else {
    state.sortKey = key;
    state.sortDir = 'asc';
  }
  document.querySelectorAll('.th-sort').forEach((el) => el.classList.remove('asc', 'desc'));
  th.classList.add(state.sortDir);

  // 重新基于当前筛选结果排序
  const name = (document.getElementById('f-name').value || '').trim();
  const bid = (document.getElementById('f-bid').value || '').trim();
  const source = document.getElementById('f-source').value;
  state.filtered = state.data.filter((row) => {
    if (name && row.name.indexOf(name) === -1) return false;
    if (bid && row.bid.indexOf(bid) === -1) return false;
    if (source && row.source !== source) return false;
    return true;
  });
  applySort();
  state.page = 1;
  renderTable();
}

/* ========== 操作处理 ========== */
function handleAction(e) {
  const view = e.target.closest('[data-act="view"]');
  if (!view) return;
  const idx = +view.dataset.idx;
  const row = state.filtered[idx] || state.data[idx];
  if (row) alert(`查看详情：${row.name}（${row.bid}）`);
}

/* ========== 侧边栏菜单 -> 页面映射 ========== */
const menuPageMap = {
  product: 'admin.html',
  project: 'project.html',
  stat: 'stats.html',
  'dept-user': 'dept-user.html'
};

/* 面包屑：key -> 完整路径 */
const breadcrumbMap = {
  unit: '监管菜单 / 施工单位管理',
  org: '监管菜单 / 金融机构管理',
  product: '监管菜单 / 金融产品管理',
  project: '监管菜单 / 项目管理',
  guarantee: '监管菜单 / 保函管理',
  stat: '监管菜单 / 数据统计',
  ops: '运营管理',
  portal: '运营管理 / 门户管理',
  carousel: '运营管理 / 门户管理 / 轮播图管理',
  publish: '运营管理 / 门户管理 / 发布内容管理',
  verify: '运营管理 / 门户管理 / 保函验真',
  system: '运营管理 / 系统管理',
  log: '运营管理 / 系统管理 / 操作日志',
  role: '运营管理 / 系统管理 / 角色管理',
  'dept-user': '运营管理 / 系统管理 / 部门与人员管理',
  oversight: '监管菜单'
};

function renderBreadcrumb(path) {
  const bar = document.querySelector('.breadcrumb-bar');
  if (!bar) return;
  const parts = path.split('/').map((s) => s.trim());
  const html = parts
    .map((p, idx) => {
      const isLast = idx === parts.length - 1;
      const cls = isLast ? 'crumb current' : 'crumb';
      const sep = isLast ? '' : '<span class="crumb-sep">/</span>';
      return `<span class="${cls}">${p}</span>${sep}`;
    })
    .join('');
  bar.innerHTML = html;
}

/* ========== 全选 / 反选 ========== */
function handleCheckAll() {
  const all = document.getElementById('check-all');
  if (!all) return;
  all.addEventListener('change', () => {
    document.querySelectorAll('.row-check').forEach((cb) => {
      cb.checked = all.checked;
    });
  });
}

/* ========== 初始化 ========== */
document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('project-tbody')) return;

  renderTable();

  document.getElementById('btn-search').addEventListener('click', applyFilter);
  document.getElementById('btn-reset').addEventListener('click', resetFilter);
  document.getElementById('btn-import').addEventListener('click', () => {
    alert('导入项目（演示占位）');
  });
  document.getElementById('btn-col-settings').addEventListener('click', () => alert('列设置（演示占位）'));
  document.getElementById('btn-col-settings-2').addEventListener('click', () => alert('列设置（演示占位）'));

  ['f-name', 'f-bid'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('keydown', (e) => { if (e.key === 'Enter') applyFilter(); });
  });

  document.getElementById('data-table').addEventListener('click', (e) => {
    handleAction(e);
    handleSort(e);
  });

  // 分页
  document.getElementById('project-pager').addEventListener('click', (e) => {
    const numBtn = e.target.closest('.pg-num');
    if (numBtn) {
      state.page = +numBtn.dataset.page;
      renderTable();
      return;
    }
    if (e.target.id === 'pg-prev' && state.page > 1) {
      state.page--;
      renderTable();
    } else if (e.target.id === 'pg-next') {
      const totalPages = Math.ceil(state.filtered.length / state.pageSize);
      if (state.page < totalPages) {
        state.page++;
        renderTable();
      }
    }
  });

  document.getElementById('pg-jump').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const p = parseInt(e.target.value, 10);
      const totalPages = Math.ceil(state.filtered.length / state.pageSize);
      if (p >= 1 && p <= totalPages) {
        state.page = p;
        renderTable();
      }
    }
  });

  handleCheckAll();

  // 侧边栏：菜单项点击切换激活态并跳转对应页面
  document.querySelectorAll('.sidebar-menu .menu-item').forEach((item) => {
    item.addEventListener('click', () => {
      const key = item.dataset.key;
      // has-sub 父节点：仅折叠/展开，不跳转
      if (item.classList.contains('has-sub')) {
        item.classList.toggle('open');
        return;
      }
      // 叶子节点：设激活态、更新面包屑、跳转
      document.querySelectorAll('.sidebar-menu .menu-item').forEach((i) => i.classList.remove('active'));
      item.classList.add('active');
      if (key && breadcrumbMap[key]) renderBreadcrumb(breadcrumbMap[key]);
      const target = menuPageMap[key];
      if (target && !location.pathname.endsWith(target)) {
        window.location.href = target;
      }
    });
  });
  });

  // 侧边栏：折叠按钮
  const layout = document.querySelector('.admin-layout');
  const collapseBtn = document.getElementById('collapse-btn');
  if (collapseBtn && layout) {
    collapseBtn.addEventListener('click', () => layout.classList.toggle('collapsed'));
  }

  // 侧边栏：标题折叠 caret 方向切换
  const caretToggle = document.getElementById('caret-toggle');
  if (caretToggle) {
    caretToggle.addEventListener('click', () => {
      caretToggle.textContent = caretToggle.textContent === '▲' ? '▼' : '▲';
    });
  }
});
