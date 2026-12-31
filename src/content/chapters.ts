export interface Chapter {
  id: string;
  title: string;
  locations: readonly string[];
}

// Planejamento de conteúdo, não indica fases implementadas.
export const chapters: readonly Chapter[] = [
  {
    id: 'lightning-thief',
    title: 'O Ladrão de Raios',
    locations: ['Museu', 'Escola Yancy', 'Montauk', 'Colina', 'Acampamento Meio-Sangue'],
  },
  { id: 'sea-of-monsters', title: 'O Mar de Monstros', locations: [] },
  { id: 'titans-curse', title: 'A Maldição do Titã', locations: [] },
  { id: 'battle-of-labyrinth', title: 'A Batalha do Labirinto', locations: [] },
  { id: 'last-olympian', title: 'O Último Olimpiano', locations: [] },
];
