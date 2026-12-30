# Arquitetura e escopo inicial

GameApp controla o ciclo de vida do motor e da interface. SceneManager cria e descarta ambientes. Cada fábrica de cena recebe o motor e o canvas, sem assumir responsabilidade pelo loop global. A cena é proprietária de suas malhas, materiais, luzes e câmeras.

O museu atual é um blockout: volumes simples para experimentar escala e enquadramento. A câmera orbital serve para inspecionar o cenário; não é o controle final do jogador.

## Crescimento por etapas

1. Museu: personagem, câmera, colisões e entrada de teclado/toque.
2. Interações: objetos selecionáveis, diálogos originais e objetivos.
3. Primeiro encontro: espada, esquiva e inimigo de teste.
4. Transição para escola, Montauk e colina.
5. Acampamento como base explorável.
6. Persistência local versionada e missões por capítulo.

Cada região será carregada separadamente. Recursos pesados deverão ser carregados sob demanda, com indicação de progresso e descarte ao sair. Começar sem multiplayer, contas ou backend. O layout se adapta ao celular, mas jogabilidade móvel e desempenho real ainda precisam ser desenvolvidos e testados.

Diálogos, missões, inventário e salvamento deverão virar módulos quando usados pela primeira fase; não há implementações vazias simulando essas funcionalidades nesta base.
