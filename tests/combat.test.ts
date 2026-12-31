import test from 'node:test';
import assert from 'node:assert/strict';
import { CombatModel, combatRules } from '../src/game/combat/CombatModel.ts';

function advance(model: CombatModel, duration: number) {
  for (let elapsed = 0; elapsed < duration; elapsed += 16) model.step(16);
}

function closeEncounter(): CombatModel {
  const model = new CombatModel();
  model.playerX = 300;
  model.enemyX = 385;
  return model;
}

test('espada precisa de alcance, janela de acerto e só causa um dano por ataque', () => {
  const far = new CombatModel();
  far.step(16, { move: 0, attack: true, dodge: false });
  advance(far, 200);
  assert.equal(far.enemyHealth, combatRules.enemyHealth);

  const model = closeEncounter();
  model.step(16, { move: 0, attack: true, dodge: false });
  assert.equal(model.enemyHealth, combatRules.enemyHealth);
  advance(model, 200);
  assert.equal(model.enemyHealth, combatRules.enemyHealth - combatRules.attackDamage);
  model.step(16, { move: 0, attack: true, dodge: false });
  advance(model, 100);
  assert.equal(model.enemyHealth, combatRules.enemyHealth - combatRules.attackDamage);
});

test('Dodds anuncia o golpe antes de causar dano e não acerta a cada frame', () => {
  const model = closeEncounter();
  advance(model, 600);
  assert.equal(model.enemyPhase, 'windup');
  assert.equal(model.playerHealth, combatRules.playerHealth);
  advance(model, 500);
  assert.equal(model.playerHealth, combatRules.playerHealth - combatRules.enemyDamage);
  assert.equal(model.enemyPhase, 'recovery');
});

test('esquiva protege durante o ataque e respeita a recarga', () => {
  const model = closeEncounter();
  advance(model, 650);
  model.step(16, { move: -1, attack: false, dodge: true });
  advance(model, 500);
  assert.equal(model.playerHealth, combatRules.playerHealth);
  assert.equal(model.dodging, false);
  assert.equal(model.dodgeReady, false);
  model.step(16, { move: 1, attack: false, dodge: true });
  assert.equal(model.dodging, false);
  advance(model, 600);
  assert.equal(model.dodgeReady, true);
});

test('esquiva permite cruzar o inimigo e os lutadores não saem da arena', () => {
  const model = closeEncounter();
  model.step(16, { move: 1, attack: false, dodge: true });
  advance(model, 310);
  assert.ok(model.playerX > model.enemyX);
  for (let i = 0; i < 400; i += 1) {
    model.step(16, { move: 1, attack: false, dodge: i % 70 === 0 });
  }
  assert.ok(model.playerX <= combatRules.arenaRight);
  assert.ok(model.enemyX <= combatRules.arenaRight);
});

test('vitória encerra dano e uma nova tentativa começa com vida cheia', () => {
  const model = closeEncounter();
  for (let i = 0; i < 1000 && model.result === 'playing'; i += 1) {
    const move =
      Math.abs(model.enemyX - model.playerX) > 75
        ? Math.sign(model.enemyX - model.playerX)
        : 0;
    model.step(16, { move, attack: i % 30 === 0, dodge: false });
  }
  assert.equal(model.result, 'won');
  assert.equal(model.enemyHealth, 0);
  const health = model.playerHealth;
  advance(model, 5000);
  assert.equal(model.playerHealth, health);
  const retry = new CombatModel();
  assert.equal(retry.result, 'playing');
  assert.equal(retry.playerHealth, 100);
  assert.equal(retry.enemyHealth, 126);
});

test('ficar sem defesa leva à derrota e encerra o encontro', () => {
  const model = closeEncounter();
  advance(model, 40000);
  assert.equal(model.result, 'lost');
  assert.equal(model.playerHealth, 0);
  const health = model.enemyHealth;
  model.step(100, { move: 1, attack: true, dodge: true });
  assert.equal(model.enemyHealth, health);
});
