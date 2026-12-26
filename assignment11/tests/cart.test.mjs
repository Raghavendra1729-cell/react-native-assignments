import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addItem, countOf } from '../src/utils/cart.ts';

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
