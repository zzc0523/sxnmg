/* ========== 管理端左侧监管菜单：移除冗余标题 + 修复分组折叠 ========== */
(function () {
  let menu = null;
  let layout = null;
  let items = [];
  let groups = [];
  let childMap = new Map();
  let bound = false;

  function menuLevel(item) {
    if (item.classList.contains('level-1')) return 1;
    if (item.classList.contains('level-2')) return 2;
    if (item.classList.contains('level-3')) return 3;
    return 0;
  }

  function collect() {
    menu = document.querySelector('.sidebar-menu');
    layout = document.querySelector('.admin-layout');
    if (!menu || !layout) return false;

    items = Array.from(menu.querySelectorAll('.menu-item'));
    groups = items.filter((item) => item.classList.contains('has-sub'));
    childMap = new Map();

    groups.forEach((group) => {
      const level = menuLevel(group);
      const children = [];
      for (let i = items.indexOf(group) + 1; i < items.length; i++) {
        const sibling = items[i];
        const siblingLevel = menuLevel(sibling);
        if (level === 0) {
          if (sibling.classList.contains('has-sub') && siblingLevel === 0) break;
          if (siblingLevel !== 1) continue;
        } else if (siblingLevel <= level) {
          break;
        }
        children.push(sibling);
      }
      childMap.set(group, children);
    });
    return true;
  }

  function applyState() {
    const visible = new Set();
    const walk = (group) => {
      if (!group.classList.contains('open')) return;
      (childMap.get(group) || []).forEach((child) => {
        visible.add(child);
        if (child.classList.contains('has-sub')) walk(child);
      });
    };
    groups.filter((g) => menuLevel(g) === 0).forEach(walk);

    items.forEach((item) => {
      if (menuLevel(item) === 0 && item.classList.contains('has-sub')) return;
      item.hidden = !visible.has(item);
    });
  }

  function bindEvents() {
    if (bound) return;
    bound = true;

    groups.forEach((group) => {
      group.addEventListener(
        'click',
        (e) => {
          e.stopImmediatePropagation();
          group.classList.toggle('open');
          applyState();
        },
        true
      );
    });

    const collapseBtn = document.getElementById('collapse-btn');
    if (collapseBtn) {
      collapseBtn.addEventListener(
        'click',
        (e) => {
          e.stopImmediatePropagation();
          layout.classList.toggle('collapsed');
        },
        true
      );
    }
  }

  function initSidebar() {
    const header = document.querySelector('.sidebar .sidebar-header');
    if (header) header.remove();
    if (!collect()) return;
    applyState();
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSidebar);
  } else {
    initSidebar();
  }
})();
