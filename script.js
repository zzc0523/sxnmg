/* ========== 模拟数据 ========== */
const policyData = [
  {
    title: '人力资源和社会保障部 住房和城乡建设部 交通运输部 水利部 银保监会 铁路局 民航局 关于印发《工程建设领域农民工工资保证金规定》的通知',
    date: '2025-08-12'
  },
  {
    title: '《保障农民工工资支付条例》全文（国务院令第724号）',
    date: '2025-07-03'
  },
  {
    title: '关于进一步规范工程建设领域农民工工资保证金存储的通知',
    date: '2025-06-21'
  },
  {
    title: '陕西省人民政府办公厅关于全面治理拖欠农民工工资问题的实施意见',
    date: '2025-05-15'
  },
  {
    title: '中国人民银行 中国银保监会关于做好农民工工资保函业务的指导意见',
    date: '2025-04-08'
  },
  {
    title: '最高人民法院关于审理劳动争议案件适用法律问题的解释（二）',
    date: '2025-03-12'
  },
  {
    title: '住建部办公厅关于加强政府投资工程项目根治欠薪工作的通知',
    date: '2025-02-26'
  },
  {
    title: '关于完善工程建设领域农民工实名制及工资支付监管平台建设的通知',
    date: '2025-01-18'
  },
  {
    title: '陕西省根治拖欠农民工工资工作领导小组关于印发2025年工作要点的通知',
    date: '2024-12-29'
  },
  {
    title: '人力资源社会保障部办公厅关于印发《农民工工资保证金业务经办规程》的通知',
    date: '2024-12-05'
  },
  {
    title: '关于进一步推进农民工工资保函替代现金缴存工作的通知',
    date: '2024-11-12'
  },
  {
    title: '国家发改委等部门关于完善工程建设领域市场主体信用监管的意见',
    date: '2024-10-08'
  }
];

const helpData = {
  faq: [
    { title: '农民工工资电子保函服务平台操作手册（施工总承包）', time: '2026-06-12' },
    { title: '保函申请流程及材料准备指引（施工总承包）', time: '2026-05-30' },
    { title: '农民工工资保函线上申请常见问题解答', time: '2026-05-12' },
    { title: '电子保函开具后如何查询真伪？', time: '2026-04-26' },
    { title: '保函到期后如何办理延期或撤销？', time: '2026-04-08' },
    { title: '施工总承包企业如何与金融机构完成线上签约？', time: '2026-03-22' },
    { title: '农民工实名制信息如何录入平台系统？', time: '2026-03-05' },
    { title: '工资专户资金如何与保函额度进行关联？', time: '2026-02-18' },
    { title: '平台注册时企业资质信息如何填写？', time: '2026-02-01' },
    { title: '保函申请被驳回后如何重新提交？', time: '2026-01-15' }
  ],
  manual: [
    { title: '《农民工工资保函业务操作指南》全文', time: '2026-06-01' },
    { title: '平台管理员后台操作手册', time: '2026-05-20' },
    { title: '电子保函签发流程详解（含图解）', time: '2026-05-08' },
    { title: '金融机构接入平台技术规范手册', time: '2026-04-22' },
    { title: '保函数据对接API接口文档（v2.3）', time: '2026-04-10' },
    { title: '企业用户全流程操作手册（含视频）', time: '2026-03-25' },
    { title: '农民工实名制管理操作指引', time: '2026-03-12' },
    { title: '保函台账管理与对账操作手册', time: '2026-02-28' },
    { title: '平台常见错误代码及解决方案', time: '2026-02-15' },
    { title: '移动端APP安装与使用指南', time: '2026-01-30' }
  ]
};

/* ========== 渲染政策法规表格 ========== */
function renderPolicyTable() {
  const tbody = document.getElementById('policy-tbody');
  if (!tbody) return;
  tbody.innerHTML = policyData
    .map(
      (item, idx) => `
        <tr>
          <td class="idx"><span>${String(idx + 1).padStart(2, '0')}</span></td>
          <td class="title-cell">${item.title}</td>
        </tr>
      `
    )
    .join('');
}

/* ========== 渲染帮助中心列表 ========== */
function renderHelpList(tab = 'faq') {
  const list = document.getElementById('help-list');
  if (!list) return;
  const items = helpData[tab] || [];
  if (items.length === 0) {
    list.innerHTML = '<div class="help-empty">暂无数据</div>';
    return;
  }
  list.innerHTML = items
    .map(
      (item) => `
        <li class="help-item">
          <div class="help-title">${item.title}</div>
          <div style="display:flex;align-items:center;flex-shrink:0;">
            <span class="help-time">${item.time}</span>
            <span class="help-link">查看详情</span>
          </div>
        </li>
      `
    )
    .join('');
}

/* ========== Tab 切换 ========== */
function bindTabs() {
  const tabs = document.querySelectorAll('.tab');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const type = tab.dataset.tab;
      renderHelpList(type);
    });
  });
}

/* ========== 导航菜单 hover 效果 ========== */
function bindNavHover() {
  const items = document.querySelectorAll('.nav-list li');
  items.forEach((item) => {
    item.addEventListener('click', () => {
      items.forEach((i) => i.classList.remove('active'));
      item.classList.add('active');
    });
  });
}

/* ========== 地区标签选择器 ========== */
function bindCitySelector() {
  const tags = document.querySelectorAll('#region-tags .region-tag');
  const cards = document.querySelectorAll('.product-card');
  if (tags.length === 0) return;

  tags.forEach((tag) => {
    tag.addEventListener('click', () => {
      tags.forEach((t) => t.classList.remove('active'));
      tag.classList.add('active');
      const cityVal = tag.dataset.city || '';
      filterProducts(cards, cityVal);
    });
  });
}

/* 按地市筛选保函产品：值为"全国"的产品对所有地市可见 */
function filterProducts(cards, city) {
  if (!city) {
    cards.forEach((c) => (c.style.display = ''));
    return;
  }
  cards.forEach((card) => {
    const areas = (card.dataset.city || '').split(',').filter(Boolean);
    const visible = areas.includes('全国') || areas.includes(city);
    card.style.display = visible ? '' : 'none';
  });
}

/* ========== 初始化 ========== */
document.addEventListener('DOMContentLoaded', () => {
  renderPolicyTable();
  renderHelpList('faq');
  bindTabs();
  bindNavHover();
  bindCitySelector();
  bindFloatingLogin();
});

/* ========== 右侧悬浮登录入口 ========== */
function bindFloatingLogin() {
  const panel = document.getElementById('floating-login');
  if (!panel) return;
  const targetMap = {
    unit: '施工单位端.html',      // 施工单位 -> 施工单位端首页
    regulator: '金融产品管理.html', // 监管部门 -> 金融产品管理
    finance: null                  // 金融机构：暂未对接页面
  };
  panel.querySelectorAll('.login-item').forEach((item) => {
    item.addEventListener('click', () => {
      const key = item.dataset.target;
      const target = targetMap[key];
      if (target) {
        window.location.href = target;
      } else {
        const labels = { unit: '施工单位', finance: '金融机构' };
        alert(`${labels[key] || key}登录入口（演示占位）`);
      }
    });
  });
}
