import Phaser from 'phaser';
import { exhibits } from '../../content/museum';

export function drawMuseum(scene: Phaser.Scene) {
  const solids: Phaser.Geom.Rectangle[] = [];
  const g = scene.add.graphics();
  const rect = (x: number, y: number, w: number, h: number, c: number) => {
    g.fillStyle(c);
    g.fillRect(x, y, w, h);
  };
  // Native pixel tiles: integer geometry and a fixed palette, no smoothing.
  rect(0, 0, 800, 608, 0x142c32);
  rect(32, 64, 736, 512, 0x505b55);
  for (let y = 96; y < 560; y += 32)
    for (let x = 48; x < 752; x += 32) {
      rect(x, y, 31, 31, (x / 32 + y / 32) % 2 < 1 ? 0xb2ad88 : 0xa7a381);
      rect(x + 2, y + 2, 27, 1, 0xc7c09b);
      rect(x + 30, y + 1, 1, 30, 0x8e9276);
      if ((x + y) % 96 === 0) rect(x + 10, y + 18, 5, 1, 0x999b79);
    }
  rect(40, 64, 720, 48, 0x596e69);
  rect(40, 64, 720, 6, 0xd9c99e);
  rect(40, 106, 720, 6, 0x283f41);
  for (let x = 48; x < 750; x += 32) {
    rect(x, 76, 26, 16, 0x819184);
    rect(x + 2, 78, 22, 2, 0xaab69c);
  }
  rect(40, 112, 8, 448, 0xd9c99e);
  rect(752, 112, 8, 448, 0xd9c99e);
  rect(40, 552, 312, 8, 0xd9c99e);
  rect(448, 552, 312, 8, 0xd9c99e);
  rect(352, 528, 96, 48, 0x516c68);
  rect(364, 530, 72, 44, 0x294a50);
  rect(320, 304, 160, 208, 0x94604d);
  rect(326, 308, 148, 200, 0xc29360);
  rect(330, 312, 140, 192, 0x995c4a);
  for (let y = 320; y < 500; y += 16) {
    rect(334, y, 4, 6, 0xe0b67a);
    rect(462, y, 4, 6, 0xe0b67a);
  }
  // Wall tapestries and windows.
  for (const x of [152, 360, 568]) {
    rect(x, 68, 80, 34, 0x233e47);
    rect(x + 4, 72, 72, 26, 0x80afac);
    rect(x + 38, 72, 4, 26, 0xe1ce9d);
    rect(x + 4, 84, 72, 3, 0xe1ce9d);
  }
  for (const x of [96, 688])
    for (const y of [168, 328, 472]) {
      rect(x - 13, y + 8, 34, 20, 0x7d856c);
      rect(x - 12, y - 20, 24, 40, 0xcabe94);
      rect(x - 8, y - 20, 4, 36, 0xf0dfb4);
      rect(x + 7, y - 20, 3, 36, 0x948f73);
      rect(x - 16, y - 24, 32, 7, 0xe4d1a2);
      rect(x - 16, y + 16, 32, 8, 0xe4d1a2);
      solids.push(new Phaser.Geom.Rectangle(x - 17, y + 2, 34, 24));
    }
  for (const e of exhibits) {
    rect(e.x - 28, e.y + 6, 60, 28, 0x82866a);
    rect(e.x - 24, e.y - 6, 48, 32, 0xb7b593);
    rect(e.x - 24, e.y - 10, 48, 8, 0xe5d6aa);
    rect(e.x - 20, e.y + 24, 40, 4, 0x777e69);
    if (e.kind === 'vase') {
      rect(e.x - 10, e.y - 38, 20, 26, 0xb77445);
      rect(e.x - 6, e.y - 44, 12, 8, 0xe2ad67);
      rect(e.x - 14, e.y - 34, 4, 14, 0xe2ad67);
      rect(e.x + 10, e.y - 34, 4, 14, 0xe2ad67);
      rect(e.x - 9, e.y - 28, 18, 5, 0x553f35);
      rect(e.x - 8, e.y - 16, 16, 4, 0xe2ad67);
    }
    if (e.kind === 'trident') {
      rect(e.x - 2, e.y - 54, 4, 42, 0xd9ac55);
      rect(e.x - 13, e.y - 54, 4, 18, 0xf2d58a);
      rect(e.x + 9, e.y - 54, 4, 18, 0xf2d58a);
      rect(e.x - 13, e.y - 38, 26, 4, 0xd9ac55);
      rect(e.x - 2, e.y - 59, 4, 8, 0xf2d58a);
    }
    if (e.kind === 'shield') {
      rect(e.x - 14, e.y - 42, 28, 25, 0xce9c51);
      rect(e.x - 10, e.y - 46, 20, 33, 0xce9c51);
      rect(e.x - 10, e.y - 38, 20, 17, 0x815c3e);
      rect(e.x - 3, e.y - 35, 6, 11, 0xe6c477);
      rect(e.x - 6, e.y - 32, 12, 5, 0xe6c477);
    }
    solids.push(new Phaser.Geom.Rectangle(e.x - 28, e.y - 14, 56, 46));
    rect(e.x - 10, e.y + 36, 20, 7, 0xddd2ae);
  }
  for (const x of [192, 536]) {
    rect(x, 372, 72, 18, 0x6b4d3c);
    rect(x, 368, 72, 8, 0xb17f51);
    rect(x + 5, 390, 5, 6, 0x443d34);
    rect(x + 62, 390, 5, 6, 0x443d34);
    solids.push(new Phaser.Geom.Rectangle(x, 368, 72, 26));
  }
  for (const x of [68, 716]) {
    rect(x, 516, 16, 16, 0x976349);
    rect(x - 4, 502, 24, 16, 0x376354);
    rect(x + 2, 494, 12, 24, 0x508069);
    rect(x + 6, 492, 4, 10, 0x86a273);
    solids.push(new Phaser.Geom.Rectangle(x - 4, 510, 24, 24));
  }

  rect(716, 266, 32, 50, 0x5b493e);
  rect(720, 270, 24, 42, 0x8f724c);
  rect(723, 274, 18, 2, 0xc9aa72);
  rect(723, 302, 4, 4, 0xe9cf8c);
  return { graphics: g, solids };
}

export function drawSideRoom(scene: Phaser.Scene) {
  const graphics = scene.add.graphics();
  graphics.fillStyle(0x8f9279).fillRect(0, 0, 800, 608);
  for (let y = 112; y < 560; y += 32) {
    for (let x = 48; x < 752; x += 32) {
      graphics.fillStyle(0x747d70).fillRect(x, y, 31, 31);
      graphics.fillStyle(0x9ca28b).fillRect(x + 2, y + 2, 27, 1);
    }
  }
  graphics.fillStyle(0x465954).fillRect(48, 112, 704, 28);
  graphics.fillStyle(0xb3ad89).fillRect(48, 138, 704, 4);
  graphics.fillStyle(0x8c654f).fillRect(340, 290, 120, 230);
  graphics.fillStyle(0xc0a878).fillRect(344, 294, 112, 4);
  graphics.fillStyle(0x5c6d62).fillRect(352, 528, 96, 24);
  graphics.fillStyle(0x554b3d).fillRect(376, 520, 48, 32);
  graphics.fillStyle(0xb79a6a).fillRect(380, 524, 40, 28);
  graphics.fillStyle(0xe4ce97).fillRect(384, 528, 32, 3);
  graphics.fillStyle(0x554b3d).fillRect(402, 540, 4, 4);
  return { graphics, solids: [] as Phaser.Geom.Rectangle[] };
}
