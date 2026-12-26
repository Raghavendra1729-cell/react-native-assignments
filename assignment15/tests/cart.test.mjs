import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  addItem,
  countOf,
  decrementItem,
  removeItem,
  sumAmount,
  sumItems,
} from '../src/utils/cart.ts';

const product = (id, name, price) => ({
  id,
  name,
  price,
  image: '',
  category_id: '1',
  quantity: '1 pack',
});
const notebook = product('1', 'Notebook', 50);

test('adding the same product twice keeps one row with count 2', () => {
  const items = addItem(addItem([], notebook), notebook);
  assert.equal(items.length, 1);
  assert.equal(items[0].count, 2);
});

test('same name but different id makes two rows', () => {
  const items = addItem(addItem([], notebook), product('2', 'Notebook', 50));
  assert.equal(items.length, 2);
  assert.equal(countOf(items, '1'), 1);
  assert.equal(countOf(items, '2'), 1);
});

test('old state is not changed', () => {
  const before = Object.freeze([Object.freeze({ product: notebook, count: 1 })]);
  const after = addItem(before, notebook);
  assert.equal(before[0].count, 1);
  assert.notEqual(after, before);
  assert.notEqual(after[0], before[0]);
});

test('a product that was never added has count 0', () => {
  assert.equal(countOf([], '99'), 0);
});

test('add, add, minus, minus goes 1, 2, 1 and then the row is gone', () => {
  let items = addItem([], notebook);
  assert.equal(countOf(items, '1'), 1);
  items = addItem(items, notebook);
  assert.equal(countOf(items, '1'), 2);
  items = decrementItem(items, '1');
  assert.equal(countOf(items, '1'), 1);
  items = decrementItem(items, '1');
  assert.deepEqual(items, []);
});

test('ADD and then five quick plus taps gives 6', () => {
  let items = [];
  for (let tap = 0; tap < 6; tap += 1) items = addItem(items, notebook);
  assert.equal(countOf(items, '1'), 6);
});

test('decreasing an unknown id leaves the cart as it was', () => {
  const items = addItem([], notebook);
  assert.equal(decrementItem(items, 'nope'), items);
});

test('two Rs 50 notebooks and one Rs 30 pen are 3 items and 130', () => {
  const pen = product('2', 'Pen', 30);
  let items = [notebook, notebook, pen].reduce(addItem, []);
  assert.equal(sumItems(items), 3);
  assert.equal(sumAmount(items), 130);

  items = decrementItem(items, '1');
  assert.equal(sumItems(items), 2);
  assert.equal(sumAmount(items), 80);
});

test('empty cart has zero totals', () => {
  assert.equal(sumItems([]), 0);
  assert.equal(sumAmount([]), 0);
});

test('decimal prices do not pick up float errors', () => {
  const items = [product('1', 'A', 0.1), product('2', 'B', 0.2)].reduce(addItem, []);
  assert.equal(sumAmount(items), 0.3);
});

test('Rs 80 x 2 and Rs 25 x 3 is 5 units, 2 rows, 235, and removing the first leaves 75', () => {
  const mug = product('8', 'Mug', 80);
  const pad = product('9', 'Pad', 25);
  let items = [mug, mug, pad, pad, pad].reduce(addItem, []);
  assert.equal(items.length, 2);
  assert.equal(sumItems(items), 5);
  assert.equal(sumAmount(items), 235);

  items = removeItem(items, '8');
  assert.deepEqual(items.map((item) => item.product.id), ['9']);
  assert.equal(sumAmount(items), 75);
});

test('the cart can be filled again after it was emptied', () => {
  let items = removeItem(addItem([], notebook), '1');
  assert.equal(sumItems(items), 0);
  items = addItem(items, notebook);
  assert.equal(countOf(items, '1'), 1);
});
