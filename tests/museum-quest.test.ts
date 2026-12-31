import test from 'node:test';
import assert from 'node:assert/strict';
import { MuseumQuest } from '../src/game/systems/MuseumQuest.ts';

test('impede pular diálogos e entrar na sala antes de Dodds', () => {
  const quest = new MuseumQuest();
  for (const action of ['brunner', 'nancy', 'dodds', 'door', 'room'] as const) {
    assert.equal(quest.complete(action), false);
    assert.equal(quest.stage, 'meet-grover');
  }
});

test('percorre a história uma vez e termina antes do combate', () => {
  const quest = new MuseumQuest();
  for (const action of ['grover', 'brunner', 'nancy', 'dodds', 'door', 'room'] as const) {
    assert.equal(quest.complete(action), true);
    assert.equal(quest.complete(action), false);
  }
  assert.equal(quest.stage, 'combat-ready');
  assert.equal(quest.target, undefined);
  assert.equal(quest.complete('room'), false);
});

test('exposições são opcionais e não liberam etapas da história', () => {
  const quest = new MuseumQuest();
  quest.examine('Ânfora');
  quest.examine('Ânfora');
  quest.examine('Escudo');
  assert.equal(quest.examinedCount, 2);
  assert.equal(quest.stage, 'meet-grover');
  assert.equal(quest.target, 'grover');
});

test('permite sair e retornar sem confrontar Dodds nem avançar a fase', () => {
  const quest = new MuseumQuest();
  assert.equal(quest.enterSideRoom(), false);
  assert.equal(quest.leaveSideRoom(), false);
  for (const action of ['grover', 'brunner', 'nancy', 'dodds'] as const) {
    quest.complete(action);
  }
  quest.examine('Ânfora');

  for (let visit = 0; visit < 3; visit += 1) {
    assert.equal(quest.enterSideRoom(), true);
    assert.equal(quest.isInSideRoom, true);
    assert.equal(quest.navigationTarget, 'room');
    assert.equal(quest.stage, 'confront-dodds');
    assert.equal(quest.enterSideRoom(), false);
    assert.equal(quest.leaveSideRoom(), true);
    assert.equal(quest.isInSideRoom, false);
    assert.equal(quest.doddsWaiting, true);
    assert.equal(quest.navigationTarget, 'door');
    assert.equal(quest.stage, 'confront-dodds');
    assert.equal(quest.examinedCount, 1);
  }
});

test('porta continua marcada após a introdução enquanto o confronto está pendente', () => {
  const quest = new MuseumQuest();
  for (const action of ['grover', 'brunner', 'nancy', 'dodds'] as const) {
    quest.complete(action);
  }
  quest.enterSideRoom();
  quest.complete('room');
  quest.leaveSideRoom();
  assert.equal(quest.stage, 'combat-ready');
  assert.equal(quest.navigationTarget, 'door');
  assert.equal(quest.doddsWaiting, true);
  assert.equal(quest.enterSideRoom(), true);
  assert.equal(quest.stage, 'combat-ready');
});
