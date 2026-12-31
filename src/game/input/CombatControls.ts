import Phaser from 'phaser';
import type { CombatInput } from '../combat/CombatModel';

export class CombatControls {
  private keys: Record<string, Phaser.Input.Keyboard.Key>;
  private touch: Record<string, boolean> = {};
  private attack = false;
  private dodge = false;

  constructor(private scene: Phaser.Scene) {
    this.keys = scene.input.keyboard!.addKeys('A,D,LEFT,RIGHT,J,SPACE,K,SHIFT') as Record<
      string,
      Phaser.Input.Keyboard.Key
    >;
    for (const name of ['J', 'SPACE']) {
      this.keys[name].on('down', () => {
        this.attack = true;
      });
    }
    for (const name of ['K', 'SHIFT']) {
      this.keys[name].on('down', () => {
        this.dodge = true;
      });
    }
    scene.input.keyboard!.addCapture(['LEFT', 'RIGHT', 'SPACE']);
  }

  setTouch(key: string, active: boolean): void {
    this.touch[key] = active;
    if (key === 'attack' && active) this.attack = true;
    if (key === 'dodge' && active) this.dodge = true;
  }

  consume(): CombatInput {
    const right = this.keys.D.isDown || this.keys.RIGHT.isDown || this.touch.right;
    const left = this.keys.A.isDown || this.keys.LEFT.isDown || this.touch.left;
    const input = {
      move: Number(!!right) - Number(!!left),
      attack: this.attack,
      dodge: this.dodge,
    };
    this.attack = false;
    this.dodge = false;
    return input;
  }

  clear(): void {
    this.touch = {};
    this.attack = false;
    this.dodge = false;
    this.scene.input.keyboard?.resetKeys();
  }
}
