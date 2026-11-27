/* ========== 组织树数据：部门与人员管理、新增项目共用 ========== */
/* 按西安市结构生成地市子树：市 → 劳动监察支队 → 局办；市 → 区县分组 → 每个区县 → 劳动监察大队 → 局办 */
function makeCity(cityId, cityName, districts, collapsed = true) {
  const nodes = [
    { id: cityId, name: cityName, level: '市', parent: 0, collapsed },
    { id: cityId + 1, name: cityName + '劳动监察支队', level: '机构', parent: cityId, collapsed: true },
    { id: cityId + 2, name: cityName + '发改委', level: '部门', parent: cityId + 1 },
    { id: cityId + 3, name: cityName + '水利局', level: '部门', parent: cityId + 1 },
    { id: cityId + 4, name: cityName + '交通局', level: '部门', parent: cityId + 1 },
    { id: cityId + 5, name: cityName + '住建局', level: '部门', parent: cityId + 1 }
  ];
  if (districts.length > 0) {
    nodes.push({ id: cityId + 6, name: '区县', level: '分组', parent: cityId });
  }
  let next = cityId + 7;
  districts.forEach((district, idx) => {
    const districtId = next++;
    nodes.push({ id: districtId, name: district, level: '区县', parent: cityId + 6, collapsed: idx > 0 });
    const teamId = next++;
    nodes.push({ id: teamId, name: district + '劳动监察大队', level: '机构', parent: districtId });
    ['发改委', '住建局', '水利局', '交通局'].forEach((bureau) => {
      nodes.push({ id: next++, name: district + bureau, level: '部门', parent: teamId });
    });
  });
  return nodes;
}

const departments = [
  { id: 0, name: '陕西省农民工工资保函平台', level: '省', parent: null },
  ...makeCity(1, '西安市', ['新城区', '碑林区', '莲湖区', '灞桥区', '未央区', '雁塔区', '阎良区', '临潼区', '长安区', '高陵区', '鄠邑区', '蓝田县', '周至县'], false),
  ...makeCity(101, '汉中市', ['汉台区', '南郑区', '城固县', '洋县', '西乡县', '勉县', '宁强县', '略阳县', '镇巴县', '留坝县', '佛坪县'], false),
  ...makeCity(201, '宝鸡市', ['渭滨区', '金台区', '陈仓区', '凤翔区', '岐山县', '扶风县', '眉县', '陇县', '千阳县', '麟游县', '凤县', '太白县']),
  ...makeCity(301, '咸阳市', ['秦都区', '渭城区', '杨陵区', '兴平市', '三原县', '泾阳县', '乾县', '礼泉县', '武功县', '淳化县', '旬邑县', '长武县', '永寿县', '彬州市']),
  ...makeCity(401, '铜川市', ['王益区', '印台区', '耀州区', '宜君县']),
  ...makeCity(501, '渭南市', ['临渭区', '华州区', '华阴市', '蒲城县', '澄城县', '白水县', '合阳县', '富平县', '大荔县', '潼关县']),
  ...makeCity(601, '延安市', ['宝塔区', '安塞区', '子长市', '延长县', '延川县', '志丹县', '吴起县', '甘泉县', '富县', '洛川县', '宜川县', '黄龙县', '黄陵县']),
  ...makeCity(701, '榆林市', ['榆阳区', '横山区', '神木市', '府谷县', '定边县', '靖边县', '绥德县', '米脂县', '佳县', '吴堡县', '清涧县', '子洲县']),
  ...makeCity(801, '安康市', ['汉滨区', '汉阴县', '石泉县', '宁陕县', '紫阳县', '岚皋县', '平利县', '镇坪县', '旬阳市', '白河县']),
  ...makeCity(901, '商洛市', ['商州区', '洛南县', '丹凤县', '商南县', '山阳县', '镇安县', '柞水县']),
  ...makeCity(1001, '杨凌示范区', ['杨陵区']),
  ...makeCity(1101, '韩城市', [])
];

const FOLDER_SVG = '<svg class="tree-folder" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6z"/></svg>';
const FILE_SVG = '<svg class="tree-file" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 2h9l5 5v15H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm9 2v5h5z"/></svg>';

/* 渲染组织树：selectedId 选中项；keyword 搜索（保留匹配节点及其祖先）；showCheck 是否显示复选框 */
function renderDeptTree(container, options = {}) {
  if (!container) return;
  const selectedId = options.selectedId;
  const keyword = (options.keyword || '').trim();
  const showCheck = options.showCheck !== false;

  let allowed = null;
  if (keyword) {
    allowed = new Set();
    departments.forEach((d) => {
      if (d.name.indexOf(keyword) === -1) return;
      let cur = d;
      while (cur) {
        allowed.add(cur.id);
        cur = departments.find((x) => x.id === cur.parent);
      }
    });
  }

  const build = (parentId) =>
    departments
      .filter((d) => d.parent === parentId && (!allowed || allowed.has(d.id)))
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((d) => {
        const children = departments.filter((x) => x.parent === d.id && (!allowed || allowed.has(x.id)));
        const hasSub = children.length > 0;
        const active = d.id === selectedId ? ' active' : '';
        const collapsed = !!d.collapsed && !keyword;
        const disabled = d.status === '停用' ? ' tree-disabled' : '';
        const toggle = hasSub
          ? `<button type="button" class="tree-toggle">${collapsed ? '+' : '−'}</button>`
          : '<span class="tree-toggle-placeholder"></span>';
        const icon = hasSub ? FOLDER_SVG : FILE_SVG;
        const tag = d.level !== '部门' ? `<span class="tree-tag">${d.level}</span>` : '';
        const check = showCheck ? '<input type="checkbox" class="tree-check" />' : '';
        const row = `<div class="tree-row${active}${disabled}" data-dept="${d.id}">
          ${check}
          ${toggle}
          <span class="tree-radio"></span>
          ${icon}
          <span class="tree-name" title="${d.name}">${d.name}</span>
          ${tag}
        </div>`;
        if (hasSub) {
          return `<li class="tree-node">${row}<ul class="tree-children"${collapsed ? ' hidden' : ''}>${build(d.id)}</ul></li>`;
        }
        return `<li class="tree-node">${row}</li>`;
      })
      .join('');

  container.innerHTML = build(null);
}
