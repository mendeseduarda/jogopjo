import { chapters } from '../../content/chapters';
const shell = /* HTML */ `
  <svg
    class="shell-icon"
    viewBox="0 0 24 20"
    aria-hidden="true"
    shape-rendering="crispEdges"
  >
    <path fill="#b17850" d="M8 0h8v2h4v2h2v4h2v6h-4v2h-4v4H8v-4H4v-2H0V8h2V4h2V2h4Z" />
    <path fill="#ffe1a0" d="M8 2h8v2h4v4h2v4h-4v2h-4v4h-4v-4H6v-2H2V8h2V4h4Z" />
    <path fill="#d79f68" d="M11 2h2v13h-2ZM6 5h2v5h2v4H8v-3H6ZM16 5h2v6h-2v3h-2v-4h2Z" />
  </svg>
`;
export const menuView = /* HTML */ `
  <section class="beach-menu" aria-label="Menu principal">
    <div class="sea-sparkles" aria-hidden="true"></div>
    <div class="pixel-wave" aria-hidden="true">
      <div class="wave-ripples"></div>
      <svg
        class="wave-foam"
        viewBox="0 0 320 48"
        preserveAspectRatio="none"
        shape-rendering="crispEdges"
      >
        <path
          fill="#d6f4d9"
          d="M0 0H320V24H304V32H288V28H272V36H248V40H224V32H200V36H176V44H152V36H128V40H104V32H80V36H56V28H32V32H16V24H0Z"
        />
        <path
          fill="#80cec0"
          d="M0 0H320V16H304V24H288V20H272V28H248V32H224V24H200V28H176V36H152V28H128V32H104V24H80V28H56V20H32V24H16V16H0Z"
        />
        <path
          fill="#2996a0"
          d="M0 0H320V8H304V16H288V12H272V20H248V24H224V16H200V20H176V28H152V20H128V24H104V16H80V20H56V12H32V16H16V8H0Z"
        />
      </svg>
    </div>
    <header class="menu-top">
      <span>
        PJO
        <b>◆</b>
        AVENTURA EM PIXELS
      </span>
      <span>VERSÃO 0.2</span>
    </header>
    <main class="menu-content">
      <p class="eyebrow">UMA JORNADA ENTRE DEUSES E MONSTROS</p>
      <div class="trident" aria-hidden="true">♆</div>
      <h1>
        PERCY
        <br />
        JACKSON
      </h1>
      <p class="subtitle">E OS OLIMPIANOS</p>
      <div class="ornament">━━━━ ◆ ━━━━</div>
      <nav class="shell-menu" aria-label="Escolha sua aventura">
        <button class="shell-button primary" data-action="start">
          ${shell}
          <span>INICIAR JORNADA</span>
          <small>01 · O passeio escolar</small>
        </button>
        <div class="secondary-menu">
          <button class="shell-button" data-action="help">${shell}COMO JOGAR</button>
          <button class="shell-button" data-action="chapters">${shell}CAPÍTULOS</button>
        </div>
      </nav>
      <p class="shore-note">O mar está chamando.</p>
    </main>
    <footer class="menu-bottom">
      <span>CAPÍTULO I · O LADRÃO DE RAIOS</span>
      <span>EXPLORAR · DESCOBRIR · ENFRENTAR</span>
    </footer>
    <dialog aria-labelledby="dialog-title">
      <button class="close-dialog" aria-label="Fechar">×</button>
      <div class="dialog-body"></div>
    </dialog>
    <p class="menu-status" role="status"></p>
  </section>
`;
export const helpView = /* HTML */ `
  <p class="eyebrow">ANTES DA JORNADA</p>
  <h2 id="dialog-title">Como jogar</h2>
  <p>Encontre Grover e acompanhe os objetivos do passeio escolar.</p>
  <dl>
    <dt>WASD / Setas</dt>
    <dd>Movimentar Percy</dd>
    <dt>E / Espaço</dt>
    <dd>Conversar, examinar e avançar diálogos</dd>
    <dt>A/D · J · K</dt>
    <dd>No combate: mover, atacar e esquivar. Setas, Espaço e Shift também funcionam.</dd>
    <dt>Esc / Menu</dt>
    <dd>Voltar à praia</dd>
  </dl>
  <p>No celular, use o direcional e o botão de interação.</p>
  <p class="small-note">
    O passeio inclui exploração e combate. Você pode recuar da sala e voltar depois. A
    viagem com Sally fica para outra fase.
  </p>
`;
function chapterButton(chapter: (typeof chapters)[number], index: number): string {
  const available = index === 0;
  const status = available ? 'Museu · Fase 1' : 'Em breve';

  return /* HTML */ `
    <button class="chapter" ${available ? 'data-museum' : 'disabled'}>
      <span class="chapter-number">0${index + 1}</span>
      <span>
        <strong>${chapter.title}</strong>
        <small>${status}</small>
      </span>
      <span>${available ? '→' : '◇'}</span>
    </button>
  `;
}

export function chaptersView(): string {
  const buttons = chapters.map(chapterButton).join('');
  return /* HTML */ `
    <p class="eyebrow">CINCO LIVROS · UMA JORNADA</p>
    <h2 id="dialog-title">Capítulos</h2>
    <div class="chapter-list">${buttons}</div>
  `;
}

export const gameView = /* HTML */ `
  <section class="game-screen">
    <div class="game-objective" role="status">Encontre Grover</div>
    <button class="return-menu" aria-label="Voltar ao menu" title="Voltar ao menu (Esc)">
      ☰
    </button>
    <div id="game-stage" aria-label="Museu em pixel art, visão de cima"></div>
    <div class="touch-controls" aria-label="Controles de movimento">
      <div class="dpad">
        <button data-key="up" aria-label="Cima">▲</button>
        <button data-key="left" aria-label="Esquerda">◀</button>
        <button data-key="down" aria-label="Baixo">▼</button>
        <button data-key="right" aria-label="Direita">▶</button>
      </div>
      <button data-key="interact" aria-label="Examinar">E</button>
    </div>
    <section
      class="phase-complete"
      role="dialog"
      aria-modal="true"
      aria-labelledby="phase-complete-title"
      hidden
    >
      <p class="eyebrow">CAPÍTULO I · FASE 1</p>
      <h2 id="phase-complete-title">Passeio escolar concluído</h2>
      <p>Dodds foi derrotada. Percy encontrou Grover e voltou ao grupo.</p>
      <p data-exhibit-count></p>
      <p>A próxima parada será a escola Yancy. Continua em uma próxima fase.</p>
      <button data-complete-menu>Voltar à praia</button>
    </section>
    <section class="exhibit-dialog" role="dialog" aria-label="Conversa" hidden>
      <strong data-speaker></strong>
      <p data-dialogue-text></p>
      <button data-dialogue-next>Continuar →</button>
      <small>E / Espaço · continuar</small>
    </section>
  </section>
`;
