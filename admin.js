/* ========== 模拟数据 ========== */
const productList = [
  {
    name: '农民工工资支付保函',
    org: '四川新网银行股份有限公司',
    type: '银行',
    city: '西安市',
    editor: '超管',
    time: '2026-05-08 14:51:52',
    status: 'on'
  },
  {
    name: '农民工工资支付保函',
    org: '陕西曼悦融资担保有限公司',
    type: '担保公司',
    city: '咸阳市',
    editor: '超管',
    time: '2026-05-08 14:50:39',
    status: 'on'
  },
  {
    name: '农民工工资支付保函',
    org: '中国大地财产保险股份有限公司',
    type: '保险公司',
    city: '宝鸡市',
    editor: '超管',
    time: '2026-05-08 14:45:33',
    status: 'on'
  },
  {
    name: '农民工工资支付保函',
    org: '中国建设银行股份有限公司',
    type: '银行',
    city: '西安市',
    editor: '张丽',
    time: '2026-05-08 14:30:18',
    status: 'on'
  },
  {
    name: '农民工工资支付保函',
    org: '中国人寿财产保险股份有限公司',
    type: '保险公司',
    city: '汉中市',
    editor: '李伟',
    time: '2026-05-08 14:22:05',
    status: 'off'
  },
  {
    name: '农民工工资支付保函',
    org: '陕西省信用再担保有限责任公司',
    type: '担保公司',
    city: '榆林市',
    editor: '王强',
    time: '2026-05-08 14:15:42',
    status: 'on'
  },
  {
    name: '农民工工资支付保函',
    org: '中国农业银行股份有限公司',
    type: '银行',
    city: '渭南市',
    editor: '赵敏',
    time: '2026-05-08 14:08:30',
    status: 'on'
  },
  {
    name: '农民工工资支付保函',
    org: '平安养老保险股份有限公司',
    type: '保险公司',
    city: '延安市',
    editor: '陈晨',
    time: '2026-05-08 14:02:11',
    status: 'on'
  }
];

/* ========== 渲染表格 ========== */
function renderTable(data) {
  const tbody = document.getElementById('admin-tbody');
  const total = document.getElementById('total-count');
  if (!tbody) return;
  total.textContent = data.length;

  if (data.length === 0) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="9">暂无匹配数据</td></tr>';
    return;
  }

  tbody.innerHTML = data
    .map(
      (row, idx) => `
        <tr>
          <td class="col-idx">${idx + 1}</td>
          <td>${row.name}</td>
          <td class="col-org" title="${row.org}">${row.org}</td>
          <td>${row.type}</td>
          <td>${row.city || '-'}</td>
          <td>${row.editor}</td>
          <td class="col-time">${row.time}</td>
          <td>${
            row.status === 'on'
              ? '<span class="status-tag status-on">上架</span>'
              : '<span class="status-tag status-off">下架</span>'
          }</td>
          <td>
            <div class="col-actions">
              <a class="btn-text ${row.status === 'on' ? 'danger' : ''}" data-act="toggle" data-idx="${idx}">
                ${row.status === 'on' ? '下架' : '上架'}
              </a>
              <a class="btn-text" data-act="view" data-idx="${idx}">查看详情</a>
              <a class="btn-text" data-act="edit" data-idx="${idx}">编辑</a>
            </div>
          </td>
        </tr>
      `
    )
    .join('');
}

/* ========== 筛选逻辑 ========== */
function applyFilter() {
  const org = (document.getElementById('f-org').value || '').trim();
  const type = (document.getElementById('f-type').value || '').trim();
  const city = (document.getElementById('f-city').value || '').trim();
  const name = (document.getElementById('f-name').value || '').trim();

  const filtered = productList.filter((row) => {
    if (org && row.org.indexOf(org) === -1) return false;
    if (type && row.type !== type) return false;
    if (city && (row.city || '') !== city) return false;
    if (name && row.name.indexOf(name) === -1) return false;
    return true;
  });
  renderTable(filtered);
}

/* ========== 重置表单 ========== */
function resetFilter() {
  document.getElementById('f-org').value = '';
  document.getElementById('f-type').value = '';
  document.getElementById('f-city').value = '';
  document.getElementById('f-name').value = '';
  renderTable(productList);
}

