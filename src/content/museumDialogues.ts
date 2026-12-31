export interface DialogueLine {
  speaker: string;
  text: string;
}

// Falas originais para a adaptação do jogo; não são transcrições do livro.
export const museumDialogues: Record<string, DialogueLine[]> = {
  grover: [
    {
      speaker: 'Grover',
      text: 'Você chegou! O professor está perto do tridente. Melhor não deixar o grupo esperando.',
    },
    {
      speaker: 'Percy',
      text: 'Só estou tentando entender por que todas essas estátuas parecem estar olhando para mim.',
    },
    {
      speaker: 'Grover',
      text: 'Vamos falar com ele. E tente não arrumar confusão com a Nancy.',
    },
  ],
  brunner: [
    {
      speaker: 'Prof. Brunner',
      text: 'Percy, observe o tridente. Para os gregos, o mar podia oferecer abrigo ou destruir uma cidade.',
    },
    { speaker: 'Percy', text: 'Então o mesmo poder podia proteger e machucar?' },
    {
      speaker: 'Prof. Brunner',
      text: 'Exatamente. Talvez a pergunta mais importante seja o que alguém escolhe fazer com esse poder.',
    },
    {
      speaker: 'Nancy',
      text: 'Ei, Grover! Você vai ficar escondido atrás do seu amigo a visita inteira?',
    },
  ],
  nancy: [
    { speaker: 'Nancy', text: 'O que foi, Percy? Não pode nem fazer uma brincadeira?' },
    {
      speaker: 'Percy',
      text: 'Se só você está achando graça, talvez não seja uma brincadeira.',
    },
    { speaker: 'Grover', text: 'Percy, deixa para lá. O professor já está chamando.' },
    {
      speaker: 'Sra. Dodds',
      text: 'Percy. Preciso conversar com você. Acompanhe-me até a sala ao lado.',
    },
  ],
  dodds: [
    { speaker: 'Percy', text: 'Eu só pedi para ela deixar o Grover em paz.' },
    {
      speaker: 'Sra. Dodds',
      text: 'Não vamos discutir isso na frente da turma. A porta fica à direita.',
    },
  ],
  'grover-final': [
    {
      speaker: 'Percy',
      text: 'Grover, você viu a senhora Dodds? Ela estava comigo na outra sala.',
    },
    {
      speaker: 'Grover',
      text: 'Dodds? Percy… vamos encontrar os outros. Estão esperando na saída.',
    },
    { speaker: 'Percy', text: 'Você sabe de alguma coisa. Eu vi o que aconteceu.' },
    {
      speaker: 'Grover',
      text: 'Eu acredito que você viu algo. Mas este não é um bom lugar para conversar. Fique perto de mim.',
    },
  ],
  room: [
    {
      speaker: 'Percy',
      text: 'Por que está tão escuro aqui? A senhora queria falar sobre a Nancy?',
    },
    {
      speaker: 'Sra. Dodds',
      text: 'Você ainda acha que esta é apenas uma visita ao museu?',
    },
    { speaker: 'Percy', text: 'Tem alguma coisa errada… Os olhos dela. As mãos…' },
  ],
};
