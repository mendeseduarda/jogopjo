# JogoPJO

Aventura em pixel art 2D para navegador, com TypeScript + Phaser 3 + Vite.

## Rodar

Requer Node.js 22.12+ e npm. Na pasta deste repositório:

```bash
npm install
npm run dev
```

Abra a URL exibida pelo Vite. `npm run build` verifica TypeScript e gera `dist`; `npm run preview` serve o build.

## Primeira parte disponível

- Menu de praia em pixel art, com Iniciar, Como jogar e Capítulos.
- Museu visto de cima, Percy controlável, câmera de acompanhamento e colisões com objetos e limites.
- Três exposições para examinar, com textos originais e indicador de exploração.
- Teclado: WASD/setas para andar, E/Espaço para examinar, Esc para voltar ao menu.
- Direcional e botão E em dispositivos com ponteiro de toque.
- Apenas o museu do primeiro capítulo está disponível. A exploração não é salva ao sair.

## Direção do projeto

Cinco capítulos, um por livro. Exploração vista de cima; confrontos em visão lateral com barras de vida no topo; viagem ao acampamento dirigindo o carro de Sally, visto de cima, desviando de obstáculos e monstros. Combate, direção, NPCs, missões narrativas e salvamento ainda não estão implementados.

## Organização

- `src/app/GameApp.ts`: menu, diálogos, carregamento do Phaser e ciclo de vida.
- `src/game/scenes/MuseumScene.ts`: cenário, movimentação, colisões e exposições.
- `src/content/chapters.ts`: catálogo dos cinco capítulos.
- `src/ui/styles.css`: interface responsiva.
- `public/assets/textures/menu-beach-pixel.png`: arte do menu.

O museu usa desenho nativo em grade de pixels. A arte anterior da praia permanece no repositório, mas não é carregada.

## Publicação

Site estático: preset Vite, build `npm run build`, saída `dist`. Sem backend ou variáveis de ambiente nesta etapa. As alterações desta migração foram feitas na `main`; etapas futuras podem usar branches.
