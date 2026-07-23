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

/* ========== 部门与人员数据 ========== */
const departments = [
  { id: 0, name: '陕西省农民工工资保函平台' },
  { id: 1, name: '西安人社局', parent: 0 },
  { id: 2, name: '汉中人社局', parent: 0 }
];

const PERM_OPTIONS = ['全部数据', '本部门及以下数据', '本人数据'];

const employees = [
  {
    account: 'xian_admin',
    name: '张监管',
    nickname: '监管小张',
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
    nickname: 'Super',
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
    tbody.innerHTML = '<tr class="empty-row"><td colspan="11">暂无匹配数据</td></tr>';
    renderPager(filtered.length);
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (row) => `
        <tr>
          <td>${row.account || '-'}</td>
          <td>${row.name || '-'}</td>
          <td>${row.nickname || '-'}</td>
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
              <a class="act-link" data-act="edit-account" data-id="${row.account}">编辑账号</a>
              <a class="act-link" data-act="reset-pwd" data-id="${row.account}">重置密码</a>
              <a class="act-link" data-act="perm" data-id="${row.account}">数据权限</a>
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

/* ========== 部门列表交互 ========== */
function bindDeptList() {
  const items = document.querySelectorAll('#dept-list .dept-item');
  items.forEach((item) => {
    item.addEventListener('click', () => {
      if (item.classList.contains('has-sub')) {
        item.classList.toggle('open');
        const sub = item.parentElement.querySelector('.dept-sub');
        if (sub) sub.hidden = !item.classList.contains('open');
        return;
      }
      items.forEach((i) => i.classList.remove('active'));
      item.classList.add('active');
      state.selectedDept = +item.dataset.dept;
    });
  });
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
  const labels = {
    edit: '编辑',
    'edit-account': '编辑账号',
    'reset-pwd': '重置密码',
    disable: '禁用',
    dimission: '离职'
  };
  alert(`操作：${labels[act] || act}（账号：${id}）`);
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
  document.getElementById('btn-add').addEventListener('click', () => alert('新增人员（演示占位）'));
  document.getElementById('btn-dept-add').addEventListener('click', () => alert('新增部门（演示占位）'));
  document.getElementById('btn-dept-edit').addEventListener('click', () => alert('编辑部门（演示占位）'));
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
        if (target && !location.pathname.endsWith(target)) {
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
