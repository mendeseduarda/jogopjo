import Phaser from 'phaser';

/** Reúne teclado e direcional de toque; uma interação é consumida uma única vez. */
export class ExplorationControls {
  private keys: Record<string, Phaser.Input.Keyboard.Key>;
  private touch: Record<string, boolean> = {};
  private pendingInteraction = false;

  constructor(private scene: Phaser.Scene) {
    this.keys = scene.input.keyboard!.addKeys(
      'W,A,S,D,UP,LEFT,DOWN,RIGHT,E,SPACE',
    ) as Record<string, Phaser.Input.Keyboard.Key>;
    this.keys.E.on('down', () => {
      this.pendingInteraction = true;
    });
    this.keys.SPACE.on('down', () => {
      this.pendingInteraction = true;
    });
    scene.input.keyboard!.addCapture(['UP', 'DOWN', 'LEFT', 'RIGHT', 'SPACE']);
  }

  setTouch(key: string, active: boolean): void {
    this.touch[key] = active;
    if (key === 'interact' && active) this.pendingInteraction = true;
  }

  consumeInteraction(): boolean {
    const pending = this.pendingInteraction;
    this.pendingInteraction = false;
    return pending;
  }

  movement(): Phaser.Math.Vector2 {
    const down = (...names: string[]) => names.some((name) => this.keys[name].isDown);
    const x =
      Number(down('D', 'RIGHT') || !!this.touch.right) -
      Number(down('A', 'LEFT') || !!this.touch.left);
    const y =
      Number(down('S', 'DOWN') || !!this.touch.down) -
      Number(down('W', 'UP') || !!this.touch.up);
    return new Phaser.Math.Vector2(x, y).normalize();
  }

  clear(): void {
    this.touch = {};
    this.pendingInteraction = false;
    this.scene.input.keyboard?.resetKeys();
  }
}
