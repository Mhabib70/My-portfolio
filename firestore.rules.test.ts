import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('Security Rules enforce Eight Pillars structural invariants', () => {
  const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
  const rulesText = fs.readFileSync(rulesPath, 'utf8');

  assert.match(rulesText, /rules_version = '2';/);
  assert.match(rulesText, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
  assert.match(rulesText, /email_verified == true/);
  assert.match(rulesText, /match \/private\/info/);
  assert.match(rulesText, /allow list: if false;/);
  assert.match(rulesText, /allow list: if isSignedIn\(\) && resource\.data\.ownerUid == request\.auth\.uid;/);
  assert.match(rulesText, /incoming\(\)\.ownerUid == existing\(\)\.ownerUid/);
  assert.match(rulesText, /data\.updatedAt == request\.time/);
  assert.doesNotMatch(rulesText, /@gmail\.com/);
  assert.doesNotMatch(rulesText, /request\.auth\.token\.email ==/);
});
