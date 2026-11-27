/* ========== 单位选择弹窗 ========== */
const unitData = {
  construct: [
    { name: '陕西建工集团有限公司', code: '916100002205XXXXXC', legal: '张义光', idcard: '610000196503112233' },
    { name: '西安市XX建设公司', code: '91610100MA6X8XX2XK', legal: '张建国', idcard: '110102197810272321' },
    { name: '陕西中建工程有限公司', code: '91610000MA6X8XX03D', legal: '陈建平', idcard: '610000197409086654' }
  ]
};

let currentPick = null;
let defaultDeptId = null;
let selectedDeptId = null;

/* ========== 监管行业部门选择（复用部门与人员管理组织树） ========== */
function resolveDefaultDept() {
  if (typeof departments === 'undefined') return;
  const dept = departments.find((d) => d.name === '延安市住建局');
  defaultDeptId = dept ? dept.id : null;
  selectedDeptId = defaultDeptId;
}

function openDeptModal() {
  if (typeof departments === 'undefined' || typeof renderDeptTree !== 'function') {
    alert('组织树数据未加载，请刷新页面重试');
    return;
  }
  renderDeptTree(document.getElementById('dept-tree'), { selectedId: selectedDeptId, showCheck: false });
  document.getElementById('dept-modal-search').value = '';
  document.getElementById('dept-modal').hidden = false;
  bindDeptPickerEvents();
}

function closeDeptModal() {
  document.getElementById('dept-modal').hidden = true;
}

function selectDeptRow(row) {
  document.querySelectorAll('#dept-tree .tree-row').forEach((r) => r.classList.remove('active'));
  row.classList.add('active');
  selectedDeptId = +row.dataset.dept;
}

function confirmDept() {
  if (selectedDeptId == null) {
    alert('请先选择一个监管行业部门');
    return;
  }
  const dept = departments.find((d) => d.id === selectedDeptId);
  if (!dept) return;
  document.getElementById('pf-reg-dept').value = dept.name;
  closeDeptModal();
}

function bindDeptPickerEvents() {
  const tree = document.getElementById('dept-tree');
  tree.querySelectorAll('.tree-row').forEach((row) => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('.tree-toggle')) return;
      selectDeptRow(row);
    });
  });
  tree.querySelectorAll('.tree-toggle').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const li = btn.closest('.tree-node');
      const sub = li.querySelector(':scope > .tree-children');
      if (!sub) return;
      const willOpen = sub.hidden;
      sub.hidden = !willOpen;
      btn.textContent = willOpen ? '−' : '+';
    });
  });
}

function openUnitModal(type) {
  currentPick = type;
  document.getElementById('modal-title').textContent = '选择施工(总承包)单位';
  document.getElementById('modal-search').value = '';
  renderUnitList('');
  document.getElementById('unit-modal').hidden = false;
}

function closeUnitModal() {
  document.getElementById('unit-modal').hidden = true;
  currentPick = null;
}

function fillUnit(unit) {
  const prefix = currentPick;
  document.querySelector(`[data-pick="${prefix}"]`).value = unit.name;
  document.querySelector(`[data-fill="${prefix}-code"]`).value = unit.code;
  document.querySelector(`[data-fill="${prefix}-legal"]`).value = unit.legal;
  document.querySelector(`[data-fill="${prefix}-idcard"]`).value = unit.idcard;
  closeUnitModal();
}

function renderUnitList(keyword) {
  const list = document.getElementById('modal-list');
  const kw = (keyword || '').trim();
  const rows = (unitData[currentPick] || []).filter((u) => !kw || u.name.indexOf(kw) !== -1);
  list.innerHTML = rows.length
    ? rows
        .map(
          (u, i) =>
            `<li data-idx="${i}" title="统一社会信用代码：${u.code}">${u.name}</li>`
        )
        .join('')
    : '<li class="empty">暂无匹配单位</li>';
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
  if (!document.getElementById('project-form')) return;

  resolveDefaultDept();

  // 新增 / 编辑态：由列表页跳转时通过 URL 参数携带
  const params = new URLSearchParams(location.search);
  const isEdit = params.get('mode') === 'edit';
  const editName = params.get('name');
  document.getElementById('form-title').textContent = isEdit ? '编辑项目' : '新增项目';
  if (isEdit && editName) {
    document.querySelector('.pf-field .pf-input').value = editName;
  }

  document.querySelectorAll('.pf-pick').forEach((el) => {
    el.addEventListener('click', () => openUnitModal(el.dataset.pick));
  });

  document.getElementById('modal-close').addEventListener('click', closeUnitModal);
  document.getElementById('unit-modal').addEventListener('click', (e) => {
    if (e.target.id === 'unit-modal') closeUnitModal();
  });
  document.getElementById('modal-search').addEventListener('input', (e) => renderUnitList(e.target.value));
  document.getElementById('modal-list').addEventListener('click', (e) => {
    const li = e.target.closest('li[data-idx]');
    if (!li) return;
    const unit = unitData[currentPick][+li.dataset.idx];
    if (unit) fillUnit(unit);
  });

  document.getElementById('pf-reg-dept').addEventListener('click', openDeptModal);
  document.getElementById('dept-modal-close').addEventListener('click', closeDeptModal);
  document.getElementById('dept-modal-cancel').addEventListener('click', closeDeptModal);
  document.getElementById('dept-modal-confirm').addEventListener('click', confirmDept);
  document.getElementById('dept-modal').addEventListener('click', (e) => {
    if (e.target.id === 'dept-modal') closeDeptModal();
  });
  document.getElementById('dept-modal-search').addEventListener('input', (e) => {
    renderDeptTree(document.getElementById('dept-tree'), {
      selectedId: selectedDeptId,
      keyword: e.target.value,
      showCheck: false
    });
    bindDeptPickerEvents();
  });

  document.getElementById('btn-locate').addEventListener('click', () => alert('地图定位（演示占位）'));

  document.getElementById('btn-form-reset').addEventListener('click', () => {
    document.getElementById('project-form').reset();
    selectedDeptId = defaultDeptId;
  });
  document.getElementById('btn-form-save').addEventListener('click', () => alert('项目信息草稿已保存'));
  document.getElementById('btn-form-submit').addEventListener('click', () => alert('项目信息已提交'));

  // 侧边栏：菜单项点击切换激活态并跳转对应页面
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