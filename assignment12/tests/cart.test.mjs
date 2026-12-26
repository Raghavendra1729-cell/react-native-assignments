import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addItem, countOf, decrementItem } from '../src/utils/cart.ts';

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
