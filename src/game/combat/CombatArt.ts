import Phaser from 'phaser';
import type { CombatModel } from './CombatModel';

/** Arte nativa em pixels, na mesma linguagem visual dos personagens do museu. */
export class CombatArt {
  private background: Phaser.GameObjects.Graphics;
  private fighters: Phaser.GameObjects.Graphics;
  ground = 270;

  constructor(scene: Phaser.Scene) {
    this.background = scene.add.graphics();
    this.fighters = scene.add.graphics();
  }

  resize(height: number, floorPadding = 86): void {
    this.ground = height - floorPadding;
    const g = this.background;
    g.clear();
    g.fillStyle(0x262d43).fillRect(0, 0, 640, height);
    for (let y = 0; y < this.ground; y += 24) {
      for (let x = y % 48 ? -24 : 0; x < 640; x += 48) {
        g.fillStyle(0x343b50).fillRect(x + 1, y + 1, 46, 22);
        g.fillStyle(0x3b4356).fillRect(x + 2, y + 2, 44, 1);
      }
    }
    for (const x of [70, 290, 510]) {
      g.fillStyle(0x181e35).fillRect(x, this.ground - 210, 64, 140);
      g.fillStyle(0x647c88).fillRect(x + 6, this.ground - 204, 52, 128);
      g.fillStyle(0x9eaaa1).fillRect(x + 8, this.ground - 200, 18, 122);
      g.fillStyle(0x3a4355).fillRect(x + 29, this.ground - 204, 6, 128);
      g.fillRect(x + 6, this.ground - 150, 52, 6);
    }
    for (const x of [18, 202, 418, 606]) {
      g.fillStyle(0x515d66).fillRect(x, this.ground - 240, 18, 240);
      g.fillStyle(0x92958a).fillRect(x, this.ground - 240, 5, 240);
      g.fillStyle(0x747e7a).fillRect(x - 6, this.ground - 246, 30, 10);
      g.fillRect(x - 6, this.ground - 12, 30, 12);
    }
    g.fillStyle(0xa49b7f).fillRect(0, this.ground, 640, 8);
    g.fillStyle(0x555d61).fillRect(0, this.ground + 8, 640, height - this.ground);
    for (let y = this.ground + 10; y < height; y += 22) {
      for (let x = 0; x < 640; x += 48) {
        g.fillStyle(0x717873).fillRect(x + 1, y, 46, 20);
        g.fillStyle(0x899083).fillRect(x + 2, y, 44, 2);
      }
    }
  }

