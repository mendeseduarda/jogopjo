import type { CombatModel } from '../game/combat/CombatModel';
import { combatRules } from '../game/combat/CombatModel';

interface PanelAction {
  label: string;
  action: () => void;
}

export class CombatHud {
  private element: HTMLElement;
  private lifetime = new AbortController();
  private panelLifetime = new AbortController();
  private primary?: () => void;
  private playerBar: HTMLProgressElement;
  private enemyBar: HTMLProgressElement;
  private dodgeBar: HTMLProgressElement;
  private status: HTMLElement;

  constructor(
    root: HTMLElement,
    pause: () => void,
    touch: (key: string, down: boolean) => void,
  ) {
    this.element = document.createElement('section');
    this.element.className = 'combat-hud';
    this.element.innerHTML = /* HTML */ `
      <div class="combat-health">
        <div>
          <strong>
            PERCY
            <span data-player-health></span>
          </strong>
          <progress
            data-player-bar
            aria-label="Vida de Percy"
            max="100"
            value="100"
          ></progress>
        </div>
        <button class="combat-pause" aria-label="Pausar combate">Ⅱ</button>
        <div class="enemy-health">
          <strong>
            <span data-enemy-health></span>
            DODDS
          </strong>
          <progress
            data-enemy-bar
            aria-label="Vida de Dodds"
            max="126"
            value="126"
          ></progress>
        </div>
      </div>
      <p class="combat-status" role="status"></p>
      <div class="combat-instructions">
        A/D ou ←/→ · mover &nbsp; J/Espaço · atacar &nbsp; K/Shift · esquivar
      </div>
      <div class="dodge-meter">
        <span data-dodge-label>ESQUIVA PRONTA</span>
        <progress
          data-dodge-bar
          aria-label="Recarga da esquiva"
          max="1"
          value="1"
        ></progress>
      </div>
      <div class="combat-touch" aria-label="Controles do combate">
        <div>
          <button data-combat-key="left" aria-label="Mover à esquerda">◀</button>
          <button data-combat-key="right" aria-label="Mover à direita">▶</button>
        </div>
        <div>
          <button data-combat-key="dodge">Esquiva</button>
          <button data-combat-key="attack">Ataque</button>
        </div>
      </div>
      <section
        class="combat-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="combat-panel-title"
        hidden
      >
        <p class="eyebrow">O PASSEIO ESCOLAR</p>
        <h2 id="combat-panel-title"></h2>
        <p data-panel-text></p>
        <div data-panel-actions></div>
      </section>
    `;
    root.append(this.element);
    this.playerBar = this.element.querySelector('[data-player-bar]')!;
    this.enemyBar = this.element.querySelector('[data-enemy-bar]')!;
    this.dodgeBar = this.element.querySelector('[data-dodge-bar]')!;
    this.status = this.element.querySelector('.combat-status')!;
    this.element
      .querySelector('.combat-pause')!
      .addEventListener('click', pause, { signal: this.lifetime.signal });
    for (const button of this.element.querySelectorAll<HTMLButtonElement>(
      '[data-combat-key]',
    )) {
      const key = button.dataset.combatKey!;
      button.addEventListener(
        'pointerdown',
        (event) => {
          button.setPointerCapture(event.pointerId);
          touch(key, true);
        },
        { signal: this.lifetime.signal },
      );
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        button.addEventListener(event, () => touch(key, false), {
          signal: this.lifetime.signal,
        });
      }
    }
  }

  update(model: CombatModel): void {
    this.playerBar.value = model.playerHealth;
    this.enemyBar.value = model.enemyHealth;
    this.dodgeBar.value = model.dodgeRecharge;
    this.element.querySelector('[data-player-health]')!.textContent =
      `${model.playerHealth}/${combatRules.playerHealth}`;
    this.element.querySelector('[data-enemy-health]')!.textContent =
      `${model.enemyHealth}/${combatRules.enemyHealth}`;
    this.element.querySelector('[data-dodge-label]')!.textContent = model.dodgeReady
      ? 'ESQUIVA PRONTA'
      : 'RECARREGANDO ESQUIVA';
    this.status.textContent =
      model.enemyPhase === 'windup'
        ? model.enemyAttack === 'claw'
          ? 'GARRAS! Afaste-se ou esquive.'
          : 'INVESTIDA! Prepare a esquiva.'
        : model.enemyPhase === 'recovery'
          ? 'Dodds está vulnerável. Ataque!'
          : 'Aproxime-se e observe os movimentos.';
    this.status.classList.toggle('danger', model.enemyPhase === 'windup');
  }

  showPanel(title: string, text: string, actions: PanelAction[]): void {
    this.panelLifetime.abort();
    this.panelLifetime = new AbortController();
    const panel = this.element.querySelector<HTMLElement>('.combat-panel')!;
    panel.hidden = false;
    panel.querySelector('h2')!.textContent = title;
    panel.querySelector('[data-panel-text]')!.textContent = text;
    const buttons = panel.querySelector('[data-panel-actions]')!;
    buttons.replaceChildren();
    this.primary = actions[0]?.action;
    for (const item of actions) {
      const button = document.createElement('button');
      button.textContent = item.label;
      button.addEventListener('click', item.action, {
        signal: this.panelLifetime.signal,
      });
      buttons.append(button);
    }
    this.element.classList.add('has-panel');
  }

  activatePrimary(): void {
    this.primary?.();
  }

  hidePanel(): void {
    this.element.querySelector<HTMLElement>('.combat-panel')!.hidden = true;
    this.primary = undefined;
    this.element.classList.remove('has-panel');
  }

  dispose(): void {
    this.lifetime.abort();
    this.panelLifetime.abort();
    this.element.remove();
  }
}
