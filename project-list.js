/* ========== 模拟数据：32 条项目记录（字段与项目信息表单一致） ========== */
const projectOrder = [13, 1, 18, 28, 20, 24, 11, 27, 19, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 17, 21, 22, 23, 25, 26, 29, 30, 31, 32];

const depts = ['延安市住建局', '西安市住建局', '延安市交通局', '延安市水利局'];
const categories = ['住建', '交通', '水利', '市政'];
const statuses = ['施工', '完工', '未开工', '停工'];
const constructUnits = ['陕西建工集团有限公司', '西安市XX建设公司', '陕西中建工程有限公司'];
const districts = ['宝塔区', '安塞区', '延长县', '甘泉县'];
const tenders = ['延安市城投集团有限公司', '延安市住房和城乡建设局', '延安市交通投资集团'];
const creators = ['系统管理员', '张监管', '李监管', '王审核'];
const constructCodes = ['916100002205XXXXXC', '91610100MA6X8XX2XK', '91610000MA6X8XX03D'];
const constructLegals = ['张义光', '张建国', '陈建平'];
const constructIdcards = ['610000196503112233', '110102197810272321', '610000197409086654'];

const projectList = projectOrder.map((n) => ({
  id: n,
  name: '陕西省XXXX项目' + n,
  code: 'XM2026' + String(n).padStart(4, '0'),
  sectionName: '陕西省XXXX项目' + n + '施工标段',
  sectionCode: 'BD2026' + String(n).padStart(4, '0'),
  tender: tenders[n % tenders.length],
  contractCode: 'HT2026' + String(n).padStart(4, '0'),
  license: '建字第6106002025' + String(n).padStart(4, '0') + '号',
  licenseDate: '2026-01-' + String((n % 27) + 1).padStart(2, '0'),
  licenseExpire: String(2028 + (n % 3)) + '-12-31',
  dept: depts[n % depts.length],
  address: '陕西省延安市' + districts[n % districts.length] + 'XXXX路' + n + '号',
  category: categories[n % categories.length],
  duration: 180 + n * 15,
  status: statuses[n % statuses.length],
  price: ((500 + n * 37) * 10000).toFixed(2),
  constructUnit: constructUnits[n % constructUnits.length],
  constructCode: constructCodes[n % constructCodes.length],
  constructLegal: constructLegals[n % constructLegals.length],
  constructIdcard: constructIdcards[n % constructIdcards.length],
  planStart: '2026-03-' + String((n % 27) + 1).padStart(2, '0'),
  actualStart: '2026-03-' + String(((n + 2) % 27) + 1).padStart(2, '0'),
  planEnd: '2026-12-' + String((n % 27) + 1).padStart(2, '0'),
  actualEnd: n % 3 === 0 ? '2026-11-' + String(((n + 3) % 27) + 1).padStart(2, '0') : '',
  creator: creators[n % creators.length],
  createTime:
    '2026-05-' +
    String((n % 27) + 1).padStart(2, '0') +
    ' ' +
    (n % 2 ? '09' : '14') +
    ':' +
    String((n * 7) % 60).padStart(2, '0') +
    ':' +
    String((n * 13) % 60).padStart(2, '0'),
  remark: n % 2 ? '无' : '该项目纳入年度重点监管台账。'
}));

