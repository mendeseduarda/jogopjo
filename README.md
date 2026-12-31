# JogoPJO

Aventura em pixel art 2D para navegador, com TypeScript + Phaser 3 + Vite.

## Rodar

Requer Node.js 22.12+ e npm. Na pasta deste repositório:

```bash
npm install
npm run dev
```

Abra a URL exibida pelo Vite. `npm run build` verifica TypeScript e gera `dist`; `npm run preview` serve o build.

## Primeira fase — O passeio escolar

Menu com praia e onda em pixel art. O museu ocupa toda a tela e tem colisões, NPCs e objetivos sequenciais: Grover → Brunner → Nancy → Dodds → sala reservada → confronto → conversa final com Grover → saída. As exposições continuam opcionais.

- WASD/setas: mover; E/Espaço: conversar, examinar e avançar falas.
- Toque: direcional, E e botão Continuar nas conversas.
- Esc/menu: voltar à praia e reiniciar o progresso da sessão.
- Combate lateral: A/D ou setas para mover, J/Espaço para atacar e K/Shift para esquivar.
- Esc pausa o combate. Após derrota, é possível tentar novamente com vida cheia, sem repetir a exploração.
- É possível recuar para a sala e voltar ao museu; a porta mantém o marcador enquanto Dodds não for derrotada.

Leia [a especificação da fase](docs/issues/01-passeio-escolar.md) e [o mapa dos arquivos](docs/architecture.md).

## Qualidade do código

```bash
npm run format
npm run format:check
npm test
npm run build
```

Os testes usam Node.js 22.18+ ou 24. A configuração do Prettier mantém o código multilinha e consistente.

## Direção do projeto

Cinco capítulos, um por livro. Exploração vista de cima; confrontos em visão lateral com barras de vida no topo; viagem ao acampamento dirigindo o carro de Sally, visto de cima, desviando de obstáculos e monstros. A fase do museu inclui combate e encerramento. Direção e salvamento persistente ainda não estão implementados.

## Organização

- `src/app/GameApp.ts`: menu, diálogos, carregamento do Phaser e ciclo de vida.
- `src/game/scenes/MuseumScene.ts`: cenário, movimentação, colisões e exposições.
- `src/content/chapters.ts`: catálogo dos cinco capítulos.
- `src/ui/styles.css`: interface responsiva.
- `public/assets/textures/menu-beach-pixel.png`: arte do menu.

O museu usa desenho nativo em grade de pixels. A arte anterior da praia permanece no repositório, mas não é carregada.

## Publicação

Site estático: preset Vite, build `npm run build`, saída `dist`. Sem backend ou variáveis de ambiente nesta etapa. A fase 1 é desenvolvida na branch `feat/fase-1-museu`, com exploração, combate e encerramento na mesma PR para `main`.
