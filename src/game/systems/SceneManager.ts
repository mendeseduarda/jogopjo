import type { Engine, Scene } from '@babylonjs/core';
import { createMuseumScene } from '../scenes/MuseumScene';
import type { SceneFactory, SceneId } from '../scenes/types';

const factories: Record<SceneId, SceneFactory> = { museum: createMuseumScene };

export class SceneManager {
  private current: Scene | null = null;

  constructor(private engine: Engine, private canvas: HTMLCanvasElement) {}

  load(id: SceneId): void {
    const next = factories[id](this.engine, this.canvas);
    this.current?.dispose();
    this.current = next;
  }

  render(): void { this.current?.render(); }
  dispose(): void { this.current?.dispose(); this.current = null; }
}
