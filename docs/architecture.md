# Arquitetura

TypeScript + Phaser 3 + Vite. O museu usa canvas em tela inteira, câmera de acompanhamento e pixel art. A interface do menu e as conversas usam HTML.

## Onde alterar cada parte

| Arquivo                                 | Responsabilidade                                                           |
| --------------------------------------- | -------------------------------------------------------------------------- |
| `src/app/GameApp.ts`                    | Ciclo de vida do jogo, navegação, eventos da tela e carregamento do Phaser |
| `src/ui/views/screens.ts`               | HTML do menu, instruções, capítulos e tela do jogo                         |
| `src/ui/styles.css`                     | Aparência, onda e layout responsivo                                        |
| `src/ui/DialoguePanel.ts`               | Exibição e avanço manual das falas                                         |
| `src/content/museum.ts`                 | Exposições, NPCs, posições e contrato para o combate                       |
| `src/content/museumDialogues.ts`        | Falas originais das conversas                                              |
| `src/game/systems/MuseumQuest.ts`       | Sequência de objetivos, sem dependência do Phaser                          |
| `src/game/input/ExplorationControls.ts` | Teclado, toque e consumo de interações                                     |
| `src/game/entities/PixelCharacter.ts`   | Desenho e animação básica dos personagens                                  |
| `src/game/world/MuseumMap.ts`           | Desenho da galeria, sala reservada e obstáculos                            |
| `src/game/scenes/MuseumScene.ts`        | Integração da exploração, NPCs, colisões, câmera e transição de sala       |

## Regras de progresso

A interação abre uma conversa. Somente a última confirmação chama `MuseumQuest.complete`. A máquina de estados rejeita ações fora de ordem. Durante conversas, o movimento fica pausado. Exposições são opcionais e não alteram a etapa narrativa.

Ao entrar na sala reservada, a mesma cena substitui cenário e NPCs, preservando a missão. Em `combat-ready`, a exploração é suspensa e `DoddsCombatScene` inicia o confronto lateral. Recuar ou perder não avança a missão. A vitória libera `return-grover`; concluir a conversa final libera `leave-museum` e a saída marca `completed`.

O encerramento remove eventos e destrói o Phaser. Voltar ao menu descarta o progresso da sessão.

## Estilo e validação

Use nomes descritivos, funções com responsabilidade definida e blocos multilinha. `npm run format` aplica o Prettier e `npm run format:check` verifica a formatação. `npm run build` verifica TypeScript. `npm test` testa a progressão sem navegador, com Node.js 22.18+ (ou 24).

## Combate

- `CombatModel.ts`: regras puras de alcance, dano, recarga, esquiva e estados de Dodds.
- `CombatArt.ts`: cenário lateral, transformação, espada e partículas de vitória.
- `CombatControls.ts`: teclado e toque.
- `CombatHud.ts`: barras de vida, instruções, pausa, derrota e vitória.
- `DoddsCombatScene.ts`: integra essas partes e devolve o resultado ao museu.

A derrota permite reiniciar apenas o encontro. A pausa e a perda de foco suspendem a simulação. O progresso fica em memória; recarregar a página ou voltar ao menu reinicia o passeio.

## Branch

Exploração, combate e encerramento pertencem à mesma branch `feat/fase-1-museu`, com PR para `main`.
