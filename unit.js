/* ========== 顶部导航激活态 ========== */
(function bindTopNav() {
  const links = document.querySelectorAll('.top-link');
  links.forEach((a) => {
    a.addEventListener('click', () => {
      links.forEach((x) => x.classList.remove('active'));
      a.classList.add('active');
    });
  });
})();

/* ========== 申请记录管理：标签切换 ========== */
(function bindRecTabs() {
  const tabs = document.querySelectorAll('.rec-tab');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      currentType = tab.dataset.rec;
      renderTable();
    });
  });
})();

/* ========== 数据 ========== */
const allRecords = [
  {
    no: '2028728945775943681',
    name: '演示项目06',
    unit: '西安市XX建设公司',
    addr: '中阀大厦B座16楼',
    status: '已核定',
    ratio: '0.50',
    type: 'deposit'
  },
  {
    no: '2028409961700597762',
    name: '演示项目01',
    unit: '西安市XX建设公司',
    addr: '中阀大厦B座16楼',
    status: '已核定',
    ratio: '1.00',
    type: 'deposit'
  },
  {
    no: '2028409880422052416',
    name: '演示项目26',
    unit: '西安市XX建设公司',
    addr: '中阀大厦B座16楼',
    status: '已核定',
    ratio: '0.50',
    type: 'deposit'
  },
  {
    no: '2028408774566037761',
    name: '演示项目07',
    unit: '西安市XX建设公司',
    addr: '中阀大厦B座16楼',
    status: '审核中',
    ratio: '1.50',
    type: 'guarantee'
  },
  {
    no: '2028102354716000761',
    name: '演示项目18',
    unit: '西安市XX建设公司',
    addr: '中阀大厦B座16楼',
    status: '已驳回',
    ratio: '0.80',
    type: 'extend'
  }
];

let currentType = 'deposit';

/* ========== 渲染表格 ========== */
function getFiltered() {
  const name = document.getElementById('f-project-name').value.trim();
  const no = document.getElementById('f-project-no').value.trim();
  const status = document.getElementById('f-status').value;
  return allRecords.filter((r) => {
    if (r.type !== currentType) return false;
    if (name && !r.name.includes(name)) return false;
    if (no && !r.no.includes(no)) return false;
    if (status && r.status !== ({ review: '审核中', approved: '已核定', rejected: '已驳回' }[status])) return false;
    return true;
  });
}

function renderTable() {
  const tbody = document.getElementById('record-tbody');
  const list = getFiltered();
  document.getElementById('record-total').textContent = list.length;
  if (!list.length) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="8">暂无匹配数据</td></tr>';
    return;
  }
  tbody.innerHTML = list
    .map(
      (r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${r.no}</td>
          <td>${r.name}</td>
          <td>${r.unit}</td>
          <td>${r.addr}</td>
          <td>${r.status}</td>
          <td>${r.ratio}</td>
          <td>
            <a class="row-link" href="javascript:void(0)">下载缴纳凭证</a>
            <a class="row-link" href="javascript:void(0)">查看详情</a>
            <a class="row-link" href="javascript:void(0)">购买保函</a>
          </td>
        </tr>`
    )
    .join('');
}

renderTable();

/* ========== 查询 / 重置 ========== */
document.getElementById('btn-search').addEventListener('click', renderTable);
document.getElementById('btn-reset').addEventListener('click', () => {
  document.getElementById('f-project-name').value = '';
  document.getElementById('f-project-no').value = '';
  document.getElementById('f-status').value = '';
  renderTable();
});