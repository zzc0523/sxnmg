/* ========== 模拟数据 ========== */
const depositList = [
  {
    applyNo: '20259488710599400705',
    projectName: '福建省XXXX项目9',
    dept: '延安市住建局',
    unit: '福建招银金投科技有限公司',
    creditCode: '91350100MA2XXXX11A',
    address: '福州市鼓楼区中心大厦B座24楼',
    status: 2,
    rate: '0.5',
    amount: '80'
  },
  {
    applyNo: '2025948474727122433',
    projectName: '福建省XXXX项目8',
    dept: '西安市住建局',
    unit: '福建招银金投科技有限公司',
    creditCode: '91350100MA2XXXX11A',
    address: '福州市鼓楼区中心大厦B座23楼',
    status: 2,
    rate: '0.5',
    amount: '500000'
  },
  {
    applyNo: '205483339171265661',
    projectName: '福建省XXXX项目5',
    dept: '延安市交通局',
    unit: '福建招银金投科技有限公司',
    creditCode: '91350100MA2XXXX11A',
    address: '福州市鼓楼区中心大厦B座20楼',
    status: 2,
    rate: '0.5',
    amount: '500'
  },
  {
    applyNo: '2125867691037185969',
    projectName: '福建省XXXX项目13',
    dept: '延安市水利局',
    unit: '福建招银金投科技有限公司',
    creditCode: '91350100MA2XXXX11A',
    address: '福州市鼓楼区中心大厦B座28楼',
    status: 1,
    rate: '',
    amount: ''
  }
];

const state = {
  data: depositList.slice(),
  filtered: depositList.slice(),
  page: 1,
  pageSize: 10,
  sortKey: null,
  sortDir: null
};

/* ========== 渲染表格 ========== */
function renderTable() {
  const tbody = document.getElementById('deposit-tbody');
  if (!tbody) return;
  document.getElementById('total-count').textContent = state.filtered.length;
  const start = (state.page - 1) * state.pageSize;
  const slice = state.filtered.slice(start, start + state.pageSize);

  if (!slice.length) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="10">暂无匹配数据</td></tr>';
    renderPager();
    return;
  }

  tbody.innerHTML = slice
    .map(
      (row, idx) => `
        <tr>
          <td class="td-check"><label class="th-check-box"><input type="checkbox" class="row-check" /><span class="th-check-mark"></span></label></td>
          <td>${row.applyNo}</td>
          <td class="col-ellipsis" title="${row.projectName}">${row.projectName}</td>
          <td>${row.dept}</td>
          <td class="col-ellipsis" title="${row.unit}">${row.unit}</td>
          <td class="col-ellipsis" title="${row.address}">${row.address}</td>
          <td>${row.status === 1 ? '待核定' : '已核定'}</td>
          <td>${row.rate}</td>
          <td>${row.amount}</td>
          <td class="col-actions">
            <button class="btn-view" data-act="detail" data-idx="${start + idx}">查看详情</button>
            ${row.status === 1 ? `<button class="btn-link" data-act="assess" data-idx="${start + idx}">核定</button>` : ''}
          </td>
        </tr>`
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
  nums.innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1)
    .map((p) => `<button class="pg-num${p === state.page ? ' active' : ''}" data-page="${p}">${p}</button>`)
    .join('');
  jump.value = state.page;
}

/* ========== 筛选 ========== */
function applyFilter() {
  const unit = (document.getElementById('f-unit').value || '').trim();
  const code = (document.getElementById('f-code').value || '').trim();
  state.filtered = state.data.filter(
    (row) => (!unit || row.unit.indexOf(unit) !== -1) && (!code || row.creditCode.indexOf(code) !== -1)
  );
  if (state.sortKey) applySort();
  state.page = 1;
  renderTable();
}

function resetFilter() {
  document.getElementById('f-unit').value = '';
  document.getElementById('f-code').value = '';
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
    const na = parseFloat(va);
    const nb = parseFloat(vb);
    if (!isNaN(na) && !isNaN(nb) && /^\d/.test(va) && /^\d/.test(vb)) return (na - nb) * dir;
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
  applyFilter();
}

