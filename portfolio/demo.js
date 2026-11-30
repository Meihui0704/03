/* 虚构资格目录上的运营工作台。规则在确认前算清，结果只留在这个页面的内存里。 */
(function () {
  'use strict';

  var DISCLAIMER = '本演示使用虚构的项目、专业和商品，操作流程按重新设计后的工作台展示，不连接任何真实企业系统。';

  var PROJECTS = [
    { id: 'B-01', name: '营建资格', sort: 1, status: 'on' },
    { id: 'B-02', name: '财会资格', sort: 2, status: 'on' },
    { id: 'B-03', name: '规章资格', sort: 3, status: 'on' },
    { id: 'B-04', name: '停用项目', sort: 4, status: 'off' }
  ];

  var PROFESSIONS = [
    { id: 'S-11', name: '结构施工', projectId: 'B-01', status: 'on', sort: 1, children: [
      { id: 'C-111', name: '基础实务', status: 'on', sort: 1 },
      { id: 'C-112', name: '案例实务', status: 'on', sort: 2 }
    ] },
    { id: 'S-12', name: '现场管理', projectId: 'B-01', status: 'on', sort: 2, children: [
      { id: 'C-121', name: '日程安排', status: 'on', sort: 1 }
    ] },
    { id: 'S-13', name: '工程造价', projectId: 'B-01', status: 'on', sort: 3, children: [] },
    { id: 'S-14', name: '旧版图集', projectId: 'B-01', status: 'off', sort: 4, children: [] },
    { id: 'S-21', name: '账务处理', projectId: 'B-02', status: 'on', sort: 1, children: [] },
    { id: 'S-22', name: '报表分析', projectId: 'B-02', status: 'on', sort: 2, children: [] },
    { id: 'S-23', name: '税务申报', projectId: 'B-02', status: 'on', sort: 3, children: [] },
    { id: 'S-24', name: '旧准则', projectId: 'B-02', status: 'off', sort: 4, children: [] },
    { id: 'S-31', name: '合规审查', projectId: 'B-03', status: 'on', sort: 1, children: [] },
    { id: 'S-32', name: '合同管理', projectId: 'B-03', status: 'on', sort: 2, children: [] },
    { id: 'S-33', name: '档案管理', projectId: 'B-03', status: 'off', sort: 3, children: [] },
    { id: 'S-00', name: '', projectId: '', status: 'on', sort: 99, life: '名称为空', children: [] }
  ];

  var PRODUCTS = [
    { id: 'P-01', name: '结构系统班', price: 1180, covers: ['S-11', 'S-12'] },
    { id: 'P-02', name: '造价案例班', price: 860, covers: ['S-13'] },
    { id: 'P-03', name: '账务系统班', price: 960, covers: ['S-21', 'S-22'] },
    { id: 'P-04', name: '报表工作坊', price: 760, covers: ['S-22'] },
    { id: 'P-05', name: '合规精讲班', price: 640, covers: ['S-31', 'S-32'] },
    { id: 'P-06', name: '合同演练班', price: 540, covers: ['S-32'] }
  ];

  var INITIAL_STATUS = {
    'P-01:S-11': 'off',
    'P-01:S-12': 'on',
    'P-02:S-13': 'off',
    'P-03:S-21': 'off',
    'P-03:S-22': 'on',
    'P-04:S-22': 'off',
    'P-05:S-31': 'off',
    'P-05:S-32': 'on',
    'P-06:S-32': 'off'
  };

  var HERO = {
    action: 'ON',
    productIds: ['P-01', 'P-02'],
    professionIds: ['S-11', 'S-12', 'S-13', 'S-21'],
    start: '2026-04-01T09:00',
    end: '2026-06-30T18:00'
  };

  var NAV = [
    { group: '基础资料', items: [
      { id: 'projects', label: '项目管理' }
    ] },
    { group: '运营管理', items: [
      { id: 'ads', label: '广告素材', sub: '广告管理' },
      { id: 'entries', label: '首页入口' },
      { id: 'ai', label: 'AI 工具集' },
      { id: 'activity-categories', label: '活动类目', sub: '活动管理' },
      { id: 'activities', label: '配置活动' },
      { id: 'feedback', label: '意见反馈' },
      { id: 'coupon', label: '优惠券' },
      { id: 'trial', label: '引流课' },
      { id: 'recommend', label: '商品推荐' }
    ] },
    { group: '商品与营销', items: [
      { id: 'shelf', label: '课程上下架', sub: '商品管理' },
      { id: 'product-list', label: '商品列表' },
      { id: 'filters', label: 'PC 筛选' },
      { id: 'hotwords', label: '售卖热词' },
      { id: 'agreements', label: '协议管理' },
      { id: 'freight', label: '运费管理' },
      { id: 'catalog', label: '项目清单' },
      { id: 'price', label: '批量调价' }
    ] }
  ];

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function find(list, id) {
    return (list || []).filter(function (item) { return item.id === id; })[0];
  }

  function projectName(projects, id) {
    var found = find(projects, id);
    return found ? found.name : (id || '未归属');
  }

  function professionName(professions, id) {
    var found = find(professions, id);
    if (!found) return id;
    return found.name || '（名称为空）';
  }

  function keyOf(productId, professionId) {
    return productId + ':' + professionId;
  }

  function isBlank(value) {
    return value === null || value === undefined || String(value).trim() === '';
  }

  function overlaps(aStart, aEnd, bStart, bEnd) {
    if (!aStart || !aEnd || !bStart || !bEnd) return false;
    return new Date(aStart).getTime() < new Date(bEnd).getTime() && new Date(bStart).getTime() < new Date(aEnd).getTime();
  }

  function levelOf(blocks, warns) {
    if (blocks.length) return 'BLOCK';
    if (warns.length) return 'WARN';
    return 'PASS';
  }

  function reviewShelf(input) {
    var blocks = [];
    var warns = [];
    var changing = [];
    var unchanged = [];
    var mismatched = [];
    var productIds = input.productIds || [];
    var professionIds = input.professionIds || [];
    var target = input.action === 'OFF' ? 'off' : 'on';
    if (!productIds.length) blocks.push({ code: 'NO_PRODUCT', message: '请先选择至少一个班型' });
    if (!professionIds.length) blocks.push({ code: 'NO_PROFESSION', message: '请先勾选至少一个专业' });
    professionIds.forEach(function (professionId) {
      var covered = productIds.filter(function (productId) {
        var product = find(input.products, productId);
        return product && product.covers.indexOf(professionId) >= 0;
      });
      if (!covered.length) {
        if (productIds.length) mismatched.push({ professionId: professionId, name: professionName(input.professions, professionId) });
        return;
      }
      covered.forEach(function (productId) {
        var product = find(input.products, productId);
        var current = (input.statuses && input.statuses[keyOf(productId, professionId)]) || 'off';
        var row = {
          productId: productId,
          professionId: professionId,
          productName: product.name,
          professionName: professionName(input.professions, professionId),
          from: current,
          to: target
        };
        if (current === target) unchanged.push(row);
        else changing.push(row);
      });
    });
    if (mismatched.length) warns.push({ code: 'MISMATCH', message: mismatched.length + ' 个专业不在所选班型的覆盖范围内，执行时会跳过' });
    if (unchanged.length) warns.push({ code: 'UNCHANGED', message: unchanged.length + ' 个组合已经是目标状态，不会重复执行' });
    if (productIds.length && professionIds.length && !changing.length) {
      blocks.push({ code: 'NO_CHANGE', message: '没有状态会改变的组合，请调整范围后再提交' });
    }
    if (isBlank(input.start)) blocks.push({ code: 'NO_START', message: '请选择生效时间' });
    if (isBlank(input.end)) blocks.push({ code: 'NO_END', message: '请选择截止时间' });
    if (!isBlank(input.start) && !isBlank(input.end) && new Date(input.end).getTime() <= new Date(input.start).getTime()) {
      blocks.push({ code: 'DATE_ORDER', message: '截止时间不能早于生效时间' });
    }
    return { level: levelOf(blocks, warns), changing: changing, unchanged: unchanged, mismatched: mismatched, blocks: blocks, warns: warns };
  }

  function nextPrice(basePrice, mode, raw) {
    var base = Number(basePrice);
    if (isBlank(raw)) return NaN;
    var value = Number(raw);
    if (!Number.isFinite(base) || !Number.isFinite(value)) return NaN;
    if (mode === 'PERCENT') return Math.round(base * (1 - value / 100));
    if (mode === 'FIXED') return Math.round(value);
    return Math.round(base - value);
  }

  function reviewPrice(input) {
    var blocks = [];
    var warns = [];
    var rows = [];
    var mismatched = [];
    var productIds = input.productIds || [];
    var professionIds = input.professionIds || [];
    if (isBlank(input.value) || !(Number(input.value) > 0)) blocks.push({ code: 'NO_VALUE', message: '请一次填好大于 0 的调价数字' });
    if (input.mode === 'PERCENT' && Number(input.value) >= 100) blocks.push({ code: 'PERCENT', message: '下调比例不能达到或超过 100%' });
    if (!productIds.length) blocks.push({ code: 'NO_PRODUCT', message: '请先选择至少一个班型' });
    if (!professionIds.length) blocks.push({ code: 'NO_PROFESSION', message: '请先勾选至少一个专业' });
    professionIds.forEach(function (professionId) {
      var covered = productIds.filter(function (productId) {
        var product = find(input.products, productId);
        return product && product.covers.indexOf(professionId) >= 0;
      });
      if (!covered.length) {
        if (productIds.length) mismatched.push({ professionId: professionId, name: professionName(input.professions, professionId) });
        return;
      }
      covered.forEach(function (productId) {
        var product = find(input.products, productId);
        var next = nextPrice(product.price, input.mode, input.value);
        rows.push({
          productId: productId,
          professionId: professionId,
          productName: product.name,
          professionName: professionName(input.professions, professionId),
          from: product.price,
          to: next
        });
        if (Number.isFinite(next) && next <= 0) blocks.push({ code: 'ZERO', message: product.name + ' 调整后售价不能小于或等于 0' });
      });
    });
    if (mismatched.length) warns.push({ code: 'MISMATCH', message: mismatched.length + ' 个专业不在覆盖范围内，执行时会跳过' });
    if (productIds.length && professionIds.length && !rows.length) blocks.push({ code: 'NO_COMBO', message: '已选专业均不在商品覆盖范围内' });
    if (isBlank(input.start)) blocks.push({ code: 'NO_START', message: '请选择生效时间' });
    var seen = {};
    blocks = blocks.filter(function (item) {
      if (seen[item.code + item.message]) return false;
      seen[item.code + item.message] = true;
      return true;
    });
    return { level: levelOf(blocks, warns), rows: rows, mismatched: mismatched, blocks: blocks, warns: warns };
  }

  function reviewCoupon(input) {
    var blocks = [];
    var warns = [];
    var valid = [];
    var mismatched = [];
    var productIds = input.productIds || [];
    var professionIds = input.professionIds || [];
    var threshold = Number(input.threshold);
    var amount = Number(input.amount);
    if (!(threshold > 0)) blocks.push({ code: 'THRESHOLD', message: '请填写大于 0 的使用门槛' });
    if (!(amount > 0)) blocks.push({ code: 'AMOUNT', message: '请填写大于 0 的优惠额度' });
    if (input.mode !== 'percent' && threshold > 0 && amount >= threshold) {
      blocks.push({ code: 'OVER', message: '减免金额必须小于使用门槛' });
    }
    if (input.mode === 'percent' && amount >= 100) blocks.push({ code: 'PERCENT', message: '折扣比例不能达到或超过 100%' });
    if (!productIds.length) blocks.push({ code: 'NO_PRODUCT', message: '请选择适用商品' });
    if (!professionIds.length) blocks.push({ code: 'NO_PROFESSION', message: '请选择项目与专业' });
    professionIds.forEach(function (professionId) {
      var covered = productIds.filter(function (productId) {
        var product = find(input.products, productId);
        return product && product.covers.indexOf(professionId) >= 0;
      });
      if (!covered.length) {
        if (productIds.length) mismatched.push({ professionId: professionId, name: professionName(input.professions, professionId) });
        return;
      }
      covered.forEach(function (productId) {
        valid.push({ product: find(input.products, productId), professionName: professionName(input.professions, professionId) });
      });
    });
    if (mismatched.length) warns.push({ code: 'MISMATCH', message: mismatched.length + ' 个专业不在商品覆盖范围内，会跳过' });
    if (productIds.length && professionIds.length && !valid.length) blocks.push({ code: 'NO_COMBO', message: '没有可生效的商品 × 专业' });
    if (isBlank(input.start) || isBlank(input.end)) blocks.push({ code: 'NO_TIME', message: '请填写有效期' });
    if (!isBlank(input.start) && !isBlank(input.end) && new Date(input.end).getTime() <= new Date(input.start).getTime()) {
      blocks.push({ code: 'DATE_ORDER', message: '结束时间不能早于开始时间' });
    }
    return { level: levelOf(blocks, warns), valid: valid, mismatched: mismatched, blocks: blocks, warns: warns };
  }

  function reviewAd(draft, ads) {
    var blocks = [];
    if (isBlank(draft.name)) blocks.push({ code: 'NAME', message: '请填写素材名称' });
    if (isBlank(draft.placement)) blocks.push({ code: 'PLACE', message: '请选择投放位置' });
    if (isBlank(draft.projectId)) blocks.push({ code: 'PROJECT', message: '请先选定项目' });
    if (isBlank(draft.sort)) blocks.push({ code: 'SORT', message: '请填写排序' });
    if (isBlank(draft.start) || isBlank(draft.end)) blocks.push({ code: 'TIME', message: '请填写投放时间' });
    if (!isBlank(draft.start) && !isBlank(draft.end) && new Date(draft.end).getTime() <= new Date(draft.start).getTime()) {
      blocks.push({ code: 'DATE_ORDER', message: '结束时间不能早于开始时间' });
    }
    if (!/^https:\/\//.test(draft.url || '')) blocks.push({ code: 'URL', message: '点击去向的外链必须是完整的 https:// 地址' });
    (ads || []).forEach(function (ad) {
      if (ad.placement === draft.placement && ad.projectId === draft.projectId && String(ad.sort) === String(draft.sort) && overlaps(draft.start, draft.end, ad.start, ad.end)) {
        blocks.push({ code: 'SORT', message: '同一位置、同一项目、重叠时间内的排序不能重复' });
      }
    });
    var seen = {};
    blocks = blocks.filter(function (item) {
      if (seen[item.message]) return false;
      seen[item.message] = true;
      return true;
    });
    return { level: blocks.length ? 'BLOCK' : 'PASS', blocks: blocks };
  }

  function reviewEntry(row, entries) {
    var blocks = [];
    if (isBlank(row.name)) blocks.push({ code: 'NAME', message: '请填写入口名称' });
    if (row.mode === 'app' && isBlank(row.target)) blocks.push({ code: 'TARGET', message: '站内去向还没选到具体页面，不能启用' });
    if (row.mode === 'web' && !/^https:\/\//.test(row.url || '')) blocks.push({ code: 'URL', message: '外链必须是完整的 https:// 地址' });
    if (row.mode === 'mini' && (isBlank(row.appId) || isBlank(row.path))) blocks.push({ code: 'MINI', message: '小程序要同时填写标识和页面路径' });
    (entries || []).forEach(function (other) {
      if (other.id === row.id || other.status !== 'on') return;
      if (other.position === row.position && other.projectId === row.projectId && overlaps(row.start, row.end, other.start, other.end)) {
        blocks.push({ code: 'CONFLICT', message: '同一位置、同一项目的有效期重叠，启用前要先错开' });
      }
    });
    return { level: blocks.length ? 'BLOCK' : 'PASS', blocks: blocks };
  }

  function createState() {
    return {
      screen: 'cover',
      page: 'shelf',
      projectView: 'projects',
      projectQuery: '',
      professionQuery: '',
      professionProjectId: '',
      professionStatus: 'on',
      archiveQuery: '',
      childProfessionId: '',
      childFilter: 'all',
      projects: clone(PROJECTS),
      professions: clone(PROFESSIONS),
      statuses: clone(INITIAL_STATUS),
      shelf: { action: 'ON', productIds: [], professionIds: [], start: '', end: '' },
      price: { mode: 'REDUCE', value: '', productIds: [], professionIds: [], start: '' },
      coupon: { mode: 'amount', threshold: '', amount: '', productIds: [], professionIds: [], start: '', end: '' },
      adForm: { name: '', placement: '首页轮播', projectId: 'B-01', sort: '2', start: '', end: '', url: '' },
      ads: [
        { id: 'A-01', name: '营建资格开班', placement: '首页轮播', projectId: 'B-01', sort: 1, start: '2026-03-01T00:00', end: '2026-05-31T23:00', url: 'https://example.com/build', status: 'on' },
        { id: 'A-02', name: '财会资格季报', placement: '开屏', projectId: 'B-02', sort: 1, start: '2026-03-01T00:00', end: '2026-04-30T23:00', url: 'https://example.com/books', status: 'off' }
      ],
      adStatus: 'on',
      entries: [
        { id: 'E-01', name: '资格估分', position: '金刚区', projectId: 'B-01', mode: 'app', target: '估分页', url: '', appId: '', path: '', start: '2026-03-01T00:00', end: '2026-08-01T00:00', status: 'on' },
        { id: 'E-02', name: '冲刺资料', position: '磁片区', projectId: 'B-01', mode: 'app', target: '', url: '', appId: '', path: '', start: '2026-03-01T00:00', end: '2026-08-01T00:00', status: 'off' },
        { id: 'E-03', name: '规章速查', position: '金刚区', projectId: 'B-03', mode: 'web', target: '', url: 'https://example.com/rules', appId: '', path: '', start: '2026-03-01T00:00', end: '2026-08-01T00:00', status: 'on' }
      ],
      entryPosition: '全部',
      categories: [
        { id: 'AC-01', name: '开班活动', sort: 1, status: 'on' },
        { id: 'AC-02', name: '季末活动', sort: 2, status: 'off' }
      ],
      activities: [
        { id: 'ACT-01', name: '营建春季开班', category: '开班活动', projectId: 'B-01', status: 'on' }
      ],
      feedback: [
        { id: 'F-01', topic: '课程目录找不到专业', status: '待回复', reply: '' },
        { id: 'F-02', topic: '优惠券门槛说明不清楚', status: '已回复', reply: '已在确认页补充门槛与额度的关系。' }
      ],
      feedbackQuery: '',
      tools: [
        { name: '条文检索', questions: 4 },
        { name: '案例对照', questions: 3 },
        { name: '错题整理', questions: 2 },
        { name: '计划生成', questions: 5 },
        { name: '表述润色', questions: 1 },
        { name: '模拟问答', questions: 6 }
      ],
      lessons: [
        { id: 'T-01', name: '营建入门体验', lessons: ['结构第一讲', '造价第二讲'], status: 'on' }
      ],
      filters: [
        { id: 'PF-01', name: '资格类型', values: '营建 / 财会 / 规章' }
      ],
      hotwords: [
        { id: 'H-01', word: '系统班', uses: 3 }
      ],
      agreements: [
        { id: 'G-01', name: '学习协议', status: 'on' }
      ],
      freight: [
        { id: 'FR-01', name: '纸质讲义', rule: '满 99 包邮' }
      ],
      logs: [],
      dialog: null,
      toast: '',
      undo: null,
      legacyNote: '',
      banner: '',
      focusId: ''
    };
  }

  var state = createState();
  var root = null;

  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function statusTag(status) {
    if (status === 'on') return '<span class="tag on">上架</span>';
    if (status === 'off') return '<span class="tag off">已下架</span>';
    return '<span class="tag">' + esc(status) + '</span>';
  }

  function buttons(items) {
    return items.map(function (item) {
      var attrs = item.attrs || '';
      return '<button type="button" class="' + (item.className || 'ghost') + '" ' + attrs + '>' + item.label + '</button>';
    }).join('');
  }

  function pageHead(kicker, title, text) {
    return '<header class="page-head"><p class="kicker">' + esc(kicker) + '</p><h1>' + esc(title) + '</h1><p>' + esc(text) + '</p></header>';
  }

  function flags(result) {
    return (result.blocks || []).map(function (item) {
      return '<p class="flag block">' + esc(item.message) + '</p>';
    }).join('') + (result.warns || []).map(function (item) {
      return '<p class="flag warn">' + esc(item.message) + '</p>';
    }).join('');
  }

  function impactClass(level) {
    if (level === 'BLOCK') return 'is-block';
    if (level === 'WARN') return 'is-warn';
    return 'is-ok';
  }

  function checkboxList(name, items, selected, labelOf) {
    return '<div class="choices">' + items.map(function (item) {
      var checked = selected.indexOf(item.id) >= 0 ? ' checked' : '';
      return '<label class="choice"><input type="checkbox" data-check="' + name + '" value="' + esc(item.id) + '"' + checked + '><span>' + labelOf(item) + '</span></label>';
    }).join('') + '</div>';
  }

  function productChoices(selected) {
    return checkboxList('product', PRODUCTS, selected, function (item) {
      var names = item.covers.map(function (id) { return professionName(state.professions, id); }).join('、');
      return '<strong>' + esc(item.name) + '</strong><small>覆盖 ' + esc(names) + ' · ¥' + item.price + '</small>';
    });
  }

  function professionChoices(selected) {
    var html = '';
    state.projects.filter(function (item) { return item.status === 'on'; }).forEach(function (project) {
      var rows = state.professions.filter(function (item) { return item.projectId === project.id && item.status === 'on'; });
      if (!rows.length) return;
      html += '<p class="line-name">' + esc(project.name) + '</p>' + checkboxList('profession', rows, selected, function (item) {
        return esc(item.name);
      });
    });
    return html;
  }

  function coverHtml() {
    return '<div class="cover"><p class="disclaimer">' + esc(DISCLAIMER) + '</p>' +
      '<p class="kicker">作品说明</p><h1>运营工作台</h1>' +
      '<p class="lead">同一套业务规则。旧后台在长表里逐行改，新工作台先定位项目，确认前算清真正会变的「商品 × 专业」。</p>' +
      '<div class="compare"><article class="old"><p class="eyebrow">改之前</p><h2>旧后台</h2><ol>' +
      '<li>上架和已下架混在一张长表里。</li>' +
      '<li>一次只能点一行。</li>' +
      '<li>确认框只有一句「确定上架吗」，不显示名称、编号，也不说明会影响哪些专业。</li>' +
      '</ol><table class="mini-table"><thead><tr><th>商品</th><th>状态</th></tr></thead><tbody>' +
      '<tr><td>结构系统班</td><td>已下架</td></tr><tr><td>造价案例班</td><td>已下架</td></tr><tr><td>账务系统班</td><td>上架</td></tr>' +
      '</tbody></table><div class="weak-quote"><b>确定上架此商品吗？</b>弹窗里没有对象，也没有影响范围。</div></article>' +
      '<article><p class="eyebrow">改之后</p><h2>新工作台</h2><ol>' +
      '<li>先选定项目，再区分上架、已下架和全部。</li>' +
      '<li>基础资料、运营管理和商品动作分成三组。</li>' +
      '<li>批量上架前列出会改的组合、已经是目标状态的组合，以及覆盖不上、会被跳过的专业。</li>' +
      '<li>时间颠倒、没有可改组合时不能提交。确认之后可以撤回。</li>' +
      '</ol><p class="cover-note">菜单仍按原有分组保留。商品推荐在总版里本来就还没迁入，这里也不编造。</p></article></div>' +
      '<div class="actions"><button type="button" class="ghost" data-go="legacy">先看旧后台</button>' +
      '<button type="button" class="primary" data-go="workbench" data-page="shelf">进入新工作台，做同一批上架</button></div></div>';
  }

  function legacyHtml() {
    var rows = PRODUCTS.map(function (product) {
      var anyOff = product.covers.some(function (professionId) { return state.statuses[keyOf(product.id, professionId)] !== 'on'; });
      return '<tr><td>' + esc(product.name) + '</td><td>' + (anyOff ? statusTag('off') : statusTag('on')) + '</td><td>' +
        '<button type="button" class="row-btn" data-legacy="' + esc(product.id) + '">上架</button></td></tr>';
    }).join('');
    return '<div class="legacy"><p class="disclaimer">' + esc(DISCLAIMER) + '</p><div class="legacy-bar"><strong>旧后台</strong><span>长表 · 逐行操作</span><div class="actions">' +
      '<button type="button" class="ghost" data-go="cover">返回说明</button>' +
      '<button type="button" class="primary" data-go="workbench" data-page="shelf" data-hero="1">用新工作台做同一批</button></div></div>' +
      '<main>' + pageHead('对照', '一次只能改一行', '下面用的是同一套虚构商品。点「上架」会看到旧确认框：没有名称，没有专业，也没有组合数量。') +
      '<div class="card table-wrap"><table><thead><tr><th>商品</th><th>状态</th><th>操作</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="caption">' + esc(state.legacyNote || '上架和已下架混在一起。确认之前看不到「商品 × 专业」。') + '</p>' +
      dialogHtml() + '</main></div>';
  }

  function navHtml() {
    return '<nav class="nav">' + NAV.map(function (group) {
      var lastSub = '';
      var items = group.items.map(function (item) {
        var sub = '';
        if (item.sub && item.sub !== lastSub) {
          lastSub = item.sub;
          sub = '<p class="sub">' + esc(item.sub) + '</p>';
        }
        var current = state.page === item.id ? ' aria-current="page"' : '';
        var nested = item.sub ? ' nested' : '';
        return sub + '<button type="button" class="' + nested.trim() + '" data-page="' + item.id + '"' + current + '>' + esc(item.label) + '</button>';
      }).join('');
      return '<p class="group">' + esc(group.group) + '</p>' + items;
    }).join('') + '</nav>';
  }

  function workbenchHtml() {
    return '<div class="app"><p class="disclaimer">' + esc(DISCLAIMER) + '</p><header class="topbar"><div class="brand"><span class="mark">台</span><span><strong>运营工作台</strong><small>虚构目录</small></span></div>' +
      '<button type="button" class="linkish" data-go="cover">返回前后对照</button><span class="who">当前操作人：演示账号</span></header><div class="body">' +
      navHtml() + '<main class="main">' + (state.banner ? '<p class="banner">' + esc(state.banner) + '</p>' : '') + pageHtml() + '</main></div>' +
      drawerHtml() + toastHtml() + dialogHtml() + '</div>';
  }

  function pageHtml() {
    if (state.page === 'projects') return pageProjects();
    if (state.page === 'catalog') return pageCatalog();
    if (state.page === 'shelf') return pageShelf();
    if (state.page === 'price') return pagePrice();
    if (state.page === 'ads') return pageAds();
    if (state.page === 'entries') return pageEntries();
    if (state.page === 'ai') return pageAi();
    if (state.page === 'activity-categories') return pageCategories();
    if (state.page === 'activities') return pageActivities();
    if (state.page === 'feedback') return pageFeedback();
    if (state.page === 'coupon') return pageCoupon();
    if (state.page === 'trial') return pageTrial();
    if (state.page === 'recommend') return pageRecommend();
    if (state.page === 'product-list') return pageProductList();
    if (state.page === 'filters') return pageSimple('商品与营销', 'PC 筛选', '筛选条件按资格类型维护，不和上下架混在同一张表。', state.filters, ['名称', '可选值'], function (row) {
      return '<td>' + esc(row.name) + '</td><td>' + esc(row.values) + '</td>';
    });
    if (state.page === 'hotwords') return pageSimple('商品与营销', '售卖热词', '热词单独维护。删除前要知道还有多少商品在用。', state.hotwords, ['热词', '引用商品'], function (row) {
      return '<td>' + esc(row.word) + '</td><td class="money">' + row.uses + '</td>';
    });
    if (state.page === 'agreements') return pageSimple('商品与营销', '协议管理', '协议只有启用和停用，不承担商品上下架。', state.agreements, ['协议', '状态'], function (row) {
      return '<td>' + esc(row.name) + '</td><td>' + statusTag(row.status) + '</td>';
    });
    if (state.page === 'freight') return pageSimple('商品与营销', '运费管理', '运费规则按商品类型单独配置。', state.freight, ['类型', '规则'], function (row) {
      return '<td>' + esc(row.name) + '</td><td>' + esc(row.rule) + '</td>';
    });
    return pageShelf();
  }

  function pageProjects() {
    var view = state.projectView;
    var tabs = '<div class="seg" role="tablist">' + [
      ['projects', '项目总览'],
      ['professions', '专业'],
      ['quality', '信息待补充'],
      ['archive', '已下架']
    ].map(function (item) {
      return '<button type="button" data-view="' + item[0] + '" aria-pressed="' + (view === item[0]) + '">' + item[1] + '</button>';
    }).join('') + '</div>';
    return pageHead('基础资料', '项目管理', '项目是地图，专业挂在项目下面，子级再往下分。日常列表只看上架，已下架不混进来。') + tabs + projectBody();
  }

  function projectBody() {
    if (state.projectView === 'professions') return professionBody();
    if (state.projectView === 'quality') {
      var rows = state.professions.filter(function (item) { return item.life; });
      return '<div class="card table-wrap"><table><thead><tr><th>专业 ID</th><th>名称</th><th>所属项目</th><th>缺少内容</th></tr></thead><tbody>' +
        rows.map(function (row) {
          return '<tr><td>' + esc(row.id) + '</td><td>' + esc(row.name || '（空）') + '</td><td>' + esc(projectName(state.projects, row.projectId)) + '</td><td><span class="tag warn">' + esc(row.life) + '</span></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    if (state.projectView === 'archive') {
      var query = state.archiveQuery.trim();
      var archived = state.projects.filter(function (item) { return item.status === 'off'; })
        .concat(state.professions.filter(function (item) { return item.status === 'off'; }))
        .filter(function (item) { return !query || (item.name + item.id).indexOf(query) >= 0; });
      return '<div class="toolbar"><input id="archive-query" type="search" placeholder="搜索已下架名称或 ID" value="' + esc(state.archiveQuery) + '"></div>' +
        '<div class="card table-wrap"><table><thead><tr><th>类型</th><th>ID</th><th>名称</th><th>操作</th></tr></thead><tbody>' +
        (archived.map(function (item) {
          var kind = item.projectId === undefined ? '项目' : '专业';
          return '<tr><td>' + kind + '</td><td>' + esc(item.id) + '</td><td>' + esc(item.name) + '</td><td><button type="button" class="row-btn" data-restore="' + esc(item.id) + '">重新上架</button></td></tr>';
        }).join('') || '<tr><td colspan="4" class="empty">还没有下架记录</td></tr>') +
        '</tbody></table></div>';
    }
    var query = state.projectQuery.trim();
    var visible = state.projects.filter(function (item) { return item.status === 'on' && (!query || (item.name + item.id).indexOf(query) >= 0); });
    return '<div class="toolbar"><input id="project-query" type="search" placeholder="搜索上架项目名称或 ID" value="' + esc(state.projectQuery) + '"></div>' +
      '<div class="card table-wrap"><table><thead><tr><th>项目 ID</th><th>项目名称</th><th>排序</th><th>状态</th><th>操作</th></tr></thead><tbody>' +
      visible.map(function (item) {
        return '<tr><td>' + esc(item.id) + '</td><td><strong>' + esc(item.name) + '</strong></td><td>' + item.sort + '</td><td>' + statusTag('on') + '</td><td><button type="button" class="row-btn" data-archive="' + esc(item.id) + '" data-kind="project">下架</button></td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function professionBody() {
    var counts = {};
    state.professions.forEach(function (item) {
      if (!item.projectId) return;
      counts[item.projectId] = counts[item.projectId] || { on: 0, off: 0 };
      counts[item.projectId][item.status] += 1;
    });
    var map = state.projects.filter(function (item) { return item.status === 'on'; }).map(function (item) {
      var count = counts[item.id] || { on: 0, off: 0 };
      var pressed = state.professionProjectId === item.id;
      return '<button type="button" class="map-card" data-project="' + esc(item.id) + '" aria-pressed="' + pressed + '"><strong>' + esc(item.name) + '</strong><small>' + count.on + ' 条上架' + (count.off ? ' · ' + count.off + ' 条下架' : '') + '</small></button>';
    }).join('');
    var body = '<section class="card" style="margin-bottom:12px"><h2>项目地图</h2><div class="map-grid" style="margin-top:10px">' + map + '</div></section>';
    if (!state.professionProjectId) return body + '<p class="empty">请先点一个项目。选中后再切上架、已下架和全部。</p>';
    var project = find(state.projects, state.professionProjectId);
    var rows = state.professions.filter(function (item) {
      if (item.projectId !== state.professionProjectId) return false;
      if (state.professionStatus !== 'all' && item.status !== state.professionStatus) return false;
      var query = state.professionQuery.trim();
      return !query || (item.name + item.id).indexOf(query) >= 0;
    });
    body += '<div class="toolbar"><input id="profession-query" type="search" placeholder="在「' + esc(project.name) + '」里搜索" value="' + esc(state.professionQuery) + '">' +
      '<div class="seg">' + [['on', '上架'], ['off', '已下架'], ['all', '全部']].map(function (item) {
        return '<button type="button" data-profession-status="' + item[0] + '" aria-pressed="' + (state.professionStatus === item[0]) + '">' + item[1] + '</button>';
      }).join('') + '</div></div>';
    body += '<div class="card table-wrap"><table><thead><tr><th>专业 ID</th><th>专业名称</th><th>状态</th><th>操作</th></tr></thead><tbody>' +
      (rows.map(function (item) {
        return '<tr><td>' + esc(item.id) + '</td><td><strong>' + esc(item.name) + '</strong></td><td>' + statusTag(item.status) + '</td><td>' +
          '<button type="button" class="row-btn" data-children="' + esc(item.id) + '">子级管理</button>' +
          (item.status === 'on'
            ? '<button type="button" class="row-btn" data-archive="' + esc(item.id) + '" data-kind="profession">下架</button>'
            : '<button type="button" class="row-btn" data-restore="' + esc(item.id) + '">重新上架</button>') +
          '</td></tr>';
      }).join('') || '<tr><td colspan="4" class="empty">这个项目在当前状态下没有专业</td></tr>') +
      '</tbody></table></div>';
    return body;
  }

  function pageCatalog() {
    var selectedProducts = state.shelf.productIds;
    var selectedProfessions = state.shelf.professionIds;
    return pageHead('商品与营销', '项目清单', '先看项目和专业，再把选中的班型带到上下架或调价。勾上不等于每个专业都会改。') +
      '<div class="workspace"><section class="panel"><h2>班型</h2>' + productChoices(selectedProducts) +
      '<h2 style="margin-top:16px">专业范围</h2>' + professionChoices(selectedProfessions) +
      '<div class="actions" style="margin-top:14px"><button type="button" class="primary" data-carry="shelf">带到课程上下架</button><button type="button" class="ghost" data-carry="price">带到批量调价</button></div></section>' +
      '<aside class="impact"><h2>当前选择</h2><p class="hint">已选 ' + selectedProducts.length + ' 个班型、' + selectedProfessions.length + ' 个专业。</p></aside></div>';
  }

  function pageShelf() {
    var draft = state.shelf;
    var result = reviewShelf({
      products: PRODUCTS,
      professions: state.professions,
      statuses: state.statuses,
      productIds: draft.productIds,
      professionIds: draft.professionIds,
      action: draft.action,
      start: draft.start,
      end: draft.end
    });
    var rows = result.changing.map(function (row) {
      return '<li class="combo"><span>' + esc(row.productName) + ' × ' + esc(row.professionName) + '</span><span>' + (row.from === 'on' ? '上架' : '已下架') + ' → ' + (row.to === 'on' ? '上架' : '已下架') + '</span></li>';
    }).join('');
    var skipped = result.unchanged.map(function (row) {
      return '<li class="combo"><span>' + esc(row.productName) + ' × ' + esc(row.professionName) + '</span><span>已是目标状态</span></li>';
    }).join('') + result.mismatched.map(function (row) {
      return '<li class="combo"><span>' + esc(row.name) + '</span><span>不在覆盖范围</span></li>';
    }).join('');
    return pageHead('商品与营销', '课程上下架', '规则和班型填一次，专业按项目勾选。确认前只统计覆盖范围内、并且状态真的会变的组合。') +
      '<div class="actions" style="margin-bottom:12px"><button type="button" class="ghost" id="use-hero">填入封面那一批</button></div>' +
      '<div class="workspace"><section class="panel"><fieldset class="field"><legend>本次操作</legend><p class="hint">一次任务只执行一种操作。</p><div class="seg">' +
      '<button type="button" data-shelf-action="ON" aria-pressed="' + (draft.action === 'ON') + '">批量上架</button>' +
      '<button type="button" data-shelf-action="OFF" aria-pressed="' + (draft.action === 'OFF') + '">批量下架</button></div></fieldset>' +
      '<fieldset class="field"><legend>班型商品</legend>' + productChoices(draft.productIds) + '</fieldset>' +
      '<fieldset class="field"><legend>专业范围</legend><p class="hint">班型覆盖不到的专业会标出，执行时跳过。</p>' + professionChoices(draft.professionIds) +
      (result.mismatched.length ? '<button type="button" class="linkish" id="clear-mismatch">去掉不适用专业</button>' : '') + '</fieldset>' +
      '<fieldset class="field"><legend>生效与截止时间</legend><div class="pair"><label>生效<input id="shelf-start" type="datetime-local" value="' + esc(draft.start) + '"></label><label>截止<input id="shelf-end" type="datetime-local" value="' + esc(draft.end) + '"></label></div></fieldset>' +
      '<button type="button" class="primary" id="submit-shelf">确认执行</button></section>' +
      '<aside class="impact ' + impactClass(result.level) + '"><h2>本次将生效</h2><p>实际会改 <b>' + result.changing.length + '</b> 个组合</p>' +
      '<ul class="combo-list">' + (rows || '<li class="combo"><span>还没有会改的组合</span></li>') + '</ul>' +
      (skipped ? '<h2 style="margin-top:12px">不会执行</h2><ul class="combo-list">' + skipped + '</ul>' : '') +
      flags(result) + logHtml() + '</aside></div>';
  }

  function pagePrice() {
    var draft = state.price;
    var result = reviewPrice({
      products: PRODUCTS,
      professions: state.professions,
      productIds: draft.productIds,
      professionIds: draft.professionIds,
      mode: draft.mode,
      value: draft.value,
      start: draft.start
    });
    var rows = result.rows.map(function (row) {
      var bad = !(row.to > 0);
      return '<li class="combo"><span>' + esc(row.productName) + ' × ' + esc(row.professionName) + '</span><span class="money">¥' + row.from + ' → ' + (Number.isFinite(row.to) ? '¥' + row.to : '—') + (bad ? ' · 不能提交' : '') + '</span></li>';
    }).join('');
    return pageHead('商品与营销', '批量调价', '数字一次填好。确认之前先看见真正会改价的「商品 × 专业」。') +
      '<div class="workspace"><section class="panel"><fieldset class="field"><legend>调价规则</legend><div class="seg">' +
      [['REDUCE', '减免固定金额'], ['PERCENT', '按比例下调'], ['FIXED', '设置统一价格']].map(function (item) {
        return '<button type="button" data-price-mode="' + item[0] + '" aria-pressed="' + (draft.mode === item[0]) + '">' + item[1] + '</button>';
      }).join('') + '</div><label class="field-line">数字<input id="price-value" type="number" min="0" value="' + esc(draft.value) + '"></label></fieldset>' +
      '<fieldset class="field"><legend>班型商品</legend>' + productChoices(draft.productIds) + '</fieldset>' +
      '<fieldset class="field"><legend>专业范围</legend>' + professionChoices(draft.professionIds) + '</fieldset>' +
      '<label class="field-line">生效时间<input id="price-start" type="datetime-local" value="' + esc(draft.start) + '"></label>' +
      '<div class="actions" style="margin-top:14px"><button type="button" class="primary" id="submit-price">确认调价</button></div></section>' +
      '<aside class="impact ' + impactClass(result.level) + '"><h2>调整后</h2><ul class="combo-list">' + (rows || '<li class="combo"><span>还没有可改价的组合</span></li>') + '</ul>' + flags(result) + '</aside></div>';
  }

  function pageAds() {
    var visible = state.ads.filter(function (item) { return state.adStatus === 'all' || item.status === state.adStatus; });
    var form = state.adForm;
    var review = reviewAd(form, state.ads);
    return pageHead('运营管理', '广告素材', '按「放在哪里、点去哪里、何时投放」来写。同一位置和项目里，重叠时间内的排序不能重复。') +
      '<div class="seg">' + [['on', '使用中'], ['off', '已下架'], ['all', '全部']].map(function (item) {
        return '<button type="button" data-ad-status="' + item[0] + '" aria-pressed="' + (state.adStatus === item[0]) + '">' + item[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="workspace"><div class="card table-wrap"><table><thead><tr><th>素材</th><th>位置</th><th>项目</th><th>排序</th><th>状态</th></tr></thead><tbody>' +
      visible.map(function (item) {
        return '<tr><td>' + esc(item.name) + '</td><td>' + esc(item.placement) + '</td><td>' + esc(projectName(state.projects, item.projectId)) + '</td><td>' + item.sort + '</td><td>' + statusTag(item.status) + '</td></tr>';
      }).join('') + '</tbody></table></div><form class="editor" id="ad-form"><h2>新增素材</h2>' +
      '<label class="field-line">名称<input id="ad-name" type="text" value="' + esc(form.name) + '"></label>' +
      '<div class="pair"><label>位置<select id="ad-placement"><option' + (form.placement === '首页轮播' ? ' selected' : '') + '>首页轮播</option><option' + (form.placement === '开屏' ? ' selected' : '') + '>开屏</option><option' + (form.placement === '悬浮' ? ' selected' : '') + '>悬浮</option></select></label>' +
      '<label>项目<select id="ad-project">' + state.projects.filter(function (item) { return item.status === 'on'; }).map(function (item) {
        return '<option value="' + esc(item.id) + '"' + (form.projectId === item.id ? ' selected' : '') + '>' + esc(item.name) + '</option>';
      }).join('') + '</select></label></div>' +
      '<div class="pair"><label>排序<input id="ad-sort" type="number" value="' + esc(form.sort) + '"></label><label>去向<input id="ad-url" type="url" placeholder="https://" value="' + esc(form.url) + '"></label></div>' +
      '<div class="pair"><label>开始<input id="ad-start" type="datetime-local" value="' + esc(form.start) + '"></label><label>结束<input id="ad-end" type="datetime-local" value="' + esc(form.end) + '"></label></div>' +
      flags(review) + '<div class="actions" style="margin-top:12px"><button type="submit" class="primary">保存到本页</button></div></form></div>';
  }

  function destinationText(row) {
    if (row.mode === 'web') return row.url || '尚未填写外链';
    if (row.mode === 'mini') return row.appId && row.path ? row.appId + ' · ' + row.path : '尚未填写小程序信息';
    return row.target || '尚未配置';
  }

  function pageEntries() {
    var rows = state.entries.filter(function (item) { return state.entryPosition === '全部' || item.position === state.entryPosition; });
    return pageHead('运营管理', '首页入口', '金刚区和磁片区在同一个模块里切换。没有最终去向的入口只能停着，不能启用。') +
      '<div class="seg">' + ['全部', '金刚区', '磁片区'].map(function (item) {
        return '<button type="button" data-entry-position="' + item + '" aria-pressed="' + (state.entryPosition === item) + '">' + item + '</button>';
      }).join('') + '</div>' +
      '<div class="card table-wrap"><table><thead><tr><th>入口</th><th>位置</th><th>去向</th><th>状态</th><th>操作</th></tr></thead><tbody>' +
      rows.map(function (item) {
        return '<tr><td>' + esc(item.name) + '</td><td>' + esc(item.position) + '</td><td>' + esc(destinationText(item)) + '</td><td>' + statusTag(item.status) + '</td><td>' +
          (item.status === 'on'
            ? '<button type="button" class="row-btn" data-entry-off="' + esc(item.id) + '">停用</button>'
            : '<button type="button" class="row-btn" data-entry-on="' + esc(item.id) + '">启用</button>') +
          '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function pageAi() {
    return pageHead('运营管理', 'AI 工具集', '中部入口固定 6 个。推荐提问可以改，推荐位目前不关联商品。') +
      '<div class="card table-wrap"><table><thead><tr><th>工具</th><th>推荐提问</th></tr></thead><tbody>' +
      state.tools.map(function (item) {
        return '<tr><td>' + esc(item.name) + '</td><td class="money">' + item.questions + ' 条</td></tr>';
      }).join('') + '</tbody></table></div><p class="hint" style="margin-top:10px">推荐管理留空，不在演示里编造关联商品。</p>';
  }

  function pageCategories() {
    return pageHead('运营管理', '活动类目', '类目只负责分组和排序。具体活动进「配置活动」。') +
      '<div class="card table-wrap"><table><thead><tr><th>类目</th><th>排序</th><th>状态</th></tr></thead><tbody>' +
      state.categories.map(function (item) {
        return '<tr><td>' + esc(item.name) + '</td><td>' + item.sort + '</td><td>' + statusTag(item.status) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function pageActivities() {
    return pageHead('运营管理', '配置活动', '活动挂在类目和项目下面。这里只展示关系，不替代广告和首页入口的去向配置。') +
      '<div class="card table-wrap"><table><thead><tr><th>活动</th><th>类目</th><th>项目</th><th>状态</th></tr></thead><tbody>' +
      state.activities.map(function (item) {
        return '<tr><td>' + esc(item.name) + '</td><td>' + esc(item.category) + '</td><td>' + esc(projectName(state.projects, item.projectId)) + '</td><td>' + statusTag(item.status) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function pageFeedback() {
    var query = state.feedbackQuery.trim();
    var rows = state.feedback.filter(function (item) { return !query || item.topic.indexOf(query) >= 0; });
    return pageHead('运营管理', '意见反馈', '这里是查询和查看回复。没有启用、停用。') +
      '<div class="toolbar"><input id="feedback-query" type="search" placeholder="搜索反馈" value="' + esc(state.feedbackQuery) + '"></div>' +
      '<div class="card table-wrap"><table><thead><tr><th>内容</th><th>状态</th><th>回复</th></tr></thead><tbody>' +
      rows.map(function (item) {
        return '<tr><td>' + esc(item.topic) + '</td><td>' + esc(item.status) + '</td><td>' + esc(item.reply || '—') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function pageCoupon() {
    var draft = state.coupon;
    var result = reviewCoupon({
      products: PRODUCTS,
      professions: state.professions,
      productIds: draft.productIds,
      professionIds: draft.professionIds,
      mode: draft.mode,
      threshold: draft.threshold,
      amount: draft.amount,
      start: draft.start,
      end: draft.end
    });
    return pageHead('运营管理', '优惠券', '四步写在同一页：优惠规则、适用商品、项目与专业、有效期。减免不能大于或等于门槛。') +
      '<div class="workspace"><section class="panel"><fieldset class="field"><legend>1 优惠规则</legend><div class="seg">' +
      '<button type="button" data-coupon-mode="amount" aria-pressed="' + (draft.mode === 'amount') + '">满减</button>' +
      '<button type="button" data-coupon-mode="percent" aria-pressed="' + (draft.mode === 'percent') + '">折扣</button></div>' +
      '<div class="pair"><label>门槛<input id="coupon-threshold" type="number" value="' + esc(draft.threshold) + '"></label><label>' + (draft.mode === 'percent' ? '折扣 %' : '减免') + '<input id="coupon-amount" type="number" value="' + esc(draft.amount) + '"></label></div></fieldset>' +
      '<fieldset class="field"><legend>2 适用商品</legend>' + productChoices(draft.productIds) + '</fieldset>' +
      '<fieldset class="field"><legend>3 项目与专业</legend>' + professionChoices(draft.professionIds) + '</fieldset>' +
      '<fieldset class="field"><legend>4 有效期</legend><div class="pair"><label>开始<input id="coupon-start" type="datetime-local" value="' + esc(draft.start) + '"></label><label>结束<input id="coupon-end" type="datetime-local" value="' + esc(draft.end) + '"></label></div></fieldset>' +
      '<button type="button" class="primary" id="submit-coupon">确认优惠</button></section>' +
      '<aside class="impact ' + impactClass(result.level) + '"><h2>将作用于</h2><p><b>' + result.valid.length + '</b> 个组合</p>' + flags(result) + '</aside></div>';
  }

  function pageTrial() {
    return pageHead('运营管理', '引流课', '体验课是引流任务，下面挂具体小节。任务和商品上下架不是同一件事。') +
      '<div class="card table-wrap"><table><thead><tr><th>任务</th><th>小节</th><th>状态</th></tr></thead><tbody>' +
      state.lessons.map(function (item) {
        return '<tr><td>' + esc(item.name) + '</td><td>' + esc(item.lessons.join('、')) + '</td><td>' + statusTag(item.status) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function pageRecommend() {
    return pageHead('运营管理', '商品推荐', '这一项在总版里尚未迁入。') +
      '<section class="migration"><strong>商品推荐尚未迁入本期演示</strong><p>真实后台里它在运营管理下。接入之后按原推荐规则读写，不在这里编造推荐商品。</p></section>';
  }

  function pageProductList() {
    return pageHead('商品与营销', '商品列表', '商品清单负责查看和发起动作。项目、专业的基础资料在「项目管理」，不在这里改。') +
      '<div class="card table-wrap"><table><thead><tr><th>商品</th><th>售价</th><th>覆盖专业</th><th>组合状态</th></tr></thead><tbody>' +
      PRODUCTS.map(function (item) {
        var names = item.covers.map(function (id) {
          var status = state.statuses[keyOf(item.id, id)] === 'on' ? '上架' : '已下架';
          return professionName(state.professions, id) + ' ' + status;
        }).join('、');
        return '<tr><td>' + esc(item.name) + '</td><td class="money">¥' + item.price + '</td><td>' + esc(names) + '</td><td>' + item.covers.length + ' 个组合</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function pageSimple(kicker, title, text, rows, heads, cell) {
    return pageHead(kicker, title, text) + '<div class="card table-wrap"><table><thead><tr>' + heads.map(function (head) {
      return '<th>' + esc(head) + '</th>';
    }).join('') + '</tr></thead><tbody>' + rows.map(function (row) {
      return '<tr>' + cell(row) + '</tr>';
    }).join('') + '</tbody></table></div>';
  }

  function logHtml() {
    if (!state.logs.length) return '';
    return '<h2 style="margin-top:14px">变更记录</h2><ul class="log-list">' + state.logs.map(function (item) {
      return '<li><span>' + esc(item.text) + '</span><time>' + esc(item.time) + '</time></li>';
    }).join('') + '</ul>';
  }

  function drawerHtml() {
    if (!state.childProfessionId) return '';
    var parent = find(state.professions, state.childProfessionId);
    if (!parent) return '';
    var rows = (parent.children || []).filter(function (item) {
      return state.childFilter === 'all' || item.status === state.childFilter;
    });
    return '<div class="drawer-back" data-close-drawer="1"></div><aside class="drawer"><div class="toolbar"><div><p class="kicker">子级管理</p><h2>' + esc(parent.name) + '</h2><p class="hint">专业 ID ' + esc(parent.id) + '</p></div>' +
      '<button type="button" class="ghost" data-close-drawer="1">关闭</button></div><div class="seg">' +
      [['all', '全部'], ['on', '上架'], ['off', '已下架']].map(function (item) {
        return '<button type="button" data-child-filter="' + item[0] + '" aria-pressed="' + (state.childFilter === item[0]) + '">' + item[1] + '</button>';
      }).join('') + '</div><div class="table-wrap"><table><thead><tr><th>子级</th><th>排序</th><th>状态</th><th></th></tr></thead><tbody>' +
      rows.map(function (item, index) {
        return '<tr><td>' + esc(item.name) + '</td><td>' + item.sort + '</td><td>' + statusTag(item.status) + '</td><td>' +
          '<button type="button" class="row-btn" data-move="' + esc(item.id) + '" data-dir="-1"' + (index === 0 ? ' disabled' : '') + '>上移</button>' +
          '<button type="button" class="row-btn" data-child-toggle="' + esc(item.id) + '">' + (item.status === 'on' ? '下架' : '上架') + '</button></td></tr>';
      }).join('') + '</tbody></table></div></aside>';
  }

  function toastHtml() {
    if (!state.toast) return '';
    return '<div class="toast" role="status"><span>' + esc(state.toast) + '</span>' +
      (state.undo ? '<button type="button" id="undo">撤回</button>' : '') +
      '<button type="button" id="toast-close">关闭</button></div>';
  }

  function dialogHtml() {
    if (!state.dialog) return '';
    var dialog = state.dialog;
    return '<dialog ' + (dialog.weak ? 'class="weak"' : '') + '><div class="dialog' + (dialog.weak ? ' weak' : '') + '"><h3>' + esc(dialog.title) + '</h3>' + dialog.body +
      '<div class="actions"><button type="button" class="ghost" id="dialog-cancel">' + esc(dialog.cancel || '返回检查') + '</button>' +
      '<button type="button" class="' + (dialog.weak ? 'primary' : 'primary') + '" id="dialog-accept">' + esc(dialog.accept || '确认执行') + '</button></div></div></dialog>';
  }

  function screenHtml() {
    if (state.screen === 'legacy') return legacyHtml();
    if (state.screen === 'workbench') return workbenchHtml();
    return coverHtml();
  }

  function paint() {
    if (!root) return;
    var focusId = state.focusId;
    root.innerHTML = screenHtml();
    var dialog = root.querySelector('dialog');
    if (dialog && state.dialog && !dialog.open) dialog.showModal();
    if (focusId) {
      var el = document.getElementById(focusId);
      if (el) el.focus();
    }
    state.focusId = '';
  }

  function go(screen, page, hero) {
    state.screen = screen;
    state.dialog = null;
    if (page) state.page = page;
    if (hero) {
      state.shelf = clone(HERO);
      state.banner = '已带入封面那一批：结构系统班、造价案例班。账务处理不在覆盖范围内，现场管理已经上架。';
    } else if (screen === 'workbench' && page === 'shelf' && !state.shelf.productIds.length) {
      state.banner = '从封面的同一件事开始。可以先点「填入封面那一批」。';
    }
    paint();
  }

  function openDialog(dialog) {
    state.dialog = dialog;
    paint();
  }

  function closeDialog() {
    state.dialog = null;
    paint();
  }

  function showToast(text, undo) {
    state.toast = text;
    state.undo = undo || null;
    paint();
  }

  function toggleId(list, id, on) {
    var next = list.filter(function (item) { return item !== id; });
    if (on) next.push(id);
    return next;
  }

  function shelfInput() {
    return {
      products: PRODUCTS,
      professions: state.professions,
      statuses: state.statuses,
      productIds: state.shelf.productIds,
      professionIds: state.shelf.professionIds,
      action: state.shelf.action,
      start: state.shelf.start,
      end: state.shelf.end
    };
  }

  function submitShelf() {
    var result = reviewShelf(shelfInput());
    if (result.level === 'BLOCK') {
      state.banner = result.blocks[0].message;
      paint();
      return;
    }
    var list = result.changing.map(function (row) {
      return '<li class="combo"><span>' + esc(row.productName) + ' × ' + esc(row.professionName) + '</span><span>' + (row.from === 'on' ? '上架' : '已下架') + ' → ' + (row.to === 'on' ? '上架' : '已下架') + '</span></li>';
    }).join('');
    var extra = result.mismatched.length ? '<p>' + result.mismatched.length + ' 个不适用专业会跳过。</p>' : '';
    openDialog({
      title: '确认这次' + (state.shelf.action === 'ON' ? '批量上架' : '批量下架') + '？',
      body: '<p>将改 <b>' + result.changing.length + '</b> 个「商品 × 专业」组合。生效 ' + esc(state.shelf.start.replace('T', ' ')) + '，截止 ' + esc(state.shelf.end.replace('T', ' ')) + '。</p><ul class="combo-list">' + list + '</ul>' + extra + '<p>只写在本页，不连接真实系统。</p>',
      action: 'shelf'
    });
  }

  function commitShelf() {
    var result = reviewShelf(shelfInput());
    var previous = clone(state.statuses);
    result.changing.forEach(function (row) {
      state.statuses[keyOf(row.productId, row.professionId)] = row.to;
    });
    state.logs.unshift({ time: '刚刚', text: (state.shelf.action === 'ON' ? '批量上架' : '批量下架') + '，实际影响 ' + result.changing.length + ' 个组合' });
    state.dialog = null;
    state.banner = '';
    showToast('已写入本页。改了 ' + result.changing.length + ' 个组合。', { type: 'status', statuses: previous, log: true });
  }

  function submitPrice() {
    var result = reviewPrice({
      products: PRODUCTS,
      professions: state.professions,
      productIds: state.price.productIds,
      professionIds: state.price.professionIds,
      mode: state.price.mode,
      value: state.price.value,
      start: state.price.start
    });
    if (result.level === 'BLOCK') {
      state.banner = result.blocks[0].message;
      paint();
      return;
    }
    openDialog({
      title: '确认批量调价？',
      body: '<p>将改 <b>' + result.rows.length + '</b> 个组合的价格。只写在本页，不连接真实系统。</p>',
      action: 'price'
    });
  }

  function commitPrice() {
    var result = reviewPrice({
      products: PRODUCTS,
      professions: state.professions,
      productIds: state.price.productIds,
      professionIds: state.price.professionIds,
      mode: state.price.mode,
      value: state.price.value,
      start: state.price.start
    });
    var previous = PRODUCTS.map(function (item) { return { id: item.id, price: item.price }; });
    result.rows.forEach(function (row) {
      var product = find(PRODUCTS, row.productId);
      if (product && row.to > 0) product.price = row.to;
    });
    state.logs.unshift({ time: '刚刚', text: '批量调价，实际影响 ' + result.rows.length + ' 个组合' });
    state.dialog = null;
    state.banner = '';
    showToast('调价已记在本页。', { type: 'price', previous: previous, log: true });
  }

  function submitCoupon() {
    var result = reviewCoupon({
      products: PRODUCTS,
      professions: state.professions,
      productIds: state.coupon.productIds,
      professionIds: state.coupon.professionIds,
      mode: state.coupon.mode,
      threshold: state.coupon.threshold,
      amount: state.coupon.amount,
      start: state.coupon.start,
      end: state.coupon.end
    });
    if (result.level === 'BLOCK') {
      state.banner = result.blocks[0].message;
      paint();
      return;
    }
    openDialog({
      title: '确认这张优惠？',
      body: '<p>作用于 <b>' + result.valid.length + '</b> 个组合。只写在本页，不连接真实系统。</p>',
      action: 'coupon'
    });
  }

  function findProfessionOrProject(id) {
    return find(state.professions, id) || find(state.projects, id);
  }

  function onClick(event) {
    var target = event.target.closest('button, [data-close-drawer]');
    if (!target) return;
    if (target.id === 'dialog-cancel') return closeDialog();
    if (target.id === 'dialog-accept') return acceptDialog();
    if (target.id === 'toast-close') {
      state.toast = '';
      state.undo = null;
      return paint();
    }
    if (target.id === 'undo') return undo();
    if (target.dataset.go) return go(target.dataset.go, target.dataset.page, target.dataset.hero);
    if (target.dataset.page && target.closest('.nav')) {
      state.page = target.dataset.page;
      state.banner = '';
      state.dialog = null;
      return paint();
    }
    if (target.dataset.view) {
      state.projectView = target.dataset.view;
      return paint();
    }
    if (target.dataset.project) {
      state.professionProjectId = target.dataset.project;
      state.professionStatus = 'on';
      return paint();
    }
    if (target.dataset.professionStatus) {
      state.professionStatus = target.dataset.professionStatus;
      return paint();
    }
    if (target.dataset.children) {
      state.childProfessionId = target.dataset.children;
      state.childFilter = 'all';
      return paint();
    }
    if (target.dataset.closeDrawer) {
      state.childProfessionId = '';
      return paint();
    }
    if (target.dataset.childFilter) {
      state.childFilter = target.dataset.childFilter;
      return paint();
    }
    if (target.dataset.childToggle) return toggleChild(target.dataset.childToggle);
    if (target.dataset.move) return moveChild(target.dataset.move, Number(target.dataset.dir));
    if (target.dataset.archive) return askArchive(target.dataset.archive, target.dataset.kind);
    if (target.dataset.restore) return restore(target.dataset.restore);
    if (target.dataset.legacy) return askLegacy(target.dataset.legacy);
    if (target.dataset.carry) {
      state.page = target.dataset.carry;
      state.banner = '已从项目清单带入 ' + state.shelf.productIds.length + ' 个班型、' + state.shelf.professionIds.length + ' 个专业。';
      if (target.dataset.carry === 'price') {
        state.price.productIds = state.shelf.productIds.slice();
        state.price.professionIds = state.shelf.professionIds.slice();
      }
      return paint();
    }
    if (target.dataset.shelfAction) {
      state.shelf.action = target.dataset.shelfAction;
      return paint();
    }
    if (target.dataset.priceMode) {
      state.price.mode = target.dataset.priceMode;
      return paint();
    }
    if (target.dataset.couponMode) {
      state.coupon.mode = target.dataset.couponMode;
      return paint();
    }
    if (target.id === 'use-hero') {
      state.shelf = clone(HERO);
      state.banner = '结构系统班覆盖结构施工和现场管理，造价案例班覆盖工程造价。账务处理会被跳过。';
      return paint();
    }
    if (target.id === 'clear-mismatch') {
      var result = reviewShelf(shelfInput());
      var skip = result.mismatched.map(function (item) { return item.professionId; });
      state.shelf.professionIds = state.shelf.professionIds.filter(function (id) { return skip.indexOf(id) < 0; });
      return paint();
    }
    if (target.id === 'submit-shelf') return submitShelf();
    if (target.id === 'submit-price') return submitPrice();
    if (target.id === 'submit-coupon') return submitCoupon();
    if (target.dataset.adStatus) {
      state.adStatus = target.dataset.adStatus;
      return paint();
    }
    if (target.dataset.entryPosition) {
      state.entryPosition = target.dataset.entryPosition;
      return paint();
    }
    if (target.dataset.entryOn) return enableEntry(target.dataset.entryOn);
    if (target.dataset.entryOff) return setEntry(target.dataset.entryOff, 'off');
  }

  function onChange(event) {
    var el = event.target;
    if (!el) return;
    if (el.dataset && el.dataset.check) {
      if (event.type !== 'change') return;
      var bucket = el.dataset.check === 'product' ? 'productIds' : 'professionIds';
      var owner = state.page === 'price' ? state.price : state.page === 'coupon' ? state.coupon : state.shelf;
      owner[bucket] = toggleId(owner[bucket], el.value, el.checked);
      return paint();
    }
    var isText = el.type === 'text' || el.type === 'search' || el.type === 'number' || el.type === 'url';
    if (isText && event.type !== 'input') return;
    if (el.id === 'shelf-start') state.shelf.start = el.value;
    if (el.id === 'shelf-end') state.shelf.end = el.value;
    if (el.id === 'price-value') state.price.value = el.value;
    if (el.id === 'price-start') state.price.start = el.value;
    if (el.id === 'coupon-threshold') state.coupon.threshold = el.value;
    if (el.id === 'coupon-amount') state.coupon.amount = el.value;
    if (el.id === 'coupon-start') state.coupon.start = el.value;
    if (el.id === 'coupon-end') state.coupon.end = el.value;
    if (el.id === 'project-query') state.projectQuery = el.value;
    if (el.id === 'profession-query') state.professionQuery = el.value;
    if (el.id === 'archive-query') state.archiveQuery = el.value;
    if (el.id === 'feedback-query') state.feedbackQuery = el.value;
    if (el.id === 'ad-name') state.adForm.name = el.value;
    if (el.id === 'ad-placement') state.adForm.placement = el.value;
    if (el.id === 'ad-project') state.adForm.projectId = el.value;
    if (el.id === 'ad-sort') state.adForm.sort = el.value;
    if (el.id === 'ad-url') state.adForm.url = el.value;
    if (el.id === 'ad-start') state.adForm.start = el.value;
    if (el.id === 'ad-end') state.adForm.end = el.value;
    state.focusId = el.id || '';
    paint();
  }

  function onSubmit(event) {
    if (!event.target || event.target.id !== 'ad-form') return;
    event.preventDefault();
    readAdForm();
    var review = reviewAd(state.adForm, state.ads);
    if (review.level === 'BLOCK') {
      state.banner = review.blocks[0].message;
      return paint();
    }
    state.ads.unshift({
      id: 'A-' + String(state.ads.length + 1).padStart(2, '0'),
      name: state.adForm.name,
      placement: state.adForm.placement,
      projectId: state.adForm.projectId,
      sort: Number(state.adForm.sort),
      start: state.adForm.start,
      end: state.adForm.end,
      url: state.adForm.url,
      status: 'off'
    });
    state.adStatus = 'off';
    state.banner = '新素材默认下架，可在「已下架」里查看。只写在本页。';
    state.adForm.name = '';
    state.adForm.url = '';
    paint();
  }

  function readAdForm() {
    ['ad-name', 'ad-placement', 'ad-project', 'ad-sort', 'ad-url', 'ad-start', 'ad-end'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var map = { 'ad-name': 'name', 'ad-placement': 'placement', 'ad-project': 'projectId', 'ad-sort': 'sort', 'ad-url': 'url', 'ad-start': 'start', 'ad-end': 'end' };
      state.adForm[map[id]] = el.value;
    });
  }

  function acceptDialog() {
    var action = state.dialog && state.dialog.action;
    if (action === 'shelf') return commitShelf();
    if (action === 'price') return commitPrice();
    if (action === 'coupon') {
      state.dialog = null;
      return showToast('优惠已记在本页。', null);
    }
    if (action === 'archive') return commitArchive();
    if (action === 'legacy') return commitLegacy();
    closeDialog();
  }

  function askArchive(id, kind) {
    var item = kind === 'project' ? find(state.projects, id) : find(state.professions, id);
    if (!item) return;
    openDialog({
      title: '确认下架「' + item.name + '」？',
      body: '<p>' + (kind === 'project' ? '项目' : '专业') + ' ID ' + esc(item.id) + ' · 上架 → 已下架</p><p>确认后从日常列表移入「已下架」，可以再上架。只写在本页，不连接真实系统。</p>',
      accept: '确认下架',
      action: 'archive',
      targetId: id,
      kind: kind
    });
  }

  function commitArchive() {
    var dialog = state.dialog;
    var item = dialog.kind === 'project' ? find(state.projects, dialog.targetId) : find(state.professions, dialog.targetId);
    if (item) item.status = 'off';
    state.dialog = null;
    showToast('已移入「已下架」。', { type: 'archive', id: dialog.targetId, kind: dialog.kind });
  }

  function restore(id) {
    var item = findProfessionOrProject(id);
    if (item) item.status = 'on';
    showToast('已重新上架。', { type: 'archive', id: id, kind: item && item.projectId === undefined ? 'project' : 'profession', next: 'off' });
  }

  function undo() {
    var undo = state.undo;
    if (!undo) return;
    if (undo.type === 'status') {
      state.statuses = undo.statuses;
      if (undo.log) state.logs.shift();
    }
    if (undo.type === 'price') {
      undo.previous.forEach(function (item) {
        var product = find(PRODUCTS, item.id);
        if (product) product.price = item.price;
      });
      if (undo.log) state.logs.shift();
    }
    if (undo.type === 'archive') {
      var item = undo.kind === 'project' ? find(state.projects, undo.id) : find(state.professions, undo.id);
      if (item) item.status = undo.next || 'on';
    }
    state.undo = null;
    state.toast = '已撤回。';
    paint();
  }

  function askLegacy(productId) {
    state.dialog = {
      weak: true,
      title: '确定上架此商品吗？',
      body: '',
      cancel: '取消',
      accept: '确定',
      action: 'legacy',
      targetId: productId
    };
    paint();
  }

  function commitLegacy() {
    var product = find(PRODUCTS, state.dialog.targetId);
    product.covers.forEach(function (professionId) {
      state.statuses[keyOf(product.id, professionId)] = 'on';
    });
    state.dialog = null;
    state.legacyNote = '只改了「' + product.name + '」这一行。专业是否覆盖、哪些组合其实已经上架，确认框里都没有出现。';
    paint();
  }

  function enableEntry(id) {
    var row = find(state.entries, id);
    var review = reviewEntry(row, state.entries);
    if (review.level === 'BLOCK') {
      state.banner = review.blocks[0].message;
      return paint();
    }
    row.status = 'on';
    state.banner = '';
    showToast('已启用。只写在本页。', null);
  }

  function setEntry(id, status) {
    var row = find(state.entries, id);
    if (row) row.status = status;
    showToast('已停用。', null);
  }

  function toggleChild(id) {
    var parent = find(state.professions, state.childProfessionId);
    var child = parent && find(parent.children, id);
    if (!child) return;
    child.status = child.status === 'on' ? 'off' : 'on';
    paint();
  }

  function moveChild(id, dir) {
    var parent = find(state.professions, state.childProfessionId);
    if (!parent || state.childFilter !== 'all') return;
    var index = parent.children.findIndex(function (item) { return item.id === id; });
    var next = index + dir;
    if (index < 0 || next < 0 || next >= parent.children.length) return;
    var copy = parent.children[index];
    parent.children[index] = parent.children[next];
    parent.children[next] = copy;
    parent.children.forEach(function (item, itemIndex) { item.sort = itemIndex + 1; });
    paint();
  }

  function mount(node) {
    root = node;
    state = createState();
    root.addEventListener('click', onClick);
    root.addEventListener('input', onChange);
    root.addEventListener('change', onChange);
    root.addEventListener('submit', onSubmit);
    paint();
  }

  var api = {
    DISCLAIMER: DISCLAIMER,
    PROJECTS: PROJECTS,
    PROFESSIONS: PROFESSIONS,
    PRODUCTS: PRODUCTS,
    INITIAL_STATUS: INITIAL_STATUS,
    HERO: HERO,
    reviewShelf: reviewShelf,
    reviewPrice: reviewPrice,
    reviewCoupon: reviewCoupon,
    reviewAd: reviewAd,
    reviewEntry: reviewEntry,
    nextPrice: nextPrice,
    createState: createState,
    mount: mount
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document !== 'undefined') {
    var demoRoot = document.getElementById('demo-root');
    if (demoRoot) mount(demoRoot);
  }
})();
