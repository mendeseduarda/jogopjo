import type { Engine } from '@babylonjs/core';
import type { SceneManager } from '../game/systems/SceneManager';
import { chapters } from '../content/chapters';

const shell = `<svg class="shell-art" viewBox="0 0 260 190" aria-hidden="true"><defs><radialGradient id="pearl" cx="50%" cy="90%" r="90%"><stop stop-color="#d4a175"/><stop offset=".35" stop-color="#f5dbc0"/><stop offset=".8" stop-color="#fff2db"/><stop offset="1" stop-color="#e2b18a"/></radialGradient></defs><path fill="url(#pearl)" stroke="#a77c56" stroke-width="2" d="M103 166 Q78 180 74 161 L66 146 Q38 146 38 122 Q13 114 24 91 Q5 68 30 54 Q25 28 54 27 Q65 5 88 18 Q106 -2 130 13 Q155 -2 174 18 Q198 5 208 29 Q237 29 231 54 Q254 70 236 91 Q247 116 222 123 Q220 148 195 146 L186 162 Q182 180 157 166 Q130 181 103 166Z"/><g fill="none" stroke="#b88664" stroke-opacity=".35" stroke-width="2"><path d="M130 161 Q58 95 30 54M130 161 Q80 76 54 27M130 161 Q108 77 88 18M130 161V14M130 161Q153 77 174 18M130 161Q180 76 208 29M130 161Q201 95 231 54M130 161Q69 119 24 91M130 161Q191 119 236 91"/></g></svg>`;

export class GameApp {
  private engine: Engine | null = null;
  private scenes: SceneManager | null = null;
  private lifetime = new AbortController();
  private screen = new AbortController();
  private loading = false;
  private disposed = false;
  private readonly resize = () => this.engine?.resize();

  constructor(private root: HTMLElement) {}

  async start(): Promise<void> {
    window.addEventListener('resize', this.resize, { signal: this.lifetime.signal });
    this.showMenu(true);
  }

  private resetScreen(): void {
    this.screen.abort();
    this.screen = new AbortController();
    this.engine?.stopRenderLoop();
    this.scenes?.dispose();
    this.engine?.dispose();
    this.engine = null;
    this.scenes = null;
  }

