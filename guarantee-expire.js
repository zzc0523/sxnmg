/* ========== 工具：按本地日期计算到期时间 ========== */
function formatLocalDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(days) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}

function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  return Math.round((target - today) / 86400000);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

/* ========== 模拟订单：offset 为距今天的到期天数 ========== */
const rawOrders = [
  {
    applyNo: 'WG202605141566', orderNo: 'WG202605141566', policyNo: '12345677',
    project: '福建省XXXX项目9', dept: '西安市住建局', institution: '中国大地保险',
    unit: '福建招银金投科技有限公司', issueTime: '2026-05-14 16:25:12',
    status: '已完成', expireOffset: -5
  },
  {
    applyNo: 'WG202605091023', orderNo: 'WG202605091023', policyNo: 'tn0123456',
    project: '福建省XXXX项目8', dept: '延安市住建局', institution: '中国大地保险',
    unit: '福建招银金投科技有限公司', issueTime: '2026-05-09 11:12:20',
    status: '已完成', expireOffset: 0
  },
  {
    applyNo: 'WG202606011208', orderNo: 'WG202606011208', policyNo: 'BH2026060112',
    project: '陕西省XXXX项目13', dept: '延安市住建局', institution: '昊悦担保',
    unit: '陕西建工集团有限公司', issueTime: '2026-06-01 09:30:45',
    status: '已完成', expireOffset: 3
  },
  {
    applyNo: 'WG202606020933', orderNo: 'WG202606020933', policyNo: 'BH2026060209',
    project: '陕西省XXXX项目14', dept: '西安市住建局', institution: '新网银行',
    unit: '西安市XX建设公司', issueTime: '2026-06-02 14:08:16',
    status: '已完成', expireOffset: 12
  },
  {
    applyNo: 'WG202605281746', orderNo: 'WG202605281746', policyNo: 'BH2026052817',
    project: '福建省XXXX项目7', dept: '西安市住建局', institution: '中国大地保险',
    unit: '福建招银金投科技有限公司', issueTime: '2026-05-28 17:46:02',
    status: '已完成', expireOffset: 25
  },
  {
    applyNo: 'WG202606031521', orderNo: 'WG202606031521', policyNo: 'BH2026060315',
    project: '陕西省XXXX项目15', dept: '延安市交通局', institution: '昊悦担保',
    unit: '陕西中建工程有限公司', issueTime: '2026-06-03 15:21:38',
    status: '已完成', expireOffset: 30
  },
  {
    applyNo: 'WG202605301122', orderNo: 'WG202605301122', policyNo: 'BH2026053011',
    project: '福建省XXXX项目6', dept: '延安市住建局', institution: '新网银行',
    unit: '福建招银金投科技有限公司', issueTime: '2026-05-30 11:22:09',
    status: '已完成', expireOffset: 31
  },
  {
    applyNo: 'WG202606050808', orderNo: 'WG202606050808', policyNo: 'BH2026060508',
    project: '陕西省XXXX项目16', dept: '延安市水利局', institution: '昊悦担保',
    unit: '陕西建工集团有限公司', issueTime: '2026-06-05 08:08:55',
    status: '已完成', expireOffset: 60
  }
];

/* 仅保留到期时间 <= 30 天（含已到期）的保函订单 */
const expireList = rawOrders
  .map((row) => {
    const expireDate = formatLocalDate(addDays(row.expireOffset));
    const remainDays = daysUntil(expireDate);
    return {
      ...row,
      expireDate,
      remainDays,
      guaranteeStatus: remainDays < 0 ? '已过期' : '生效中'
    };
  })
  .filter((row) => row.remainDays <= 30);

const state = {
  data: expireList.slice(),
  filtered: expireList.slice(),
  page: 1,
  pageSize: 10,
  sortKey: null,
  sortDir: null
};

/* ========== 保函详情弹窗 ========== */
const detailModal = document.getElementById('detail-modal');
const detailFields = [
  ['投保单号', 'applyNo'],
  ['订单号', 'orderNo'],
  ['保单号', 'policyNo'],
  ['项目名称', 'project'],
  ['承保机构', 'institution'],
  ['施工单位名称', 'unit'],
  ['保函到期时间', 'expireDate'],
  ['剩余天数', 'remainDays'],
  ['保函状态', 'guaranteeStatus'],
  ['订单状态', 'status'],
  ['监管行业部门', 'dept'],
  ['出函时间', 'issueTime']
];

function formatDetailValue(key, row) {
  const val = row[key];
  if (val == null || val === '') return '-';
  if (key === 'remainDays') {
    if (val < 0) return `已过期 ${-val} 天`;
    if (val === 0) return '今日到期';
    return `${val} 天后到期`;
  }
  return escapeHtml(val);
}