/* ========== 操作 ========== */
function handleAction(e) {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const row = state.filtered[+btn.dataset.idx];
  if (!row) return;
  if (btn.dataset.act === 'detail') {
    alert('查看详情（演示占位）\n申报编号：' + row.applyNo);
  } else if (btn.dataset.act === 'assess') {
    alert('核定保证金（演示占位）\n项目名称：' + row.projectName);
  }
}

/* ========== 侧边栏菜单 -> 页面映射 ========== */
const menuPageMap = {
  product: '金融产品管理.html',
  project: '项目列表.html',
  stat: '数据统计.html',
  'dept-user': '部门与人员管理.html',
  'deposit-assess': '保证金核定.html',
  'guarantee-order': '保函订单管理.html',
  'guarantee-expire': '到期提醒.html',
  'guarantee-delay': '延期管理.html',
  'guarantee-claim': '理赔管理.html'
};

const breadcrumbMap = {
  unit: '监管菜单 / 施工单位管理',
  org: '监管菜单 / 金融机构管理',
  product: '监管菜单 / 金融产品管理',
  project: '监管菜单 / 项目管理',
  guarantee: '监管菜单 / 保函管理',
  'deposit-assess': '监管菜单 / 保函管理 / 保证金核定',
  'guarantee-order': '监管菜单 / 保函管理 / 保函订单管理',
  'guarantee-expire': '监管菜单 / 保函管理 / 到期提醒',
  'guarantee-delay': '监管菜单 / 保函管理 / 延期管理',
  'guarantee-claim': '监管菜单 / 保函管理 / 理赔管理',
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
  bar.innerHTML = path
    .split('/')
    .map((s, idx, arr) => {
      const isLast = idx === arr.length - 1;
      return `<span class="${isLast ? 'crumb current' : 'crumb'}">${s.trim()}</span>${isLast ? '' : '<span class="crumb-sep">/</span>'}`;
    })
    .join('');
}

/* ========== 初始化 ========== */
document.addEventListener('DOMContentLoaded', () => {
  renderTable();

  document.getElementById('btn-search').addEventListener('click', applyFilter);
  document.getElementById('btn-reset').addEventListener('click', resetFilter);
  document.getElementById('btn-settings').addEventListener('click', () => alert('列设置（演示占位）'));
  ['f-unit', 'f-code'].forEach((id) => {
    document.getElementById(id).addEventListener('keydown', (e) => {
      if (e.key === 'Enter') applyFilter();
    });
  });

  document.getElementById('data-table').addEventListener('click', (e) => {
    handleAction(e);
    handleSort(e);
  });

  document.getElementById('deposit-pager').addEventListener('click', (e) => {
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
    if (e.key !== 'Enter') return;
    const p = parseInt(e.target.value, 10);
    const totalPages = Math.ceil(state.filtered.length / state.pageSize);
    if (p >= 1 && p <= totalPages) {
      state.page = p;
      renderTable();
    }
  });

  const all = document.getElementById('check-all');
  if (all) {
    all.addEventListener('change', () => {
      document.querySelectorAll('.row-check').forEach((cb) => { cb.checked = all.checked; });
    });
  }

  document.querySelectorAll('.sidebar-menu .menu-item').forEach((item) => {
    item.addEventListener('click', () => {
      const key = item.dataset.key;
      if (item.classList.contains('has-sub')) {
        item.classList.toggle('open');
        return;
      }
      document.querySelectorAll('.sidebar-menu .menu-item').forEach((i) => i.classList.remove('active'));
      item.classList.add('active');
      if (key && breadcrumbMap[key]) renderBreadcrumb(breadcrumbMap[key]);
      const target = menuPageMap[key];
      if (target && !decodeURIComponent(location.pathname).endsWith(target)) {
        window.location.href = target;
      }
    });
  });

  const layout = document.querySelector('.admin-layout');
  const collapseBtn = document.getElementById('collapse-btn');
  if (collapseBtn && layout) {
    collapseBtn.addEventListener('click', () => layout.classList.toggle('collapsed'));
  }

  const caretToggle = document.getElementById('caret-toggle');
  if (caretToggle) {
    caretToggle.addEventListener('click', () => {
      caretToggle.textContent = caretToggle.textContent === '▲' ? '▼' : '▲';
    });
  }
});
