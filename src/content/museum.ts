export type Exhibit = {
  x: number;
  y: number;
  title: string;
  text: string;
  kind: 'vase' | 'trident' | 'shield';
};
export const exhibits: Exhibit[] = [
  {
    x: 224,
    y: 224,
    title: 'Ânfora grega',
    text: 'Pinturas em cerâmica guardavam histórias de viagens, heróis e criaturas. Cada detalhe parece esconder uma aventura.',
    kind: 'vase',
  },
  {
    x: 400,
    y: 192,
    title: 'O senhor dos mares',
    text: 'O tridente representa Poseidon, deus dos mares. Por algum motivo, Percy demora um pouco mais diante desta peça.',
    kind: 'trident',
  },
  {
    x: 576,
    y: 224,
    title: 'Escudo de bronze',
    text: 'Um escudo antigo. As marcas no bronze fazem imaginar quantas histórias seus donos teriam para contar.',
    kind: 'shield',
  },
];

export type NpcId = 'grover' | 'brunner' | 'nancy' | 'dodds';
export interface NpcDefinition {
  id: NpcId;
  name: string;
  x: number;
  y: number;
  shirt: number;
  hair: number;
}
export const museumNpcs: NpcDefinition[] = [
  { id: 'grover', name: 'Grover', x: 450, y: 454, shirt: 0x688e59, hair: 0x73503b },
  {
    id: 'brunner',
    name: 'Prof. Brunner',
    x: 440,
    y: 265,
    shirt: 0x886345,
    hair: 0xb8b29c,
  },
  { id: 'nancy', name: 'Nancy', x: 300, y: 350, shirt: 0xab5870, hair: 0xba653a },
  { id: 'dodds', name: 'Sra. Dodds', x: 640, y: 320, shirt: 0x50445e, hair: 0x414048 },
];
export const sideRoomDoor = { x: 728, y: 294 };
export const combatHandoff = {
  scene: 'museum-combat',
  opponent: 'dodds',
  returnScene: 'museum',
  checkpoint: 'before-dodds',
} as const;

export const sideRoomExit = { x: 400, y: 532 };