function openDetail(row) {
  document.getElementById('detail-title').textContent = '保函详情 - ' + row.policyNo;
  const rows = [];
  for (let i = 0; i < detailFields.length; i += 2) {
    const left = detailFields[i];
    const right = detailFields[i + 1];
    rows.push(
      '<tr>' +
        `<th class="detail-key">${left[0]}</th><td class="detail-val">${formatDetailValue(left[1], row)}</td>` +
        (right
          ? `<th class="detail-key">${right[0]}</th><td class="detail-val">${formatDetailValue(right[1], row)}</td>`
          : '<th></th><td></td>') +
        '</tr>'
    );
  }
  document.getElementById('detail-tbody').innerHTML = rows.join('');
  detailModal.hidden = false;
}

function closeDetail() {
  detailModal.hidden = true;
}

/* ========== 渲染表格 ========== */
function remainTag(days) {
  if (days < 0) return `<span class="days-tag expired">已过期 ${-days} 天</span>`;
  if (days === 0) return '<span class="days-tag today">今日到期</span>';
  return `<span class="days-tag soon">${days} 天后到期</span>`;
}

function renderTable() {
  const tbody = document.getElementById('order-tbody');
  if (!tbody) return;
  document.getElementById('tip-count').textContent = state.data.length;
  document.getElementById('total-count').textContent = state.filtered.length;

  const start = (state.page - 1) * state.pageSize;
  const slice = state.filtered.slice(start, start + state.pageSize);
  if (!slice.length) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="13">暂无匹配数据</td></tr>';
    renderPager();
    return;
  }

  tbody.innerHTML = slice
    .map(
      (row, idx) => `
        <tr>
          <td class="td-check"><label class="th-check-box"><input type="checkbox" class="row-check" /><span class="th-check-mark"></span></label></td>
          <td>${escapeHtml(row.applyNo)}</td>
          <td>${escapeHtml(row.policyNo)}</td>
          <td class="col-ellipsis" title="${escapeHtml(row.project)}">${escapeHtml(row.project)}</td>
          <td class="col-ellipsis" title="${escapeHtml(row.institution)}">${escapeHtml(row.institution)}</td>
          <td class="col-ellipsis" title="${escapeHtml(row.unit)}">${escapeHtml(row.unit)}</td>
          <td>${escapeHtml(row.issueTime)}</td>
          <td>${escapeHtml(row.expireDate)}</td>
          <td>${remainTag(row.remainDays)}</td>
          <td>${escapeHtml(row.guaranteeStatus)}</td>
          <td>${escapeHtml(row.status)}</td>
          <td>${escapeHtml(row.dept)}</td>
          <td class="col-actions">
            <button class="btn-view" data-act="detail" data-idx="${start + idx}">查看详情</button>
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
  const project = (document.getElementById('f-project').value || '').trim();
  const unit = (document.getElementById('f-unit').value || '').trim();
  const policy = (document.getElementById('f-policy').value || '').trim();
  const guaranteeStatus = document.getElementById('f-guarantee-status').value;
  state.filtered = state.data.filter(
    (row) =>
      (!project || row.project.indexOf(project) !== -1) &&
      (!unit || row.unit.indexOf(unit) !== -1) &&
      (!policy || row.policyNo.indexOf(policy) !== -1) &&
      (!guaranteeStatus || row.guaranteeStatus === guaranteeStatus)
  );
  if (state.sortKey) applySort();
  state.page = 1;
  renderTable();
}

function resetFilter() {
  ['f-project', 'f-unit', 'f-policy', 'f-guarantee-status'].forEach((id) => {
    document.getElementById(id).value = '';
  });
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
    if (!isNaN(na) && !isNaN(nb) && /^\d|-/.test(va) && /^\d|-/.test(vb)) return (na - nb) * dir;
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
  openDetail(row);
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

  ['f-project', 'f-unit', 'f-policy'].forEach((id) => {
    document.getElementById(id).addEventListener('keydown', (e) => {
      if (e.key === 'Enter') applyFilter();
    });
  });

  document.getElementById('data-table').addEventListener('click', (e) => {
    handleAction(e);
    handleSort(e);
  });

  document.getElementById('order-pager').addEventListener('click', (e) => {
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

  document.getElementById('detail-close').addEventListener('click', closeDetail);
  document.getElementById('detail-close-btn').addEventListener('click', closeDetail);
  detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) closeDetail();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !detailModal.hidden) closeDetail();
  });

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
