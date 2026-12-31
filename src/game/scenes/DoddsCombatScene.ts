import Phaser from 'phaser';
import { CombatModel } from '../combat/CombatModel';
import { CombatArt } from '../combat/CombatArt';
import { CombatControls } from '../input/CombatControls';
import { CombatHud } from '../../ui/CombatHud';

export interface CombatSceneData {
  onReturn: (victory: boolean) => void;
  skipIntro?: boolean;
}

export class DoddsCombatScene extends Phaser.Scene {
  private model!: CombatModel;
  private art!: CombatArt;
  private controls!: CombatControls;
  private hud!: CombatHud;
  private combatData!: CombatSceneData;
  private mode: 'intro' | 'playing' | 'paused' | 'result' = 'intro';
  private transformed = 0;
  private hasSword = false;
  private victoryDust = 0;
  private returning = false;
  private root!: HTMLElement;

  constructor() {
    super('museum-combat');
  }

  init(data: CombatSceneData): void {
    this.combatData = data;
  }

  create(): void {
    this.model = new CombatModel();
    this.mode = 'intro';
    this.returning = false;
    this.transformed = this.combatData.skipIntro ? 1 : 0;
    this.hasSword = !!this.combatData.skipIntro;
    this.victoryDust = 0;
    this.art = new CombatArt(this);
    this.controls = new CombatControls(this);
    this.root = document.querySelector('.game-screen')!;
    this.root.classList.add('in-combat');
    this.hud = new CombatHud(
      this.root,
      () => this.togglePause(),
      (key, down) => this.controls.setTouch(key, down),
    );
    this.input.keyboard!.enabled = true;
    this.input.keyboard!.on('keydown-ENTER', () => this.hud.activatePrimary());
    this.fitArena();
    this.scale.on('resize', this.fitArena, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.fitArena, this);
      this.controls.clear();
      this.hud.dispose();
      this.root.classList.remove('in-combat');
    });
    if (this.combatData.skipIntro) this.startFight();
    else this.showTransformation();
  }

  private fitArena(): void {
    const zoom = this.scale.width / 640;
    this.cameras.main.setZoom(zoom).setScroll(0, 0);
    // Alinha o canto do mundo ao canto da tela, independentemente da proporção.
    this.cameras.main.setOrigin(0, 0);
    // Reserva espaço para os controles de toque em telas estreitas.
    this.art.resize(this.scale.height / zoom, Math.max(86, 140 / zoom));
  }

  private showTransformation(): void {
    this.hud.showPanel(
      'Isto não é uma professora.',
      'As mãos de Dodds viram garras. Asas escuras se abrem entre as colunas. Percy precisa se defender.',
      [
        { label: 'Continuar →', action: () => this.showSword() },
        { label: 'Recuar para a sala', action: () => this.returnToMuseum(false) },
      ],
    );
    this.tweens.add({ targets: this, transformed: 1, duration: 1400 });
  }

  private showSword(): void {
    this.hasSword = true;
    this.hud.showPanel(
      'Uma caneta. Uma espada.',
      'Brunner aparece na porta e lança uma caneta. “Percy, pegue!” Ao tirar a tampa, Percy vê uma lâmina de bronze crescer em sua mão.',
      [{ label: 'Como lutar →', action: () => this.showTutorial() }],
    );
  }

  private showTutorial(): void {
    this.hud.showPanel(
      'Observe. Esquive. Ataque.',
      'Mova com A/D ou ←/→. Ataque com J ou Espaço quando estiver perto. Use K ou Shift para esquivar; espere a recarga. Dodds avisa antes de atacar e fica vulnerável depois. No celular, use os botões na tela.',
      [{ label: 'Começar confronto', action: () => this.startFight() }],
    );
  }

  private startFight(): void {
    this.transformed = 1;
    this.hasSword = true;
    this.mode = 'playing';
    this.controls.clear();
    this.hud.hidePanel();
    this.game.canvas.focus();
  }

  togglePause(): void {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.controls.clear();
      this.hud.showPanel(
        'Combate pausado',
        'O confronto só continua quando você retomar.',
        [
          { label: 'Continuar combate', action: () => this.startFight() },
          { label: 'Recuar para a sala', action: () => this.returnToMuseum(false) },
        ],
      );
    } else if (this.mode === 'paused') this.startFight();
  }

  pauseOnBlur(): void {
    this.controls.clear();
    if (this.mode === 'playing') this.togglePause();
  }

  private finishFight(): void {
    this.mode = 'result';
    this.controls.clear();
    if (this.model.result === 'won') {
      this.tweens.add({ targets: this, victoryDust: 1, duration: 900 });
      this.time.delayedCall(950, () =>
        this.hud.showPanel(
          'Dodds foi derrotada',
          'A Fúria se desfaz em poeira dourada. O museu parece silencioso outra vez. Encontre Grover na galeria.',
          [{ label: 'Voltar ao museu', action: () => this.returnToMuseum(true) }],
        ),
      );
    } else {
      this.hud.showPanel(
        'Ainda não acabou.',
        'Percy caiu, mas você pode tentar novamente a partir deste confronto. Observe o aviso e esquive antes do golpe.',
        [
          {
            label: 'Tentar novamente',
            action: () => this.scene.restart({ ...this.combatData, skipIntro: true }),
          },
          { label: 'Voltar à sala', action: () => this.returnToMuseum(false) },
        ],
      );
    }
  }

  private returnToMuseum(victory: boolean): void {
    if (this.returning) return;
    this.returning = true;
    const onReturn = this.combatData.onReturn;
    this.scene.stop();
    this.scene.wake('museum');
    onReturn(victory);
  }

  update(_time: number, delta: number): void {
    if (!this.model) return;
    if (this.mode === 'playing') {
      this.model.step(delta, this.controls.consume());
      if (this.model.result !== 'playing') this.finishFight();
    }
    this.art.render(this.model, this.transformed, this.hasSword, this.victoryDust);
    this.hud.update(this.model);
  }
}
