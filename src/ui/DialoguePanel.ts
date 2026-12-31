import type { DialogueLine } from '../content/museumDialogues';

/** O texto só avança por ação do jogador. O final da conversa libera o objetivo. */
export class DialoguePanel {
  private lines: DialogueLine[] = [];
  private index = 0;
  private onComplete?: () => void;
  private lifetime = new AbortController();
  private panel: HTMLElement;
  private speaker: HTMLElement;
  private text: HTMLElement;
  private next: HTMLButtonElement;

  constructor(root: HTMLElement) {
    this.panel = root.querySelector('.exhibit-dialog')!;
    this.speaker = this.panel.querySelector('[data-speaker]')!;
    this.text = this.panel.querySelector('[data-dialogue-text]')!;
    this.next = this.panel.querySelector('[data-dialogue-next]')!;
    this.next.addEventListener('click', () => this.advance(), {
      signal: this.lifetime.signal,
    });
  }

  get isOpen(): boolean {
    return !this.panel.hidden;
  }

  open(lines: DialogueLine[], onComplete?: () => void): void {
    this.lines = lines;
    this.index = 0;
    this.onComplete = onComplete;
    this.panel.hidden = false;
    this.render();
  }

  advance(): void {
    if (!this.isOpen) return;
    this.index += 1;
    if (this.index < this.lines.length) {
      this.render();
      return;
    }
    this.panel.hidden = true;
    const complete = this.onComplete;
    this.onComplete = undefined;
    complete?.();
  }

  private render(): void {
    const line = this.lines[this.index];
    this.speaker.textContent = line.speaker;
    this.text.textContent = line.text;
    this.next.textContent =
      this.index === this.lines.length - 1 ? 'Concluir conversa ✓' : 'Continuar →';
  }

  dispose(): void {
    this.lifetime.abort();
    this.onComplete = undefined;
  }
}
