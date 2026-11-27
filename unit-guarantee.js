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

/* ========== 标签页切换 ========== */
(function bindApplyTabs() {
  const tabs = document.querySelectorAll('.apply-tab');
  const panels = document.querySelectorAll('.apply-panel');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      panels.forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('panel-' + tab.dataset.panel).classList.add('active');
    });
  });
})();

/* ========== 上传交互 ========== */
(function bindUploads() {
  document.querySelectorAll('.upload-box').forEach((box) => {
    const input = box.querySelector('input[type="file"]');
    box.addEventListener('click', () => input.click());
    input.addEventListener('change', () => {
      if (!input.files.length) return;
      box.querySelector('p').textContent = '已选择：' + Array.from(input.files).map((f) => f.name).join('、');
    });
    box.addEventListener('dragover', (e) => {
      e.preventDefault();
      box.classList.add('dragover');
    });
    box.addEventListener('dragleave', () => box.classList.remove('dragover'));
    box.addEventListener('drop', (e) => {
      e.preventDefault();
      box.classList.remove('dragover');
      if (e.dataTransfer.files.length) {
        box.querySelector('p').textContent = '已选择：' + Array.from(e.dataTransfer.files).map((f) => f.name).join('、');
      }
    });
  });
})();

/* ========== 表单按钮 ========== */
(function bindFormButtons() {
  const messages = {
    draft: '草稿已保存',
    'submit-bank': '已提交银行受理申请',
    'submit-offline': '已提交人社核验申请'
  };
  document.querySelectorAll('.form-actions button').forEach((btn) => {
    btn.addEventListener('click', () => showToast(messages[btn.dataset.action] || '操作成功'));
  });
})();

/* ========== 项目信息（银行账号缴存 / 线下保函备案共用） ========== */
(function injectProjectInfo() {
  const html = `
    <section class="project-info">
      <h3 class="project-title">项目信息</h3>
      <div class="project-grid">
        <div class="project-field">
          <label><i class="req">*</i>项目名称：</label>
          <div class="input-with-btn">
            <input type="text" class="form-control" placeholder="请输入" />
            <button type="button" class="btn-select">选择项目</button>
          </div>
        </div>
        <div class="project-field">
          <label><i class="req">*</i>项目编号：</label>
          <input type="text" class="form-control" placeholder="请输入" />
        </div>
        <div class="project-field">
          <label><i class="req">*</i>标段名称：</label>
          <input type="text" class="form-control" placeholder="请输入" />
        </div>
        <div class="project-field">
          <label><i class="req">*</i>标段编号：</label>
          <input type="text" class="form-control" placeholder="请输入" />
        </div>
        <div class="project-field">
          <label><i class="req">*</i>项目详细地址：</label>
          <input type="text" class="form-control" placeholder="请输入" />
        </div>
        <div class="project-field">
          <label><i class="req">*</i>项目所在地：</label>
          <select class="form-control">
            <option value="">请选择</option>
            <option>西安市</option>
            <option>宝鸡市</option>
            <option>咸阳市</option>
            <option>汉中市</option>
          </select>
        </div>
        <div class="project-field">
          <label><i class="req">*</i>项目分类：</label>
          <select class="form-control">
            <option value="">请选择</option>
            <option>房屋建筑工程</option>
            <option>市政基础设施工程</option>
            <option>交通运输工程</option>
            <option>水利水电工程</option>
          </select>
        </div>
        <div class="project-field">
          <label><i class="req">*</i>招标人名称：</label>
          <input type="text" class="form-control" placeholder="请输入" />
        </div>
        <div class="project-field">
          <label>招标人联系人：</label>
          <input type="text" class="form-control" placeholder="请输入" />
        </div>
        <div class="project-field">
          <label>招标人联系电话：</label>
          <input type="text" class="form-control" placeholder="请输入" />
        </div>
        <div class="project-field">
          <label><i class="req">*</i>施工合同编号：</label>
          <input type="text" class="form-control" placeholder="请输入" />
        </div>
        <div class="project-field">
          <label><i class="req">*</i>施工合同额（元）：</label>
          <input type="text" class="form-control" placeholder="请输入" />
        </div>
        <div class="project-field">
          <label><i class="req">*</i>开竣工日期：</label>
          <div class="date-range">
            <input type="text" class="form-control icon-date" data-date placeholder="开始时间" readonly />
            <span>至</span>
            <input type="text" class="form-control icon-date" data-date placeholder="结束时间" readonly />
          </div>
        </div>
        <div class="project-field">
          <label>计划工期（天）：</label>
          <input type="text" class="form-control readonly" placeholder="请输入" readonly />
        </div>
        <div class="project-field">
          <label><i class="req">*</i>施工合同签订日期：</label>
          <input type="text" class="form-control icon-date" data-date placeholder="请选择施工合同签订日期" readonly />
        </div>
        <div class="project-field">
          <label>施工许可证批复日期：</label>
          <input type="text" class="form-control icon-date" data-date placeholder="请选择施工许可证批复日期" readonly />
        </div>
      </div>
    </section>`;

  ['panel-bank', 'panel-offline'].forEach((id) => {
    const panel = document.getElementById(id);
    if (panel && !panel.querySelector('.project-info')) {
      panel.insertAdjacentHTML('afterbegin', html);
    }
  });

  document.querySelectorAll('.btn-select').forEach((btn) => {
    btn.addEventListener('click', () => showToast('弹出项目选择列表（原型占位）'));
  });
  document.querySelectorAll('.project-info [data-date]').forEach((input) => {
    input.addEventListener('click', () => {
      const placeholder = input.placeholder;
      input.type = 'date';
      const done = () => {
        input.type = 'text';
        input.placeholder = placeholder;
        input.removeEventListener('change', done);
        input.removeEventListener('blur', done);
      };
      input.addEventListener('change', done);
      input.addEventListener('blur', done);
    });
  });
})();

