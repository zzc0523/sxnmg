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

/* ========== 部门与人员数据（组织树数据见 departments.js） ========== */
/* 组织层级及父子关系（用于新增/编辑时自动推导） */
const DEPT_LEVELS = ['省', '市', '分组', '区县', '机构', '部门'];
const CHILD_LEVELS = {
  省: ['市'],
  市: ['机构', '分组'],
  分组: ['区县'],
  区县: ['机构'],
  机构: ['部门'],
  部门: []
};
const PARENT_LEVELS = {
  省: [],
  市: ['省'],
  分组: ['市'],
  区县: ['分组'],
  机构: ['市', '区县'],
  部门: ['机构']
};

const PERM_OPTIONS = ['全部数据', '本部门及以下数据', '本人数据'];

const employees = [
  {
    account: 'xian_admin',
    name: '张监管',
    contact: '-',
    deptId: 1,
    status: '正常',
    dimission: '否',
    role: '市级管理员',
    perm: '本部门及以下数据',
    lastLogin: '2026-06-23 17:42:38'
  },
  {
    account: 'super',
    name: '超管',
    contact: '-',
    deptId: 0,
    status: '正常',
    dimission: '否',
    role: '超级管理员',
    perm: '全部数据',
    lastLogin: '2026-07-21 09:38:05'
  }
];

/* ========== 状态 ========== */
const state = {
  selectedDept: 0,
  advancedOpen: false,
  page: 1,
  pageSize: 10
};

/* ========== 渲染表格 ========== */
function renderTable() {
  const tbody = document.getElementById('emp-tbody');
  if (!tbody) return;
  const total = document.getElementById('total-count');
  const filtered = applyAllFilters();
  total.textContent = filtered.length;

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="10">暂无匹配数据</td></tr>';
    renderPager(filtered.length);
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (row) => `
        <tr>
          <td>${row.account || '-'}</td>
          <td>${row.name || '-'}</td>
          <td class="col-contact">${row.contact || '-'}</td>
          <td class="col-dept" title="${getDeptName(row.deptId)}">${getDeptName(row.deptId)}</td>
          <td><span class="tag ${row.status === '正常' ? 'tag-success' : 'tag-danger'}">${row.status}</span></td>
          <td><span class="tag ${row.dimission === '否' ? 'tag-info' : 'tag-warning'}">${row.dimission}</span></td>
          <td><span class="tag tag-role">${row.role}</span></td>
          <td><span class="tag ${permTagClass(row.perm)}">${row.perm}</span></td>
          <td class="col-time">${row.lastLogin}</td>
          <td>
            <div class="col-actions">
              <a class="act-link" data-act="edit" data-id="${row.account}">编辑</a>
              <a class="act-link" data-act="reset-pwd" data-id="${row.account}">重置密码</a>
              <a class="act-link danger" data-act="disable" data-id="${row.account}">禁用</a>
              <a class="act-link danger" data-act="dimission" data-id="${row.account}">离职</a>
            </div>
          </td>
        </tr>
      `
    )
    .join('');

  renderPager(filtered.length);
}

function getDeptName(id) {
  const d = departments.find((x) => x.id === id);
  return d ? d.name : '-';
}

function permTagClass(perm) {
  if (perm === '全部数据') return 'tag-perm-all';
  if (perm === '本部门及以下数据') return 'tag-perm-dept';
  return 'tag-perm-self';
}

function applyAllFilters() {
  const account = (document.getElementById('f-account').value || '').trim();
  const contact = (document.getElementById('f-contact').value || '').trim();
  const name = (document.getElementById('f-name').value || '').trim();
  const role = document.getElementById('f-role').value;
  const status = document.getElementById('f-status').value;
  const perm = document.getElementById('f-perm').value;

  return employees.filter((row) => {
    if (account && row.account.indexOf(account) === -1) return false;
    if (contact && (row.contact || '').indexOf(contact) === -1) return false;
    if (name && row.name.indexOf(name) === -1) return false;
    if (role && row.role !== role) return false;
    if (status && row.status !== status) return false;
    if (perm && row.perm !== perm) return false;
    return true;
  });
}