  render(model: CombatModel, transformed: number, sword: boolean, victory: number): void {
    const g = this.fighters;
    g.clear();
    const ground = this.ground;
    const rect = (x: number, y: number, w: number, h: number, color: number) => {
      g.fillStyle(color).fillRect(Math.round(x), Math.round(y), w, h);
    };
    rect(model.playerX - 20, ground - 2, 40, 4, 0x343e48);
    rect(model.enemyX - 24, ground - 2, 48, 4, 0x343e48);

    // Percy, de perfil; a espada acompanha o lado para o qual ele olha.
    const x = Math.round(model.playerX);
    const duck = model.dodging ? 15 : 0;
    const y = ground + duck;
    const skin = model.hurt && Math.floor(model.time / 60) % 2 ? 0xffdfbc : 0xdca371;
    rect(x - 9, y - 18, 7, 18 - duck, 0x355269);
    rect(x + 2, y - 18, 7, 18 - duck, 0x355269);
    rect(x - 11, ground - 5, 10, 5, 0x24303b);
    rect(x + 2, ground - 5, 10, 5, 0x24303b);
    rect(x - 12, y - 40, 24, 24, 0xc97837);
    rect(x - 10, y - 40, 6, 22, 0xf0af51);
    rect(x - 10, y - 58, 20, 19, skin);
    rect(x - 12, y - 64, 24, 10, 0x202b36);
    rect(x - 12, y - 58, 5, 10, 0x202b36);
    rect(x + model.playerFacing * 5, y - 52, 3, 3, 0x254a48);
    rect(x + model.playerFacing * 12 - 3, y - 34, 7, 16, skin);
    if (sword) {
      const reach = model.attacking ? 62 : 24;
      const facing = model.playerFacing;
      rect(x + facing * 18 - 2, y - 33, 4, 14, 0xb08545);
      rect(x + facing * 18 - 5, y - 33, 10, 4, 0xf6d788);
      const bladeX = facing > 0 ? x + 20 : x - 20 - reach;
      rect(bladeX, y - 30, reach, 5, 0xe4c77e);
      rect(bladeX, y - 30, reach, 2, 0xffedb4);
      if (model.attacking) {
        g.lineStyle(3, 0xffe8a0, 0.8);
        g.strokeRect(facing > 0 ? x + 22 : x - 94, y - 50, 72, 42);
      }
    }
    if (model.dodging) {
      g.lineStyle(2, 0x8ce0cd, 0.8);
      g.strokeRect(x - 22, ground - 46, 44, 48);
    }

    // A forma humana cede lugar às asas, garras e olhos da Fúria.
    const ex = Math.round(model.enemyX);
    if (victory < 1) {
      g.setAlpha(1 - victory);
      const purple = model.enemyHurt ? 0xe8c6a1 : 0x796084;
      if (transformed > 0) {
        const wing = Math.round(60 * transformed);
        for (const side of [-1, 1]) {
          const flap = (Math.floor(model.time / 240) % 2) * 3;
          rect(
            ex + side * 22 - (side < 0 ? wing : 0),
            ground - 70 - flap,
            wing,
            12,
            0x46334f,
          );
          rect(
            ex + side * 16 - (side < 0 ? wing * 0.8 : 0),
            ground - 58 - flap,
            Math.round(wing * 0.8),
            14,
            0x65456c,
          );
          rect(
            ex + side * 12 - (side < 0 ? wing * 0.5 : 0),
            ground - 44,
            Math.round(wing * 0.5),
            12,
            0x815b80,
          );
        }
      }
      rect(ex - 14, ground - 48, 28, 38, purple);
      rect(ex - 18, ground - 30, 36, 20, 0x463951);
      rect(ex - 12, ground - 68, 24, 23, 0xb7a496);
      rect(ex - 14, ground - 74, 28, 12, 0x3e3448);
      rect(ex - 9, ground - 60, 5, 4, transformed > 0 ? 0xff8b60 : 0x25333c);
      rect(ex + 5, ground - 60, 5, 4, transformed > 0 ? 0xff8b60 : 0x25333c);
      rect(ex - 13, ground - 10, 8, 10, 0x38303e);
      rect(ex + 6, ground - 10, 8, 10, 0x38303e);
      const arm = model.enemyPhase === 'strike' ? 46 : 25;
      rect(ex + (model.enemyFacing > 0 ? 12 : -arm), ground - 43, arm - 10, 7, purple);
      rect(ex + model.enemyFacing * arm - 2, ground - 45, 6, 14, 0xe2d3b3);
      if (model.enemyPhase === 'windup') {
        g.lineStyle(3, 0xffa477);
        g.strokeRect(ex - 18, ground - 82, 36, 5);
      }
      g.setAlpha(1);
    }
    if (victory > 0) {
      for (let i = 0; i < 28; i += 1) {
        const dx = Math.sin(i * 17) * victory * 130;
        const dy = victory * (40 + i * 4);
        rect(ex + dx, ground - 40 - dy, 3, 3, i % 2 ? 0xe9cc82 : 0xbfa35f);
      }
    }
    // Chamas pequenas e discretas dão movimento ao cenário sem flashes de tela.
    for (const tx of [166, 470]) {
      rect(tx, ground - 115, 10, 20, 0x685442);
      rect(tx + 2, ground - 126, 6, 15, 0xc77848);
      rect(tx + 4, ground - 130 + (Math.floor(model.time / 140) % 3), 3, 12, 0xf5cc7d);
    }
  }
}