/* ========== 操作处理（占位提示） ========== */
function handleAction(e) {
  const target = e.target.closest('[data-act]');
  if (!target) return;
  const act = target.dataset.act;
  const idx = +target.dataset.idx;
  const row = productList[idx];
  if (!row) return;

  if (act === 'toggle') {
    row.status = row.status === 'on' ? 'off' : 'on';
    applyFilter();
  } else if (act === 'view') {
    alert(`查看详情：${row.org} - ${row.name}`);
  } else if (act === 'edit') {
    alert(`编辑：${row.org} - ${row.name}`);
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

/* 渲染面包屑：根据层级自动生成 crumb、sep */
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

/* ========== 初始化 ========== */
document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('admin-tbody')) return;

  renderTable(productList);

  document.getElementById('btn-search').addEventListener('click', applyFilter);
  document.getElementById('btn-reset').addEventListener('click', resetFilter);
  document.getElementById('btn-add').addEventListener('click', () => {
    openAddModal();
  });
  document.getElementById('btn-settings').addEventListener('click', () => {
    alert('列设置（演示占位）');
  });
  document.getElementById('admin-tbody').addEventListener('click', handleAction);

  // 表单回车提交
  ['f-org', 'f-name'].forEach((id) => {
    document.getElementById(id).addEventListener('keydown', (e) => {
      if (e.key === 'Enter') applyFilter();
    });
  });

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
      if (target && !decodeURIComponent(location.pathname).endsWith(target)) {
        window.location.href = target;
      }
    });
  });

  // 侧边栏：折叠按钮
  const layout = document.querySelector('.admin-layout');
  const collapseBtn = document.getElementById('collapse-btn');
  if (collapseBtn && layout) {
    collapseBtn.addEventListener('click', () => {
      layout.classList.toggle('collapsed');
    });
  }

  // 侧边栏：标题折叠/展开（演示用，仅切换 caret 方向）
  const caretToggle = document.getElementById('caret-toggle');
  if (caretToggle) {
    caretToggle.addEventListener('click', () => {
      caretToggle.classList.toggle('rotate-down');
      caretToggle.textContent = caretToggle.classList.contains('rotate-down') ? '▼' : '▲';
    });
  }

  // 弹窗：打开/关闭/步骤切换
  initAddModal();
});

/* ========== 弹窗逻辑 ========== */
function initAddModal() {
  const mask = document.getElementById('add-modal');
  if (!mask) return;

  const closeBtn = document.getElementById('modal-close');
  const nextBtn = document.getElementById('btn-next');
  const prevBtn = document.getElementById('btn-prev');
  const stepEls = mask.querySelectorAll('.step');
  const panelEls = mask.querySelectorAll('.step-panel');
  const lineEls = mask.querySelectorAll('.step-line');

  let currentStep = 1;
  const totalStep = 4;

  function render() {
    stepEls.forEach((el) => {
      const s = +el.dataset.step;
      el.classList.remove('active', 'done');
      if (s === currentStep) el.classList.add('active');
      else if (s < currentStep) el.classList.add('done');
    });

    // 步骤之间的连接线：已完成的步骤前方连线变蓝
    lineEls.forEach((line, idx) => {
      // idx=0 → 步骤1和2之间，idx=1 → 2和3之间，idx=2 → 3和4之间
      if (idx + 1 < currentStep) line.style.background = '#1e6df0';
      else line.style.background = '#e4e7ed';
    });

    panelEls.forEach((p) => {
      p.classList.toggle('active', +p.dataset.panel === currentStep);
    });

    prevBtn.style.display = currentStep === 1 ? 'none' : 'inline-flex';
    if (currentStep === totalStep) {
      nextBtn.textContent = '完成';
      nextBtn.classList.add('btn-success');
    } else {
      nextBtn.textContent = '下一步';
      nextBtn.classList.remove('btn-success');
    }
  }

  function open() {
    currentStep = 1;
    render();
    mask.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function close() {
    mask.hidden = true;
    document.body.style.overflow = '';
  }

  closeBtn.addEventListener('click', close);

  // 点击遮罩关闭
  mask.addEventListener('click', (e) => {
    if (e.target === mask) close();
  });

  // ESC 关闭
  document.addEventListener('keydown', (e) => {
    if (!mask.hidden && e.key === 'Escape') close();
  });

  nextBtn.addEventListener('click', () => {
    if (currentStep < totalStep) {
      currentStep++;
      render();
    } else {
      // 最后一步：完成提交
      close();
      // 简单提示成功
      const tip = document.createElement('div');
      tip.className = 'toast-tip';
      tip.textContent = '金融产品创建成功';
      document.body.appendChild(tip);
      setTimeout(() => tip.remove(), 2000);
    }
  });

  prevBtn.addEventListener('click', () => {
    if (currentStep > 1) {
      currentStep--;
      render();
    }
  });

  // 暴露给外层调用
  window.__openAddModal = open;
}

function openAddModal() {
  if (typeof window.__openAddModal === 'function') {
    window.__openAddModal();
  } else {
    const mask = document.getElementById('add-modal');
    if (mask) mask.hidden = false;
  }
}