/* ========== 分页器 ========== */
function renderPager(total) {
  const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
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

/* ========== 部门树交互（复选框 + 折叠 + 选中） ========== */
function bindDeptList() {
  const rows = document.querySelectorAll('#dept-tree .tree-row');
  rows.forEach((row) => {
    row.addEventListener('click', (e) => {
      // 点击复选框/折叠按钮时不触发选中
      if (e.target.closest('.tree-check') || e.target.closest('.tree-toggle')) return;
      rows.forEach((r) => r.classList.remove('active'));
      row.classList.add('active');
      state.selectedDept = +row.dataset.dept;
    });
  });

  document.querySelectorAll('#dept-tree .tree-toggle').forEach((btn) => {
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

/* ========== 部门新增/编辑弹窗（省 / 市 / 区县） ========== */
let deptModalMode = 'add';
let deptModalId = null;

function openDeptModal(mode) {
  const selected = departments.find((d) => d.id === state.selectedDept);
  if (!selected) {
    alert('请先在左侧组织树中选择一个部门');
    return;
  }
  deptModalMode = mode;
  const levelSel = document.getElementById('dm-level');
  document.getElementById('dept-modal-title').textContent = mode === 'add' ? '新增部门' : '编辑部门';

  if (mode === 'add') {
    const children = CHILD_LEVELS[selected.level] || [];
    if (!children.length) {
      alert('当前部门为末级（部门级），不能再新增下级部门');
      return;
    }
    levelSel.value = children[0];
    document.getElementById('dm-name').value = '';
    document.getElementById('dm-order').value = '';
    document.getElementById('dm-status').value = '正常';
    deptModalId = null;
    renderDeptParentOptions(levelSel.value, selected.id);
  } else {
    deptModalId = selected.id;
    levelSel.value = selected.level;
    document.getElementById('dm-name').value = selected.name;
    document.getElementById('dm-order').value = selected.order != null ? selected.order : '';
    document.getElementById('dm-status').value = selected.status || '正常';
    renderDeptParentOptions(selected.level, selected.parent);
  }

  levelSel.disabled = mode === 'edit';
  document.getElementById('dept-modal').hidden = false;
}

function closeDeptModal() {
  document.getElementById('dept-modal').hidden = true;
}

function renderDeptParentOptions(level, selectedParent) {
  const parentSel = document.getElementById('dm-parent');
  const allowed = PARENT_LEVELS[level] || [];
  const candidates = departments.filter((d) => allowed.indexOf(d.level) !== -1);
  parentSel.innerHTML =
    '<option value="">无（顶级部门）</option>' +
    candidates.map((d) => `<option value="${d.id}">${d.name}</option>`).join('');
  parentSel.value = selectedParent == null ? '' : String(selectedParent);
}

function submitDeptModal() {
  const name = document.getElementById('dm-name').value.trim();
  if (!name) {
    alert('请输入部门名称');
    return;
  }
  const level = document.getElementById('dm-level').value;
  const parentVal = document.getElementById('dm-parent').value;
  const parent = parentVal === '' ? null : +parentVal;
  const orderVal = document.getElementById('dm-order').value.trim();
  const order = orderVal === '' ? 0 : +orderVal;
  const status = document.getElementById('dm-status').value;

  // 校验：同一上级下部门名称不可重复
  const dup = departments.some((d) => d.name === name && d.parent === parent && d.id !== deptModalId);
  if (dup) {
    alert('同一上级部门下已存在同名部门');
    return;
  }

  if (deptModalMode === 'add') {
    const newId = Math.max(...departments.map((d) => d.id)) + 1;
    departments.push({ id: newId, name, level, parent, order, status, collapsed: false });
    state.selectedDept = newId;
  } else {
    const dept = departments.find((d) => d.id === deptModalId);
    if (dept) Object.assign(dept, { name, level, parent, order, status });
  }
  closeDeptModal();
  renderDeptTree(document.getElementById('dept-tree'), { selectedId: state.selectedDept });
  bindDeptList();
  alert(deptModalMode === 'add' ? '部门新增成功' : '部门修改成功');
}

/* ========== 数据权限：按人员分配（通过操作列弹窗维护） ========== */

/* ========== 高级筛选展开/收起 ========== */
function bindAdvancedToggle() {
  const btn = document.getElementById('btn-toggle-advanced');
  const adv = document.getElementById('filter-advanced');
  if (!btn || !adv) return;
  btn.addEventListener('click', () => {
    state.advancedOpen = !state.advancedOpen;
    adv.hidden = !state.advancedOpen;
    btn.classList.toggle('open', state.advancedOpen);
  });
}

/* ========== 操作列点击 ========== */
function handleAction(e) {
  const target = e.target.closest('.act-link');
  if (!target) return;
  const act = target.dataset.act;
  const id = target.dataset.id;
  if (act === 'perm') {
    openPermModal(id);
    return;
  }
  if (act === 'edit' || act === 'edit-account') {
    openAccountModal('edit', id);
    return;
  }
  if (act === 'reset-pwd') {
    const emp = employees.find((x) => x.account === id);
    if (emp) alert(`已重置账号「${id}」的密码（演示占位）`);
    return;
  }
  const labels = { disable: '禁用', dimission: '离职' };
  const emp = employees.find((x) => x.account === id);
  if (emp && act === 'disable') emp.status = emp.status === '禁用' ? '正常' : '禁用';
  if (emp && act === 'dimission') emp.dimission = emp.dimission === '是' ? '否' : '是';
  if (emp) renderTable();
  else alert(`操作：${labels[act] || act}（账号：${id}）`);
}

/* ========== 账号新增 / 编辑弹窗 ========== */
let accountModalMode = 'add';
let accountModalId = null;

function fillDeptSelect(select, selectedId) {
  select.innerHTML = departments
    .map((d) => `<option value="${d.id}">${'　'.repeat(d.level === '区县' ? 2 : d.level === '市' ? 1 : 0)}${d.name}</option>`)
    .join('');
  select.value = String(selectedId);
}

function openAccountModal(mode, account) {
  accountModalMode = mode;
  const emp = mode === 'edit' ? employees.find((x) => x.account === account) : null;
  if (mode === 'edit' && !emp) return;
  accountModalId = emp ? emp.account : null;

  document.getElementById('account-modal-title').textContent = mode === 'add' ? '新增账号' : '编辑账号';
  document.getElementById('ac-account').value = emp ? emp.account : '';
  document.getElementById('ac-account').disabled = mode === 'edit';
  document.getElementById('ac-name').value = emp ? emp.name : '';
  document.getElementById('ac-contact').value = emp ? (emp.contact === '-' ? '' : emp.contact) : '';
  document.getElementById('ac-role').value = emp ? emp.role : '';
  document.getElementById('ac-perm').value = emp ? emp.perm : '';
  document.getElementById('ac-status').value = emp ? emp.status : '正常';
  document.getElementById('ac-dimission').value = emp ? emp.dimission : '否';
  document.getElementById('ac-password').value = '';
  // 编辑时隐藏密码字段
  document.getElementById('ac-password').closest('.form-row').hidden = mode === 'edit';

  fillDeptSelect(document.getElementById('ac-dept'), emp ? emp.deptId : state.selectedDept);
  document.getElementById('account-modal').hidden = false;
}

function closeAccountModal() {
  document.getElementById('account-modal').hidden = true;
}

function submitAccountModal() {
  const account = document.getElementById('ac-account').value.trim();
  const name = document.getElementById('ac-name').value.trim();
  if (!account) { alert('请输入账号'); return; }
  if (!name) { alert('请输入姓名'); return; }
  if (accountModalMode === 'add' && employees.some((x) => x.account === account)) {
    alert('账号已存在，请更换'); return;
  }

  const data = {
    account,
    name,
    contact: document.getElementById('ac-contact').value.trim() || '-',
    deptId: +document.getElementById('ac-dept').value,
    role: document.getElementById('ac-role').value,
    perm: document.getElementById('ac-perm').value,
    status: document.getElementById('ac-status').value,
    dimission: document.getElementById('ac-dimission').value
  };

  if (accountModalMode === 'add') {
    data.lastLogin = '-';
    employees.unshift(data);
  } else {
    const emp = employees.find((x) => x.account === accountModalId);
    if (emp) Object.assign(emp, data);
  }
  closeAccountModal();
  state.page = 1;
  renderTable();
  alert(accountModalMode === 'add' ? '账号新增成功' : '账号修改成功');
}

/* ========== 数据权限维护弹窗 ========== */
let permModalId = null;

function openPermModal(id) {
  const emp = employees.find((x) => x.account === id);
  if (!emp) return;
  permModalId = id;
  const modal = document.getElementById('perm-modal');
  const title = document.getElementById('perm-modal-title');
  const user = document.getElementById('perm-modal-user');
  const radios = modal.querySelectorAll('input[name="modal-perm"]');
  title.textContent = '数据权限分配';
  user.textContent = `用户：${emp.name}（${emp.account}） · 部门：${getDeptName(emp.deptId)}`;
  radios.forEach((r) => {
    r.checked = r.value === emp.perm;
  });
  modal.hidden = false;
}

function closePermModal() {
  const modal = document.getElementById('perm-modal');
  if (modal) modal.hidden = true;
  permModalId = null;
}

function bindPermModal() {
  const modal = document.getElementById('perm-modal');
  if (!modal) return;
  document.getElementById('perm-modal-close').addEventListener('click', closePermModal);
  document.getElementById('perm-modal-cancel').addEventListener('click', closePermModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closePermModal();
  });
  document.getElementById('perm-modal-save').addEventListener('click', () => {
    const checked = modal.querySelector('input[name="modal-perm"]:checked');
    if (!checked) {
      alert('请选择数据权限范围');
      return;
    }
    const emp = employees.find((x) => x.account === permModalId);
    if (emp) {
      emp.perm = checked.value;
      renderTable();
    }
    closePermModal();
  });
}

/* ========== 初始化 ========== */
document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('emp-tbody')) return;

  renderTable();
  renderDeptTree(document.getElementById('dept-tree'), { selectedId: state.selectedDept });
  bindDeptList();
  bindAdvancedToggle();
  bindPermModal();

  document.getElementById('btn-search').addEventListener('click', () => {
    state.page = 1;
    renderTable();
  });
  document.getElementById('btn-reset').addEventListener('click', () => {
    document.getElementById('f-account').value = '';
    document.getElementById('f-contact').value = '';
    document.getElementById('f-name').value = '';
    document.getElementById('f-role').value = '';
    document.getElementById('f-status').value = '';
    document.getElementById('f-perm').value = '';
    state.page = 1;
    renderTable();
  });
  document.getElementById('btn-add').addEventListener('click', () => openAccountModal('add'));

  document.getElementById('account-modal-close').addEventListener('click', closeAccountModal);
  document.getElementById('ac-cancel').addEventListener('click', closeAccountModal);
  document.getElementById('ac-submit').addEventListener('click', submitAccountModal);
  document.getElementById('account-modal').addEventListener('click', (e) => {
    if (e.target.id === 'account-modal') closeAccountModal();
  });
  document.getElementById('btn-dept-add').addEventListener('click', () => openDeptModal('add'));
  document.getElementById('btn-dept-edit').addEventListener('click', () => openDeptModal('edit'));

  document.getElementById('dept-modal-close').addEventListener('click', closeDeptModal);
  document.getElementById('dm-cancel').addEventListener('click', closeDeptModal);
  document.getElementById('dm-submit').addEventListener('click', submitDeptModal);
  document.getElementById('dept-modal').addEventListener('click', (e) => {
    if (e.target.id === 'dept-modal') closeDeptModal();
  });
  document.getElementById('dm-level').addEventListener('change', (e) => {
    renderDeptParentOptions(e.target.value, null);
  });
  document.getElementById('btn-col-settings').addEventListener('click', () => alert('列设置（演示占位）'));

  // 回车触发查询
  ['f-account', 'f-contact', 'f-name'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { state.page = 1; renderTable(); } });
  });

  // 操作列
  document.getElementById('emp-tbody').addEventListener('click', handleAction);

  // 分页
  document.getElementById('emp-pager').addEventListener('click', (e) => {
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
      const total = applyAllFilters().length;
      const totalPages = Math.ceil(total / state.pageSize);
      if (state.page < totalPages) {
        state.page++;
        renderTable();
      }
    }
  });

  document.getElementById('pg-jump').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const p = parseInt(e.target.value, 10);
      const total = applyAllFilters().length;
      const totalPages = Math.ceil(total / state.pageSize);
      if (p >= 1 && p <= totalPages) {
        state.page = p;
        renderTable();
      }
    }
  });

  // 侧边栏点击切换
  document.querySelectorAll('.sidebar-menu .menu-item').forEach((item) => {
    item.addEventListener('click', () => {
      const key = item.dataset.key;
      // has-sub 折叠/展开
      if (item.classList.contains('has-sub')) {
        item.classList.toggle('open');
      }
      // 跳转（仅叶子节点）
      if (!item.classList.contains('has-sub') && key) {
        document.querySelectorAll('.sidebar-menu .menu-item').forEach((i) => i.classList.remove('active'));
        item.classList.add('active');
        if (breadcrumbMap[key]) renderBreadcrumb(breadcrumbMap[key]);
        const target = menuPageMap[key];
        if (target && !decodeURIComponent(location.pathname).endsWith(target)) {
          window.location.href = target;
        }
      }
    });
  });

  // 侧边栏折叠
  const layout = document.querySelector('.admin-layout');
  const collapseBtn = document.getElementById('collapse-btn');
  if (collapseBtn && layout) {
    collapseBtn.addEventListener('click', () => layout.classList.toggle('collapsed'));
  }

  // 侧边栏标题折叠/展开
  const caretToggle = document.getElementById('caret-toggle');
  if (caretToggle) {
    caretToggle.addEventListener('click', () => {
      caretToggle.classList.toggle('rotate-down');
      caretToggle.textContent = caretToggle.classList.contains('rotate-down') ? '▼' : '▲';
    });
  }
});