  private showMenu(intro = false): void {
    this.resetScreen();
    this.root.innerHTML = `
      <section class="beach-menu ${intro ? 'arrival' : ''}" aria-label="Menu principal">
        <div class="shore-glimmer" aria-hidden="true"></div>
        <div class="sea-wash" aria-hidden="true"><svg viewBox="0 0 1600 240" preserveAspectRatio="none"><path d="M0 0H1600V130Q1440 220 1280 145T960 145T640 145T320 145T0 145Z"/></svg></div>
        <div class="menu-content">
          <div class="title-mark" aria-hidden="true">♆</div>
          <h1><span>Percy Jackson</span><small>E OS OLIMPIANOS</small></h1>
          <div class="title-rule" aria-hidden="true"><i></i> ◆ <i></i></div>
          <nav class="shell-menu" aria-label="Escolha sua aventura">
            <button class="shell-button primary" data-action="start">${shell}<span>Iniciar</span></button>
            <button class="shell-button" data-action="help">${shell}<span>Como jogar</span></button>
            <button class="shell-button" data-action="chapters">${shell}<span>Capítulos</span></button>
          </nav>
        </div>
        <p class="shore-note">O mar está chamando.</p>
        <dialog class="parchment" aria-labelledby="dialog-title"><button class="close-dialog" aria-label="Fechar">×</button><div class="dialog-body"></div></dialog>
        <p class="menu-status" role="status"></p>
      </section>`;
    const signal = this.screen.signal;
    this.root.querySelector('[data-action="start"]')!.addEventListener('click', () => void this.launch(), { signal });
    this.root.querySelector('[data-action="help"]')!.addEventListener('click', () => this.openDialog('help'), { signal });
    this.root.querySelector('[data-action="chapters"]')!.addEventListener('click', () => this.openDialog('chapters'), { signal });
    const dialog = this.root.querySelector('dialog')!;
    dialog.querySelector('.close-dialog')!.addEventListener('click', () => dialog.close(), { signal });
    dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } }, { signal });
  }

  private openDialog(view: 'help' | 'chapters'): void {
    const dialog = this.root.querySelector('dialog')!;
    const body = dialog.querySelector('.dialog-body')!;
    if (view === 'help') {
      body.innerHTML = `<p class="overline">ANTES DA JORNADA</p><h2 id="dialog-title">Como jogar</h2><p>Seu primeiro destino é o museu.</p><dl class="controls"><div><dt>Arrastar</dt><dd>Olhar ao redor do cenário</dd></div><div><dt>Rolar / pinçar</dt><dd>Aproximar ou afastar a câmera</dd></div><div><dt>Esc / Menu</dt><dd>Voltar para esta praia</dd></div></dl><p class="small-note">Por enquanto, você pode conhecer o cenário. A movimentação de Percy e as missões chegam na próxima etapa.</p>`;
    } else {
      body.innerHTML = `<p class="overline">CINCO LIVROS · UMA JORNADA</p><h2 id="dialog-title">Capítulos</h2><div class="chapter-list">${chapters.map((chapter, i) => `<button class="chapter" ${i ? 'disabled' : 'data-museum'}><span class="chapter-number">${['I', 'II', 'III', 'IV', 'V'][i]}</span><span><strong>${chapter.title}</strong><small>${i ? 'Em breve' : 'O passeio escolar · Explorar cenário'}</small></span><span aria-hidden="true">${i ? '◇' : '→'}</span></button>`).join('')}</div>`;
      body.querySelector('[data-museum]')!.addEventListener('click', () => void this.launch(), { once: true });
    }
    dialog.showModal();
  }

  private async launch(): Promise<void> {
    if (this.loading || this.disposed) return;
    this.loading = true;
    this.root.querySelector('dialog')?.close();
    const status = this.root.querySelector<HTMLElement>('[role="status"]');
    if (status) status.textContent = 'A caminho do museu…';
    this.root.querySelectorAll<HTMLButtonElement>('.shell-button').forEach(button => { button.disabled = true; });
    try {
      const [{ Engine }, { SceneManager }] = await Promise.all([import('@babylonjs/core/Engines/engine'), import('../game/systems/SceneManager')]);
      if (this.disposed) return;
      if (!Engine.isSupported()) throw new Error('WebGL indisponível');
      this.resetScreen();
      this.root.innerHTML = `<section class="game-screen"><canvas tabindex="0" aria-label="Museu tridimensional"></canvas><div class="game-location"><small>O LADRÃO DE RAIOS</small><h2>O passeio escolar</h2></div><button class="return-menu">☰ <span>Menu</span></button></section>`;
      const canvas = this.root.querySelector('canvas')!;
      this.engine = new Engine(canvas, true, { stencil: true }, true);
      this.engine.setHardwareScalingLevel(Math.max(1, window.devicePixelRatio / 1.5));
      this.scenes = new SceneManager(this.engine, canvas);
      this.scenes.load('museum');
      this.engine.runRenderLoop(() => this.scenes?.render());
      this.root.querySelector('.return-menu')!.addEventListener('click', () => this.showMenu(), { signal: this.screen.signal });
      window.addEventListener('keydown', event => { if (event.key === 'Escape') this.showMenu(); }, { signal: this.screen.signal });
      canvas.focus();
    } catch (error) {
      if (this.disposed) return;
      this.showMenu();
      this.root.querySelector('[role="status"]')!.textContent = 'Não foi possível abrir o museu. Verifique a conexão e a aceleração gráfica do navegador.';
      console.error(error);
    } finally {
      this.loading = false;
    }
  }

  dispose(): void {
    this.disposed = true;
    this.lifetime.abort();
    this.resetScreen();
  }
}
