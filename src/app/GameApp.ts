import type Phaser from 'phaser';
import { chapters } from '../content/chapters';

const shell = `<svg class="shell-icon" viewBox="0 0 24 20" aria-hidden="true" shape-rendering="crispEdges"><path fill="#b17850" d="M8 0h8v2h4v2h2v4h2v6h-4v2h-4v4H8v-4H4v-2H0V8h2V4h2V2h4Z"/><path fill="#ffe1a0" d="M8 2h8v2h4v4h2v4h-4v2h-4v4h-4v-4H6v-2H2V8h2V4h4Z"/><path fill="#d79f68" d="M11 2h2v13h-2ZM6 5h2v5h2v4H8v-3H6ZM16 5h2v6h-2v3h-2v-4h2Z"/></svg>`;

export class GameApp {
  private game: Phaser.Game | null = null;
  private screen = new AbortController();
  private disposed = false;
  private loading = false;
  constructor(private root: HTMLElement) {}
  async start(): Promise<void> { this.showMenu(); }
  private reset(): void {
    this.screen.abort();
    this.screen = new AbortController();
    this.game?.destroy(true);
    this.game = null;
    this.root.replaceChildren();
  }
  private showMenu(): void {
    this.reset();
    this.root.innerHTML = `<section class="beach-menu" aria-label="Menu principal">
      <div class="sea-sparkles" aria-hidden="true"></div>
      <div class="pixel-wave" aria-hidden="true"><div class="wave-ripples"></div><svg class="wave-foam" viewBox="0 0 320 48" preserveAspectRatio="none" shape-rendering="crispEdges"><path fill="#d6f4d9" d="M0 0H320V24H304V32H288V28H272V36H248V40H224V32H200V36H176V44H152V36H128V40H104V32H80V36H56V28H32V32H16V24H0Z"/><path fill="#80cec0" d="M0 0H320V16H304V24H288V20H272V28H248V32H224V24H200V28H176V36H152V28H128V32H104V24H80V28H56V20H32V24H16V16H0Z"/><path fill="#2996a0" d="M0 0H320V8H304V16H288V12H272V20H248V24H224V16H200V20H176V28H152V20H128V24H104V16H80V20H56V12H32V16H16V8H0Z"/></svg></div>
      <header class="menu-top"><span>PJO <b>◆</b> AVENTURA EM PIXELS</span><span>VERSÃO 0.2</span></header>
      <main class="menu-content"><p class="eyebrow">UMA JORNADA ENTRE DEUSES E MONSTROS</p>
      <div class="trident" aria-hidden="true">♆</div><h1>PERCY<br>JACKSON</h1><p class="subtitle">E OS OLIMPIANOS</p>
      <div class="ornament">━━━━ ◆ ━━━━</div>
      <nav class="shell-menu" aria-label="Escolha sua aventura">
      <button class="shell-button primary" data-action="start">${shell}<span>INICIAR JORNADA</span><small>01 · O passeio escolar</small></button>
      <div class="secondary-menu"><button class="shell-button" data-action="help">${shell}COMO JOGAR</button><button class="shell-button" data-action="chapters">${shell}CAPÍTULOS</button></div>
      </nav><p class="shore-note">O mar está chamando.</p></main>
      <footer class="menu-bottom"><span>CAPÍTULO I · O LADRÃO DE RAIOS</span><span>EXPLORAR · DESCOBRIR · ENFRENTAR</span></footer>
      <dialog aria-labelledby="dialog-title"><button class="close-dialog" aria-label="Fechar">×</button><div class="dialog-body"></div></dialog><p class="menu-status" role="status"></p></section>`;
    const signal = this.screen.signal;
    this.root.querySelector('[data-action="start"]')!.addEventListener('click', () => void this.launch(), { signal });
    for (const view of ['help', 'chapters'] as const) this.root.querySelector(`[data-action="${view}"]`)!.addEventListener('click', () => this.openDialog(view), { signal });
    this.root.querySelector('.close-dialog')!.addEventListener('click', () => this.root.querySelector('dialog')!.close(), { signal });
  }
  private openDialog(view: 'help' | 'chapters'): void {
    const dialog = this.root.querySelector('dialog')!;
    const body = dialog.querySelector('.dialog-body')!;
    body.innerHTML = view === 'help'
      ? `<p class="eyebrow">ANTES DA JORNADA</p><h2 id="dialog-title">Como jogar</h2><p>Explore o museu e descubra suas exposições.</p><dl><dt>WASD / Setas</dt><dd>Movimentar Percy</dd><dt>E / Espaço</dt><dd>Examinar uma exposição próxima</dd><dt>Esc / Menu</dt><dd>Voltar à praia</dd></dl><p>No celular, use o direcional e o botão de interação.</p><p class="small-note">Esta primeira parte é de exploração. Confrontos laterais e a viagem de carro com Sally chegam nas próximas etapas.</p>`
      : `<p class="eyebrow">CINCO LIVROS · UMA JORNADA</p><h2 id="dialog-title">Capítulos</h2><div class="chapter-list">${chapters.map((c,i)=>`<button class="chapter" ${i ? 'disabled' : 'data-museum'}><span class="chapter-number">0${i+1}</span><span><strong>${c.title}</strong><small>${i ? 'Em breve' : 'Museu · Exploração disponível'}</small></span><span>${i ? '◇' : '→'}</span></button>`).join('')}</div>`;
    body.querySelector('[data-museum]')?.addEventListener('click', () => void this.launch(), { once: true });
    dialog.showModal();
  }
  private async launch(): Promise<void> {
    if (this.loading || this.disposed) return;
    this.loading = true;
    this.root.querySelector('dialog')?.close();
    this.root.querySelector('[role="status"]')!.textContent = 'A caminho do museu…';
    try {
      const [{ default: Phaser }, { MuseumScene }] = await Promise.all([import('phaser'), import('../game/scenes/MuseumScene')]);
      if (this.disposed) return;
      this.reset();
      this.root.innerHTML = `<section class="game-screen"><div class="game-objective" role="status">EXPLORE A GALERIA · 0/3</div><button class="return-menu" aria-label="Voltar ao menu" title="Voltar ao menu (Esc)">☰</button><div id="game-stage" aria-label="Museu em pixel art, visão de cima"></div><div class="touch-controls" aria-label="Controles de movimento"><div class="dpad"><button data-key="up" aria-label="Cima">▲</button><button data-key="left" aria-label="Esquerda">◀</button><button data-key="down" aria-label="Baixo">▼</button><button data-key="right" aria-label="Direita">▶</button></div><button data-key="interact" aria-label="Examinar">E</button></div><div class="exhibit-dialog" role="status" hidden></div></section>`;
      const scene = new MuseumScene();
      this.game = new Phaser.Game({ type: Phaser.AUTO, parent: 'game-stage', width: this.root.clientWidth, height: window.innerHeight, backgroundColor: '#a7a381', pixelArt: true, roundPixels: true, antialias: false, scale: { mode: Phaser.Scale.RESIZE }, scene: [scene], callbacks: { postBoot: game => { game.canvas.setAttribute('aria-label','Percy no museu; mova com WASD ou setas e examine com E.'); game.canvas.tabIndex = 0; game.canvas.focus(); } } });
      const signal = this.screen.signal;
      this.root.querySelector('.return-menu')!.addEventListener('click', () => this.showMenu(), { signal });
      window.addEventListener('keydown', e => { if (e.key === 'Escape') this.showMenu(); }, { signal });
      this.root.querySelectorAll<HTMLButtonElement>('[data-key]').forEach(button => {
        const key = button.dataset.key!;
        const release = () => scene.setTouch(key, false);
        button.addEventListener('pointerdown', e => { button.setPointerCapture(e.pointerId); scene.setTouch(key, true); }, { signal });
        button.addEventListener('pointerup', release, { signal });
        button.addEventListener('pointercancel', release, { signal });
        button.addEventListener('lostpointercapture', release, { signal });
      });
      window.addEventListener('blur', () => scene.clearInput(), { signal });
    } catch (error) {
      if (!this.disposed) { this.showMenu(); this.root.querySelector('[role="status"]')!.textContent = 'Não foi possível abrir o museu. Tente novamente.'; }
      console.error(error);
    } finally { this.loading = false; }
  }
  dispose(): void { this.disposed = true; this.reset(); }
}