/* ========== 金融机构数据 ========== */
const instFilter = { city: '', type: '' };

const institutions = [
  {
    name: '中国大地保险',
    type: '保险公司',
    cities: ['西安', '宝鸡', '咸阳', '渭南'],
    product: '农民工工资支付保函',
    rate: '1.5%~2.5%',
    logo: `
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M6 24c5-8 11-12 16-12s11 4 12 10" fill="none" stroke="#1b5fa8" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M6 30c5-8 11-12 16-12s11 4 12 10" fill="none" stroke="#1b5fa8" stroke-width="3.4" stroke-linecap="round" opacity="0.75"/>
        <circle cx="20" cy="10" r="2.6" fill="#1b5fa8"/>
      </svg>
      <span class="inst-logo-text logo-ccic">
        <span class="inst-logo-cn">中国大地保险</span>
        <span class="inst-logo-en">China Continent Insurance</span>
      </span>`
  },
  {
    name: '昊悦担保',
    type: '担保公司',
    cities: ['西安', '铜川', '延安', '榆林'],
    product: '农民工工资支付保函',
    rate: '1.5%~2.5%',
    logo: `
      <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true">
        <path d="M19 3 34 11.5v15L19 35 4 26.5v-15z" fill="#f5a623"/>
        <path d="M19 3 34 11.5 19 20 4 11.5z" fill="#ffc861"/>
        <path d="M19 20v15L4 26.5v-15z" fill="#e89514"/>
      </svg>
      <span class="inst-logo-text logo-hy">
        <span class="inst-logo-cn">昊悦担保</span>
      </span>`
  },
  {
    name: '新网银行',
    type: '银行',
    cities: ['西安', '汉中', '安康', '商洛', '杨凌'],
    product: '农民工工资支付保函',
    rate: '1.5%~2.5%',
    logo: `
      <span class="inst-logo-text logo-xw">
        <span class="xw-mark">XW</span>
        <span class="xw-name">新网银行</span>
      </span>`
  }
];

/* ========== 渲染金融机构卡片 ========== */
function renderInstitutions() {
  const grid = document.getElementById('inst-grid');
  if (!grid) return;
  const rows = institutions.filter(
    (item) =>
      (!instFilter.city || item.cities.indexOf(instFilter.city) !== -1) &&
      (!instFilter.type || item.type === instFilter.type)
  );
  if (!rows.length) {
    grid.innerHTML = '<div class="inst-empty">暂无符合条件的金融机构</div>';
    return;
  }
  grid.innerHTML = rows
    .map(
      (item) => `
        <article class="inst-item">
          <div class="inst-logo">${item.logo}</div>
          <div class="inst-product">${item.product}</div>
          <div class="inst-rate">参考费率：<em>${item.rate}</em></div>
          <a class="inst-btn" href="电子保函申请.html" data-name="${item.name}">立即投保</a>
        </article>`
    )
    .join('');
}

/* ========== 地市 / 机构类型筛选 ========== */
(function bindInstitutionFilters() {
  const bind = (selector, key) => {
    const tags = document.querySelectorAll(selector);
    tags.forEach((tag) => {
      tag.addEventListener('click', () => {
        tags.forEach((t) => t.classList.remove('active'));
        tag.classList.add('active');
        instFilter[key] = tag.dataset[key];
        renderInstitutions();
      });
    });
  };
  bind('#inst-city-tags .region-tag', 'city');
  bind('#inst-type-tags .region-tag', 'type');
})();

/* ========== 轻提示 ========== */
function showToast(msg) {
  let toast = document.querySelector('.unit-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'unit-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

renderInstitutions();
