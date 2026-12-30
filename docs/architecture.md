# Arquitetura e direção

TypeScript + Phaser 3 + Vite substituem o Babylon.js. GameApp monta a interface HTML acessível e importa o motor apenas ao iniciar o museu. Ao voltar ao menu, destrói o jogo e cancela os eventos da tela. MuseumScene usa canvas redimensionável em tela inteira (RESIZE), cenário de 800 × 608, pixelArt e arredondamento de câmera. O zoom acompanha a proporção da tela e os limites da câmera ficam dentro do museu, evitando bordas vazias. Cabeçalho e rodapé externos foram removidos.

A movimentação é normalizada nas diagonais e usa delta limitado para não atravessar obstáculos após pausa. Colisões usam o retângulo dos pés; o cenário é feito com tiles e formas em coordenadas inteiras. Textos das exposições são inseridos como texto no DOM. Não há áudio.

## Implementado

Praia em pixel art, catálogo de capítulos, instruções, museu explorável, movimento com teclado/toque, câmera, colisões, interação com três exposições e progresso temporário. Reiniciar o museu reinicia a exploração.

## Próximas etapas acordadas

1. Refinar sprites direcionais, NPCs, diálogos e sequência do passeio escolar.
2. Confrontos em cena lateral dedicada, barras de vida no topo e retorno à exploração.
3. Viagem com Sally: carro visto de cima, obstáculos e monstros na pista até o acampamento.
4. Ampliar o acampamento e a progressão dos cinco capítulos.
5. Salvamento local versionado.

Combate e direção são planejamento, não modos disponíveis. Ainda não há contas, backend ou multiplayer.
