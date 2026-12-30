import {
  ArcRotateCamera, Color3, Color4, HemisphericLight,
  MeshBuilder, Scene, StandardMaterial, Vector3,
} from '@babylonjs/core';
import type { SceneFactory } from './types';

// Blockout original: geometria provisória para validar escala e renderização.
export const createMuseumScene: SceneFactory = (engine, canvas) => {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.055, 0.11, 0.13, 1);
  const camera = new ArcRotateCamera('museum-camera', -Math.PI / 2, 1.05, 24, new Vector3(0, 1, 0), scene);
  camera.lowerRadiusLimit = 10;
  camera.upperRadiusLimit = 32;
  camera.upperBetaLimit = Math.PI / 2.1;
  camera.attachControl(canvas, true);
  const light = new HemisphericLight('daylight', new Vector3(0.3, 1, 0.2), scene);
  light.intensity = 1.3;

  const stone = new StandardMaterial('sandstone', scene);
  stone.diffuseColor = Color3.FromHexString('#d3c6a5');
  const floorMaterial = new StandardMaterial('floor-material', scene);
  floorMaterial.diffuseColor = Color3.FromHexString('#728d88');
  const bronze = new StandardMaterial('bronze', scene);
  bronze.diffuseColor = Color3.FromHexString('#bc8e46');

  const floor = MeshBuilder.CreateBox('museum-floor', { width: 20, height: 0.3, depth: 16 }, scene);
  floor.position.y = -0.15;
  floor.material = floorMaterial;
  const wall = MeshBuilder.CreateBox('back-wall', { width: 20, height: 5, depth: 0.4 }, scene);
  wall.position.set(0, 2.5, 8);
  wall.material = stone;

  for (const x of [-8, 8]) {
    for (const z of [-5, 0, 5]) {
      const column = MeshBuilder.CreateCylinder(`column-${x}-${z}`, { height: 5, diameter: 0.8, tessellation: 12 }, scene);
      column.position.set(x, 2.5, z);
      column.material = stone;
    }
  }
  for (const x of [-4, 0, 4]) {
    const pedestal = MeshBuilder.CreateBox(`pedestal-${x}`, { width: 1.6, height: 1.2, depth: 1.6 }, scene);
    pedestal.position.set(x, 0.6, 2);
    pedestal.material = stone;
    const exhibit = MeshBuilder.CreateSphere(`exhibit-${x}`, { diameter: 1.1, segments: 8 }, scene);
    exhibit.position.set(x, 1.9, 2);
    exhibit.material = bronze;
  }
  return scene;
};
