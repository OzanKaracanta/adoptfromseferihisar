const {test} = require('node:test');
const assert = require('node:assert/strict');
const {existsSync} = require('node:fs');
const {join} = require('node:path');
const {listings, ageGroup, filterPets} = require('./dist/listings.js');

test('İlanların kimlikleri, fotoğrafları ve iki dildeki bilgileri tamam', () => {
  assert.equal(new Set(listings.map(pet => pet.id)).size, listings.length);
  for (const pet of listings) {
    assert.match(pet.id, /^[a-z0-9-]+$/);
    assert.ok(existsSync(join(__dirname, 'dist/assets/photos', pet.id + '.webp')));
    assert.ok(Number.isInteger(pet.ageMonths) && pet.ageMonths >= 0);
    assert.ok(['male','female'].includes(pet.sex));
    assert.ok(['small','medium','large'].includes(pet.size));
    assert.ok(['cat','dog'].includes(pet.species));
    assert.ok(!pet.canVisit || (pet.species === 'dog' && pet.place === 'shelter'));
    for (const lang of ['tr', 'en']) {
      for (const key of ['alt', 'story', 'home']) assert.ok(pet[key][lang].trim());
      if (pet.needsSponsor) assert.ok(pet.need[lang].trim());
    }
  }
});

test('Yaş aralıkları doğum ayına göre doğru sınırda değişir', () => {
  assert.deepEqual([0,11,12,35,36,83,84,200].map(ageGroup),
    ['baby','baby','young','young','adult','adult','senior','senior']);
});

test('Tür ve üç filtre birlikte çalışır, sahiplenilenler gösterilmez', () => {
  const original = listings.splice(0);
  const match = {species:'cat',sex:'male',size:'small',ageMonths:24};
  try {
    listings.push(match, {...match, adopted:true}, {...match, sex:'female'}, {...match, ageMonths:36},
      {...match, size:'medium'}, {...match, species:'dog'});
    const criteria = {sex:'male', age:'young', size:'small'};
    assert.deepEqual(filterPets('cat',criteria),[match]);
    assert.equal(filterPets('all',criteria).length,2);
    assert.equal(filterPets('all',{}).length,5);
    assert.deepEqual(filterPets('dog',{size:'large'}),[]);
  } finally { listings.splice(0,listings.length,...original); }
});
