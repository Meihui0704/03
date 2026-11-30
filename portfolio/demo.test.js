const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('./demo.js');

function shelf(overrides) {
  return Object.assign({
    products: app.PRODUCTS,
    professions: app.PROFESSIONS,
    statuses: app.INITIAL_STATUS,
    productIds: app.HERO.productIds,
    professionIds: app.HERO.professionIds,
    action: 'ON',
    start: app.HERO.start,
    end: app.HERO.end
  }, overrides);
}

test('disclaimer states the data is fictional and not connected', () => {
  assert.match(app.DISCLAIMER, /虚构的工程项目、专业和商品/);
  assert.match(app.DISCLAIMER, /不连接任何真实企业系统/);
});

test('hero batch lists only combinations that actually change', () => {
  const result = app.reviewShelf(shelf());
  assert.equal(result.level, 'WARN');
  assert.deepEqual(result.changing.map((row) => row.productName + '×' + row.professionName), [
    '结构系统班×结构施工',
    '造价案例班×工程造价'
  ]);
  assert.equal(result.unchanged.length, 1);
  assert.equal(result.unchanged[0].professionName, '现场管理');
  assert.equal(result.mismatched[0].name, '道路施工');
});

test('shelf blocks an empty change, a reversed window, and a missing time', () => {
  const same = app.reviewShelf(shelf({
    productIds: ['P-01'],
    professionIds: ['S-12']
  }));
  assert.equal(same.level, 'BLOCK');
  assert.ok(same.blocks.some((item) => item.code === 'NO_CHANGE'));

  const reversed = app.reviewShelf(shelf({ end: '2026-04-01T09:00' }));
  assert.ok(reversed.blocks.some((item) => item.code === 'DATE_ORDER'));

  const missing = app.reviewShelf(shelf({ start: '', end: '' }));
  assert.ok(missing.blocks.some((item) => item.code === 'NO_START'));
  assert.ok(missing.blocks.some((item) => item.code === 'NO_END'));
});

test('price blocks a zero result and a full percent cut', () => {
  assert.equal(app.nextPrice(1180, 'PERCENT', 50), 590);
  assert.equal(app.nextPrice(1180, 'REDUCE', 1180), 0);
  const zero = app.reviewPrice({
    products: app.PRODUCTS,
    professions: app.PROFESSIONS,
    productIds: ['P-01'],
    professionIds: ['S-11'],
    mode: 'REDUCE',
    value: '1180',
    start: '2026-04-01T09:00'
  });
  assert.equal(zero.level, 'BLOCK');
  assert.ok(zero.blocks.some((item) => item.code === 'ZERO'));
  const percent = app.reviewPrice({
    products: app.PRODUCTS,
    professions: app.PROFESSIONS,
    productIds: ['P-01'],
    professionIds: ['S-11'],
    mode: 'PERCENT',
    value: '100',
    start: '2026-04-01T09:00'
  });
  assert.ok(percent.blocks.some((item) => item.code === 'PERCENT'));
});

test('coupon blocks a discount that meets the threshold', () => {
  const blocked = app.reviewCoupon({
    products: app.PRODUCTS,
    professions: app.PROFESSIONS,
    productIds: ['P-03'],
    professionIds: ['S-21'],
    mode: 'amount',
    threshold: '100',
    amount: '100',
    start: '2026-04-01T09:00',
    end: '2026-05-01T09:00'
  });
  assert.equal(blocked.level, 'BLOCK');
  assert.ok(blocked.blocks.some((item) => item.code === 'OVER'));
  const ok = app.reviewCoupon({
    products: app.PRODUCTS,
    professions: app.PROFESSIONS,
    productIds: ['P-03'],
    professionIds: ['S-21', 'S-11'],
    mode: 'amount',
    threshold: '200',
    amount: '30',
    start: '2026-04-01T09:00',
    end: '2026-05-01T09:00'
  });
  assert.equal(ok.level, 'WARN');
  assert.equal(ok.valid.length, 1);
  assert.equal(ok.mismatched[0].name, '结构施工');
});

test('ads block a repeated sort in an overlapping window', () => {
  const ads = [{ placement: '首页轮播', projectId: 'B-01', sort: 1, start: '2026-03-01T00:00', end: '2026-05-31T23:00' }];
  const blocked = app.reviewAd({
    name: '重复排序',
    placement: '首页轮播',
    projectId: 'B-01',
    sort: '1',
    start: '2026-04-01T00:00',
    end: '2026-04-20T00:00',
    url: 'https://example.com/new'
  }, ads);
  assert.equal(blocked.level, 'BLOCK');
  const plain = app.reviewAd({
    name: '站外地址',
    placement: '首页轮播',
    projectId: 'B-01',
    sort: '3',
    start: '2026-04-01T00:00',
    end: '2026-04-20T00:00',
    url: 'http://example.com/new'
  }, ads);
  assert.ok(plain.blocks.some((item) => item.code === 'URL'));
  const wide = app.reviewAd({
    name: '横图',
    placement: '首页轮播',
    projectId: 'B-02',
    sort: '2',
    start: '2026-07-01T00:00',
    end: '2026-07-20T00:00',
    url: 'https://example.com/wide',
    image: 'data:image/png;base64,abc',
    imageWidth: 1600,
    imageHeight: 600
  }, ads);
  assert.equal(wide.level, 'PASS');
  const tall = app.reviewAd({
    name: '竖图放错位置',
    placement: '首页轮播',
    projectId: 'B-02',
    sort: '2',
    start: '2026-07-01T00:00',
    end: '2026-07-20T00:00',
    url: 'https://example.com/tall',
    image: 'data:image/png;base64,abc',
    imageWidth: 600,
    imageHeight: 1600
  }, ads);
  assert.ok(tall.blocks.some((item) => item.code === 'IMAGE'));
});

test('select all only changes the visible ids', () => {
  assert.deepEqual(app.nextSelection(['P-01'], ['P-01', 'P-02', 'P-03']), ['P-01', 'P-02', 'P-03']);
  assert.deepEqual(app.nextSelection(['P-01', 'P-02', 'P-06'], ['P-01', 'P-02']), ['P-06']);
  assert.deepEqual(app.nextSelection(['S-21'], ['S-11', 'S-12', 'S-13']), ['S-21', 'S-11', 'S-12', 'S-13']);
});

test('entry cannot be enabled without a destination', () => {
  const blocked = app.reviewEntry({
    id: 'E-02',
    name: '冲刺资料',
    position: '磁片区',
    projectId: 'B-01',
    mode: 'app',
    target: '',
    start: '2026-03-01T00:00',
    end: '2026-08-01T00:00'
  }, []);
  assert.equal(blocked.level, 'BLOCK');
  assert.ok(blocked.blocks.some((item) => item.code === 'TARGET'));
  const web = app.reviewEntry({
    id: 'E-09',
    name: '外链',
    position: '金刚区',
    projectId: 'B-02',
    mode: 'web',
    url: 'https://example.com/go',
    start: '2026-03-01T00:00',
    end: '2026-04-01T00:00'
  }, []);
  assert.equal(web.level, 'PASS');
});
