import type Phaser from 'phaser';
import { menuView, helpView, chaptersView, gameView } from '../ui/views/screens';

export class GameApp {
  private game: Phaser.Game | null = null;
  private screen = new AbortController();
  private disposed = false;
  private loading = false;
  constructor(private root: HTMLElement) {}
  async start(): Promise<void> {
    this.showMenu();
  }
  private reset(): void {
    this.screen.abort();
    this.screen = new AbortController();
    this.game?.destroy(true);
    this.game = null;
    this.root.replaceChildren();
  }
  private showMenu(): void {
    this.reset();
    this.root.innerHTML = menuView;
    const signal = this.screen.signal;
    this.root
      .querySelector('[data-action="start"]')!
      .addEventListener('click', () => void this.launch(), { signal });
    for (const view of ['help', 'chapters'] as const)
      this.root
        .querySelector(`[data-action="${view}"]`)!
        .addEventListener('click', () => this.openDialog(view), { signal });
    this.root
      .querySelector('.close-dialog')!
      .addEventListener('click', () => this.root.querySelector('dialog')!.close(), {
        signal,
      });
  }
  private openDialog(view: 'help' | 'chapters'): void {
    const dialog = this.root.querySelector('dialog')!;
    const body = dialog.querySelector('.dialog-body')!;
    body.innerHTML = view === 'help' ? helpView : chaptersView();
    body
      .querySelector('[data-museum]')
      ?.addEventListener('click', () => void this.launch(), { once: true });
    dialog.showModal();
  }
  private async launch(): Promise<void> {
    if (this.loading || this.disposed) return;
    this.loading = true;
    this.root.querySelector('dialog')?.close();
    this.root.querySelector('[role="status"]')!.textContent = 'A caminho do museu…';
    try {
      const [{ default: Phaser }, { MuseumScene }] = await Promise.all([
        import('phaser'),
        import('../game/scenes/MuseumScene'),
      ]);
      if (this.disposed) return;
      this.reset();
      this.root.innerHTML = gameView;
      const scene = new MuseumScene();
      this.game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: 'game-stage',
        width: this.root.clientWidth,
        height: window.innerHeight,
        backgroundColor: '#a7a381',
        pixelArt: true,
        roundPixels: true,
        antialias: false,
        scale: { mode: Phaser.Scale.RESIZE },
        scene: [scene],
        callbacks: {
          postBoot: (game) => {
            game.canvas.setAttribute(
              'aria-label',
              'Percy no museu; mova com WASD ou setas e examine com E.',
            );
            game.canvas.tabIndex = 0;
            game.canvas.focus();
          },
        },
      });
      const signal = this.screen.signal;
      this.root
        .querySelector('.return-menu')!
        .addEventListener('click', () => this.showMenu(), { signal });
      window.addEventListener(
        'keydown',
        (e) => {
          if (e.key === 'Escape') this.showMenu();
        },
        { signal },
      );
      this.root.querySelectorAll<HTMLButtonElement>('[data-key]').forEach((button) => {
        const key = button.dataset.key!;
        const release = () => scene.setTouch(key, false);
        button.addEventListener(
          'pointerdown',
          (e) => {
            button.setPointerCapture(e.pointerId);
            scene.setTouch(key, true);
          },
          { signal },
        );
        button.addEventListener('pointerup', release, { signal });
        button.addEventListener('pointercancel', release, { signal });
        button.addEventListener('lostpointercapture', release, { signal });
      });
      window.addEventListener('blur', () => scene.clearInput(), { signal });
    } catch (error) {
      if (!this.disposed) {
        this.showMenu();
        this.root.querySelector('[role="status"]')!.textContent =
          'Não foi possível abrir o museu. Tente novamente.';
      }
      console.error(error);
    } finally {
      this.loading = false;
    }
  }
  dispose(): void {
    this.disposed = true;
    this.reset();
  }
}