/* ========== 状态 ========== */
const state = {
  data: projectList.slice(),
  filtered: projectList.slice(),
  page: 1,
  pageSize: 10,
  sortKey: null,
  sortDir: null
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
    tbody.innerHTML = '<tr class="empty-row"><td colspan="18">暂无匹配数据</td></tr>';
    renderPager();
    return;
  }

  tbody.innerHTML = slice
    .map(
      (row, idx) => `
        <tr>
          <td class="td-check"><label class="th-check-box"><input type="checkbox" class="row-check" data-idx="${start + idx}" /><span class="th-check-mark"></span></label></td>
          <td class="col-name" title="${row.name}">${row.name}</td>
          <td>${row.code}</td>
          <td class="col-address" title="${row.sectionName}">${row.sectionName}</td>
          <td>${row.sectionCode}</td>
          <td title="${row.tender}">${row.tender}</td>
          <td>${row.dept}</td>
          <td class="col-address" title="${row.address}">${row.address}</td>
          <td>${row.category}</td>
          <td>${row.duration}</td>
          <td>${row.planStart}</td>
          <td>${row.planEnd}</td>
          <td>${row.status}</td>
          <td>${row.price}</td>
          <td>${row.contractCode}</td>
          <td title="${row.constructUnit}">${row.constructUnit}</td>
          <td class="col-time">${row.createTime}</td>
          <td class="col-actions">
            <button class="btn-view" data-act="detail" data-idx="${start + idx}">查看详情</button>
            <span class="act-link" data-act="edit" data-idx="${start + idx}">编辑</span>
          </td>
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
function getFilterValues() {
  return {
    name: (document.getElementById('f-name').value || '').trim(),
    code: (document.getElementById('f-code').value || '').trim(),
    sectionName: (document.getElementById('f-section-name').value || '').trim(),
    sectionCode: (document.getElementById('f-section-code').value || '').trim(),
    tender: (document.getElementById('f-tender').value || '').trim(),
    contractCode: (document.getElementById('f-contract-code').value || '').trim(),
    license: (document.getElementById('f-license').value || '').trim(),
    dept: document.getElementById('f-dept').value,
    category: document.getElementById('f-category').value,
    status: document.getElementById('f-status').value,
    construct: (document.getElementById('f-construct').value || '').trim(),
    planStart: document.getElementById('f-plan-start').value,
    planEnd: document.getElementById('f-plan-end').value
  };
}

function applyFilter() {
  const f = getFilterValues();
  state.filtered = state.data.filter((row) => {
    if (f.name && row.name.indexOf(f.name) === -1) return false;
    if (f.code && row.code.indexOf(f.code) === -1) return false;
    if (f.sectionName && row.sectionName.indexOf(f.sectionName) === -1) return false;
    if (f.sectionCode && row.sectionCode.indexOf(f.sectionCode) === -1) return false;
    if (f.tender && row.tender.indexOf(f.tender) === -1) return false;
    if (f.contractCode && row.contractCode.indexOf(f.contractCode) === -1) return false;
    if (f.license && row.license.indexOf(f.license) === -1) return false;
    if (f.dept && row.dept !== f.dept) return false;
    if (f.category && row.category !== f.category) return false;
    if (f.status && row.status !== f.status) return false;
    if (f.construct && row.constructUnit.indexOf(f.construct) === -1) return false;
    if (f.planStart && row.planStart < f.planStart) return false;
    if (f.planEnd && row.planEnd > f.planEnd) return false;
    return true;
  });
  if (state.sortKey) applySort();
  state.page = 1;
  renderTable();
}

function resetFilter() {
  ['f-name', 'f-code', 'f-section-name', 'f-section-code', 'f-tender', 'f-contract-code', 'f-license', 'f-dept', 'f-category', 'f-status', 'f-construct', 'f-plan-start', 'f-plan-end'].forEach((id) => {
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

/* ========== 项目详情弹窗 ========== */
const detailModal = document.getElementById('detail-modal');
const detailFields = [
  ['工程项目名称', 'name'],
  ['项目编号', 'code'],
  ['项目分类', 'category'],
  ['招标人名称', 'tender'],
  ['标段名称', 'sectionName'],
  ['标段编号', 'sectionCode'],
  ['监管行业部门', 'dept'],
  ['施工许可证号', 'license'],
  ['施工许可证发证日期', 'licenseDate'],
  ['施工许可证许可有效期限', 'licenseExpire'],
  ['建设地址', 'address'],
  ['施工合同编号', 'contractCode'],
  ['施工合同额（元）', 'price'],
  ['合同工期（天）', 'duration'],
  ['计划开工日期', 'planStart'],
  ['计划完工日期', 'planEnd'],
  ['项目状态', 'status'],
  ['施工(总承包)单位', 'constructUnit'],
  ['施工(总承包)单位统一社会信用代码', 'constructCode'],
  ['施工(总承包)法定代表人', 'constructLegal'],
  ['施工(总承包)法定代表人身份证号', 'constructIdcard'],
  ['工程备注', 'remark']
];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function formatDetailValue(key, row) {
  const val = row[key];
  if (val == null || val === '') return '-';
  if (key === 'price') {
    return Number(val).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return escapeHtml(val);
}

function openDetail(row) {
  document.getElementById('detail-title').textContent = '项目详情 - ' + row.name;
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

/* ========== 操作列：查看详情 / 编辑 ========== */
function handleAction(e) {
  const detail = e.target.closest('[data-act="detail"]');
  const edit = e.target.closest('[data-act="edit"]');
  const action = detail || edit;
  if (!action) return;
  const idx = +action.dataset.idx;
  const row = state.filtered[idx] || state.data[idx];
  if (!row) return;
  if (detail) {
    openDetail(row);
    return;
  }
  window.location.href = '项目信息.html?mode=edit&id=' + encodeURIComponent(row.id) + '&name=' + encodeURIComponent(row.name);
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

/* 面包屑：key -> 完整路径 */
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
  const parts = path.split('/').map((s) => s.trim());
  bar.innerHTML = parts
    .map((p, idx) => {
      const isLast = idx === parts.length - 1;
      const cls = isLast ? 'crumb current' : 'crumb';
      const sep = isLast ? '' : '<span class="crumb-sep">/</span>';
      return `<span class="${cls}">${p}</span>${sep}`;
    })
    .join('');
}

/* ========== 初始化 ========== */
document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('project-tbody')) return;

  renderTable();

  document.getElementById('btn-add').addEventListener('click', () => {
    window.location.href = '项目信息.html?mode=add';
  });
  document.getElementById('btn-search').addEventListener('click', applyFilter);
  document.getElementById('btn-reset').addEventListener('click', resetFilter);
  document.getElementById('btn-col-settings').addEventListener('click', () => alert('列设置（演示占位）'));
  document.getElementById('btn-col-settings-2').addEventListener('click', () => alert('列设置（演示占位）'));

  document.getElementById('detail-close').addEventListener('click', closeDetail);
  document.getElementById('detail-close-btn').addEventListener('click', closeDetail);
  detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) closeDetail();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !detailModal.hidden) closeDetail();
  });

  ['f-name', 'f-code', 'f-section-name', 'f-section-code', 'f-tender', 'f-contract-code', 'f-license', 'f-construct'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('keydown', (e) => { if (e.key === 'Enter') applyFilter(); });
  });

  document.getElementById('data-table').addEventListener('click', (e) => {
    handleAction(e);
    handleSort(e);
  });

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