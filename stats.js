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

/* ========== 月份序列 ========== */
const months = [
  '2025-07', '2025-08', '2025-09', '2025-10', '2025-11', '2025-12',
  '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07'
];

/* ========== 全省数据 ========== */
const fullData = {
  stats: {
    amount: 550,      // 总保证金金额
    guarantee: 250,   // 总保函
    visit: 463,       // 总访问量
    units: 1,         // 已注册施工单位数
    completed: 2,     // 已完成保函数
    expired: 0        // 已延期保函数
  },
  series: {
    completed: [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 2, 1, 0],
    amount:    [10, 20, 15, 25, 18, 30, 22, 40, 25, 35, 50, 28, 18],
    count:     [0, 1, 0, 2, 1, 1, 0, 2, 1, 1, 3, 2, 1]
  }
};

/* ========== 地市系数（用于生成各城市数据） ========== */
const cityFactors = {
  '西安市': 0.22,
  '铜川市': 0.06,
  '宝鸡市': 0.08,
  '咸阳市': 0.11,
  '渭南市': 0.09,
  '延安市': 0.07,
  '汉中市': 0.08,
  '榆林市': 0.10,
  '安康市': 0.06,
  '商洛市': 0.05,
  '杨凌示范区': 0.03
};

function genCityData(city) {
  const f = cityFactors[city];
  if (!f) return null;
  return {
    stats: {
      amount: Math.max(0, Math.round(fullData.stats.amount * f)),
      guarantee: Math.max(0, Math.round(fullData.stats.guarantee * f)),
      visit: Math.max(0, Math.round(fullData.stats.visit * f)),
      units: f >= 0.1 ? 1 : 0,
      completed: Math.max(0, Math.round(fullData.stats.completed * f)),
      expired: Math.max(0, Math.round(fullData.stats.expired * f))
    },
    series: {
      completed: fullData.series.completed.map((v) => Math.max(0, Math.round(v * f))),
      amount: fullData.series.amount.map((v) => Math.max(0, Math.round(v * f))),
      count: fullData.series.count.map((v) => Math.max(0, Math.round(v * f)))
    }
  };
}

/* ========== 当前视图状态 ========== */
const state = {
  city: '',         // '' 表示全省
  chart: 'completed' // completed | amount | count
};

const chartLabel = {
  completed: '完成保函数',
  amount: '保证金金额',
  count: '保函'
};

/* ========== 渲染统计卡 ========== */
function renderStats() {
  const data = state.city ? genCityData(state.city) || fullData : fullData;
  document.querySelectorAll('#stats-grid .stat-num').forEach((el) => {
    const k = el.dataset.key;
    el.textContent = data.stats[k];
  });
}

/* ========== 渲染图表 ========== */
function calcAxis(max) {
  if (max <= 0) max = 1;
  if (max <= 3) return { yMax: 3, step: 1, ticks: [0, 1, 2, 3] };
  if (max <= 5) return { yMax: 5, step: 1, ticks: [0, 1, 2, 3, 4, 5] };
  if (max <= 10) return { yMax: 10, step: 2, ticks: [0, 2, 4, 6, 8, 10] };
  if (max <= 20) return { yMax: 20, step: 5, ticks: [0, 5, 10, 15, 20] };
  if (max <= 50) return { yMax: 50, step: 10, ticks: [0, 10, 20, 30, 40, 50] };
  if (max <= 100) return { yMax: 100, step: 20, ticks: [0, 20, 40, 60, 80, 100] };
  if (max <= 200) return { yMax: 200, step: 50, ticks: [0, 50, 100, 150, 200] };
  if (max <= 500) return { yMax: 500, step: 100, ticks: [0, 100, 200, 300, 400, 500] };
  const step = Math.ceil(max / 5 / 10) * 10;
  const yMax = step * 5;
  const ticks = [];
  for (let v = 0; v <= yMax; v += step) ticks.push(v);
  return { yMax, step, ticks };
}

function renderChart() {
  const svg = document.getElementById('chart-svg');
  if (!svg) return;

  const data = state.city ? genCityData(state.city) || fullData : fullData;
  const values = data.series[state.chart];
  const { yMax, ticks } = calcAxis(Math.max(...values));

  const W = 1000;
  const H = 320;
  const ml = 50;
  const mr = 20;
  const mt = 24;
  const mb = 56;
  const plotW = W - ml - mr;
  const plotH = H - mt - mb;
  const slotW = plotW / values.length;
  const barW = Math.min(34, slotW * 0.55);

  const parts = [];
  // 网格线 + Y 轴标签
  ticks.forEach((t) => {
    const y = mt + plotH - (t / yMax) * plotH;
    parts.push(`<line class="grid-line" x1="${ml}" y1="${y}" x2="${W - mr}" y2="${y}"/>`);
    parts.push(`<text class="axis-text" x="${ml - 10}" y="${y + 4}" text-anchor="end">${t}</text>`);
  });
  // X 轴线
  parts.push(`<line class="axis-line" x1="${ml}" y1="${mt + plotH}" x2="${W - mr}" y2="${mt + plotH}"/>`);
  // 柱
  values.forEach((v, i) => {
    if (v <= 0) return;
    const x = ml + (i + 0.5) * slotW - barW / 2;
    const h = (v / yMax) * plotH;
    const y = mt + plotH - h;
    parts.push(`<rect class="bar" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="2"/>`);
  });
  // X 轴标签
  months.forEach((m, i) => {
    const x = ml + (i + 0.5) * slotW;
    parts.push(`<text class="axis-text" x="${x.toFixed(1)}" y="${H - mb + 22}" text-anchor="middle">${m}</text>`);
  });

  svg.innerHTML = parts.join('');

  // 图例文字
  const legend = document.getElementById('legend-text');
  if (legend) legend.textContent = chartLabel[state.chart];
}

/* ========== 渲染总入口 ========== */
function renderAll() {
  renderStats();
  renderChart();
}

/* ========== 交互绑定 ========== */
function bindRegion() {
  const tags = document.querySelectorAll('#stats-region-tags .stats-region-tag');
  tags.forEach((tag) => {
    tag.addEventListener('click', () => {
      tags.forEach((t) => t.classList.remove('active'));
      tag.classList.add('active');
      state.city = tag.dataset.city || '';
      renderAll();
    });
  });
}

function bindChartTabs() {
  const tabs = document.querySelectorAll('#chart-tabs .chart-tab');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      state.chart = tab.dataset.chart;
      renderChart();
    });
  });
}

function bindSidebar() {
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
}

function bindCollapse() {
  const layout = document.querySelector('.admin-layout');
  const collapseBtn = document.getElementById('collapse-btn');
  if (collapseBtn && layout) {
    collapseBtn.addEventListener('click', () => layout.classList.toggle('collapsed'));
  }
  const caretToggle = document.getElementById('caret-toggle');
  if (caretToggle) {
    caretToggle.addEventListener('click', () => {
      caretToggle.textContent = caretToggle.textContent === '▼' ? '▲' : '▼';
    });
  }
}

/* ========== 初始化 ========== */
document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('stats-grid')) return;
  renderAll();
  bindRegion();
  bindChartTabs();
  bindSidebar();
  bindCollapse();
});
