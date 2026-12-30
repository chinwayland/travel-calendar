import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const data = JSON.parse(await readFile(new URL('../app/elite-status.json', import.meta.url), 'utf8'));

test('elite status dataset has unique IDs and only public display fields', () => {
  assert.match(data.updated, /^\d{4}-\d{2}-\d{2}$/);
  const ids = new Set();
  const tones = ['navy', 'titanium', 'diamond', 'blue', 'black', 'platinum', 'silver', 'red', 'green', 'orange'];
  for (const key of ['hotels', 'airlines', 'rentals']) {
    assert.ok(Array.isArray(data[key]));
    for (const item of data[key]) {
      const allowable = ['id', 'program', 'tier', 'tone', ...(key === 'airlines' ? ['alliance', 'allianceTier', 'allianceRank'] : [])];
      assert.ok(Object.keys(item).every((field) => allowable.includes(field)));
      assert.ok(item.id && item.program && item.tier && tones.includes(item.tone));
      assert.ok(!ids.has(item.id));
      ids.add(item.id);
      if (item.alliance) {
        assert.ok(['star', 'oneworld', 'skyteam'].includes(item.alliance));
        assert.ok(item.allianceTier);
        assert.ok(Number.isInteger(item.allianceRank) && item.allianceRank >= 1 && item.allianceRank <= 3);
      }
    }
  }
  for (const member of data.otherHotels) assert.deepEqual(Object.keys(member).sort(), ['program', 'tier']);
  for (const item of data.history) assert.deepEqual(Object.keys(item).sort(), ['detail', 'period', 'program']);
});
