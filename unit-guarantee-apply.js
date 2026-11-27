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

/* ========== 日期选择 ========== */
document.querySelectorAll('[data-date]').forEach((input) => {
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

/* ========== 选择项目 ========== */
document.querySelectorAll('.btn-select').forEach((btn) => {
  btn.addEventListener('click', () => showToast('弹出项目选择列表（原型占位）'));
});

/* ========== 统一社会信用代码字数 ========== */
document.querySelectorAll('[data-count]').forEach((input) => {
  const tip = input.parentElement.querySelector('.count-tip');
  input.addEventListener('input', () => {
    tip.textContent = input.value.length + '/18';
  });
});

/* ========== 附件上传 ========== */
function bindUploadBox(box) {
  box.addEventListener('click', () => showToast('弹出文件上传窗口（原型占位）'));
}
document.querySelectorAll('.upload-mini[data-upload]').forEach(bindUploadBox);

/* ========== 已上传文件（删除 / 下载） ========== */
document.querySelectorAll('.upload-mini[data-done]').forEach((box) => {
  const name = box.dataset.done;
  box.innerHTML = '';
  const nameSpan = document.createElement('span');
  nameSpan.textContent = name;
  const del = document.createElement('span');
  del.className = 'del';
  del.textContent = '删除';
  del.addEventListener('click', (e) => {
    e.stopPropagation();
    const fresh = document.createElement('div');
    fresh.className = 'upload-mini';
    fresh.dataset.upload = '';
    fresh.textContent = '点击上传';
    box.replaceWith(fresh);
    bindUploadBox(fresh);
  });
  const dl = document.createElement('span');
  dl.className = 'dl';
  dl.textContent = '下载';
  dl.addEventListener('click', (e) => {
    e.stopPropagation();
    showToast('下载：' + name);
  });
  box.append(nameSpan, del, dl);
});

/* ========== 确认投保 ========== */
document.getElementById('btn-confirm').addEventListener('click', () => {
  showToast('已确认投保，进入投保审核环节');
});