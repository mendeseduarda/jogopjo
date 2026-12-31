import Phaser from 'phaser';

export class PixelCharacter {
  readonly view: Phaser.GameObjects.Container;
  private legs: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    shirt = 0xe59543,
    hair = 0x203337,
  ) {
    this.view = scene.add.container(x, y).setDepth(2);
    const sprite = scene.add.graphics();
    sprite.fillStyle(0x263e3c, 0.35);
    sprite.fillRect(-8, -2, 16, 5);
    this.legs = scene.add.graphics();
    sprite.fillStyle(hair);
    sprite.fillRect(-6, -28, 12, 9);
    sprite.fillRect(-8, -25, 16, 6);
    sprite.fillStyle(0xe0aa79);
    sprite.fillRect(-5, -22, 10, 8);
    sprite.fillRect(-9, -13, 3, 9);
    sprite.fillRect(6, -13, 3, 9);
    sprite.fillStyle(0x213d3d);
    sprite.fillRect(-3, -20, 2, 2);
    sprite.fillRect(3, -20, 2, 2);
    sprite.fillStyle(shirt);
    sprite.fillRect(-6, -14, 12, 11);
    sprite.fillStyle(0xf9bd63);
    sprite.fillRect(-5, -14, 3, 10);
    sprite.fillStyle(0x3b5a55);
    sprite.fillRect(-2, -10, 4, 3);
    this.view.add([this.legs, sprite]);
    this.drawLegs(0);
  }
  animate(walking: boolean, time: number): void {
    this.drawLegs(walking ? Math.floor(time / 140) % 2 : 0);
  }
  private drawLegs(step: number): void {
    this.legs.clear().fillStyle(0x345568);
    this.legs.fillRect(-5, -4, 4, 6 + step);
    this.legs.fillRect(1, -4, 4, 6 - step);
    this.legs.fillStyle(0x243740);
    this.legs.fillRect(-6, 1 + step, 5, 3);
    this.legs.fillRect(1, 1 - step, 5, 3);
  }
}
