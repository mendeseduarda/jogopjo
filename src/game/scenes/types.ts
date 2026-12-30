import type { Engine, Scene } from '@babylonjs/core';

export type SceneId = 'museum';
export type SceneFactory = (engine: Engine, canvas: HTMLCanvasElement) => Scene;
