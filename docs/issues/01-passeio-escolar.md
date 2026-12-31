# Desenvolver a fase 1 — O passeio escolar no museu

## Objetivo

Transformar o museu em uma fase narrativa de exploração em pixel art, com visão de cima, conversas e objetivos sequenciais. O passeio apresenta Percy, Grover, o professor Brunner, Nancy e a senhora Dodds e inclui o primeiro confronto e o encerramento do passeio.

## Fluxo da fase

1. Percy começa na entrada e encontra Grover, que indica onde está Brunner.
2. O jogador conversa com Brunner, próximo às exposições gregas.
3. Nancy provoca Grover. Percy se aproxima e participa da discussão por meio de diálogos.
4. Dodds chama Percy para conversar; depois segue até a porta à direita.
5. O jogador acompanha Dodds e entra na sala reservada, com transição para um ambiente mais escuro.
6. Uma conversa na sala prepara a revelação de Dodds e entrega o ponto de entrada para o combate.
7. confronto lateral, barras de vida, ataque, esquiva e reinício no encontro após derrota.
8. retorno à galeria, conversa com Grover e saída do museu para concluir a fase.

As três exposições são opcionais e não bloqueiam a história. As falas são originais para o jogo.

## Critérios de aceite — exploração

- [x] Cenário ocupa toda a tela, sem faixas externas.
- [x] Personagens identificados no cenário; marcador destaca o próximo objetivo.
- [x] Objetivo atual muda apenas após a conclusão da conversa correspondente.
- [x] Teclado e controles de toque permitem andar e interagir.
- [x] Movimento fica pausado durante os diálogos, que não desaparecem por tempo.
- [x] Interagir fora da sequência não pula objetivos nem libera a porta antes da hora.
- [x] Exposições opcionais preservadas.
- [x] Dodds se desloca até a porta e a sala reservada pode ser acessada no momento correto.
- [x] Exploração inicia o combate; somente a vitória libera o encerramento.
- [x] Código separado em conteúdo, cenário, personagem, controles, progressão e interface.
- [x] Formatação multilinha e comando de formatação disponíveis.

## Critérios de aceite — combate e encerramento

- [x] Manter exploração, combate e encerramento na branch `feat/fase-1-museu`.
- [x] Implementar transformação visual de Dodds e introdução da espada por diálogo.
- [x] Implementar arena lateral, vida, ataques e esquiva.
- [x] Adicionar derrota e nova tentativa a partir do encontro.
- [x] Retornar à exploração após a vitória.
- [x] Implementar conversa final e saída com “Passeio escolar concluído”.

## Limites desta entrega

Sem salvamento persistente ou viagem de carro. Voltar ao menu ou recarregar a página reinicia o passeio. A nova tentativa reinicia o combate com vida cheia e preserva a exploração apenas durante a sessão. A duração de 10–15 minutos é uma meta para a fase completa, não uma duração validada desta etapa.

## Validação

`npm run build`, `npm test` e `npm run format:check`. Testes de progressão cobrem sequência, bloqueio de saltos, interação repetida e exposições opcionais. Percurso completo validado no navegador: entrada, conversas, recuo pela porta, confronto, derrota/nova tentativa, pausa, vitória, conversa final e saída. Os testes de combate cobrem alcance, dano, esquiva, limites da arena e resultados.

## Retorno livre ao museu

- [x] A porta inferior da sala reservada permite voltar ao museu usando E/toque, mesmo sem falar com Dodds.
- [x] Sair não conclui a fase nem avança o confronto; diálogos concluídos e exposições examinadas são preservados durante a sessão.
- [x] Dodds permanece na sala reservada e não reaparece na galeria.
- [x] A porta da galeria exibe `!` enquanto o confronto está pendente.
- [x] É possível sair e retornar várias vezes sem repetir as conversas anteriores.
