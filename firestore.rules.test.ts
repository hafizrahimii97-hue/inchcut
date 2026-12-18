import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesContent = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');

test('firestore.rules enforces Eight Pillars security invariants and payment protection', () => {
  assert.match(rulesContent, /rules_version = '2';/);
  assert.match(rulesContent, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /hafizrahimii97@gmail\.com/);
  assert.match(rulesContent, /incoming\(\)\.status == 'New Order'/);
  assert.match(
    rulesContent,
    /incoming\(\)\.paymentStatus in \['Pending Payment', 'Awaiting Slip Verification', 'COD Pending Delivery'\]/
  );
  assert.match(rulesContent, /data\.totalBoxes == \(data\.coffeeQty \+ data\.chocoQty\)/);
  assert.match(rulesContent, /incoming\(\)\.diff\(existing\(\)\)\.affectedKeys\(\)\.hasOnly/);
  assert.match(rulesContent, /existing\(\)\.published == true \|\| isAdmin\(\)/);
  assert.match(rulesContent, /allow list, create, update, delete: if false;/);
});
