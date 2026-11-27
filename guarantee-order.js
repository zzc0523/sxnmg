/* ========== 模拟数据 ========== */
const orderList = [
  {
    applyNo: 'WG202605141566',
    orderNo: 'WG202605141566',
    policyNo: '12345677',
    project: '福建省XXXX项目9',
    dept: '西安市住建局',
    institution: '中国大地保险',
    unit: '福建招银金投科技有限公司',
    premium: '50',
    submitTime: '2026-05-14 16:20:31',
    issueTime: '2026-05-14 16:25:12',
    status: '已完成'
  },
  {
    applyNo: 'WG202605091023',
    orderNo: 'WG202605091023',
    policyNo: 'tn0123456',
    project: '福建省XXXX项目8',
    dept: '延安市住建局',
    institution: '中国大地保险',
    unit: '福建招银金投科技有限公司',
    premium: '200',
    submitTime: '2026-05-09 11:08:45',
    issueTime: '2026-05-09 11:12:20',
    status: '已完成'
  }
];

const state = {
  data: orderList.slice(),
  filtered: orderList.slice(),
  page: 1,
  pageSize: 10,
  sortKey: null,
  sortDir: null,
  advancedOpen: false
};

/* ========== 渲染表格 ========== */
function renderTable() {
  const tbody = document.getElementById('order-tbody');
  if (!tbody) return;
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
          <td>${row.applyNo}</td>
          <td>${row.orderNo}</td>
          <td>${row.policyNo}</td>
          <td class="col-ellipsis" title="${row.project}">${row.project}</td>
          <td class="col-ellipsis" title="${row.institution}">${row.institution}</td>
          <td class="col-ellipsis" title="${row.unit}">${row.unit}</td>
          <td>${row.premium}</td>
          <td>${row.submitTime}</td>
          <td>${row.issueTime}</td>
          <td>${row.status}</td>
          <td>${row.dept}</td>
          <td class="col-actions">
            <button class="btn-view" data-act="detail" data-idx="${start + idx}">查看详情</button>
            <span class="act-link" data-act="claim" data-idx="${start + idx}">索赔</span>
            <span class="act-link" data-act="download" data-idx="${start + idx}">下载保函</span>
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
  const status = document.getElementById('f-status').value;
  state.filtered = state.data.filter(
    (row) =>
      (!project || row.project.indexOf(project) !== -1) &&
      (!unit || row.unit.indexOf(unit) !== -1) &&
      (!policy || row.policyNo.indexOf(policy) !== -1) &&
      (!status || row.status === status)
  );
  if (state.sortKey) applySort();
  state.page = 1;
  renderTable();
}

function resetFilter() {
  ['f-project', 'f-unit', 'f-policy', 'f-status'].forEach((id) => {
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
  const messages = {
    detail: '查看详情（演示占位）\n保单号：' + row.policyNo,
    claim: '索赔（演示占位）\n订单号：' + row.orderNo,
    download: '下载保函（演示占位）\n保单号：' + row.policyNo
  };
  alert(messages[btn.dataset.act]);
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

  const expandBtn = document.getElementById('btn-expand');
  const advanced = document.getElementById('filter-advanced');
  expandBtn.addEventListener('click', () => {
    state.advancedOpen = !state.advancedOpen;
    advanced.hidden = !state.advancedOpen;
    expandBtn.classList.toggle('open', state.advancedOpen);
    document.getElementById('expand-text').textContent = state.advancedOpen ? '收起' : '展开';
  });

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
