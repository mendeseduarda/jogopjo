import Phaser from 'phaser';
import {
  exhibits,
  museumNpcs,
  sideRoomDoor,
  sideRoomExit,
  combatHandoff,
} from '../../content/museum';
import type { NpcId } from '../../content/museum';
import { museumDialogues } from '../../content/museumDialogues';
import { PixelCharacter } from '../entities/PixelCharacter';
import { ExplorationControls } from '../input/ExplorationControls';
import { MuseumQuest } from '../systems/MuseumQuest';
import type { QuestAction } from '../systems/MuseumQuest';
import { drawMuseum, drawSideRoom } from '../world/MuseumMap';
import { DialoguePanel } from '../../ui/DialoguePanel';

interface Npc {
  character: PixelCharacter;
  label: Phaser.GameObjects.Text;
}
interface Interaction {
  x: number;
  y: number;
  label: string;
  action: () => void;
}

export class MuseumScene extends Phaser.Scene {
  private player!: PixelCharacter;
  private controls?: ExplorationControls;
  private map!: ReturnType<typeof drawMuseum>;
  private npcs = new Map<NpcId, Npc>();
  private quest = new MuseumQuest();
  private dialogue!: DialoguePanel;
  private prompt!: Phaser.GameObjects.Text;
  private marker!: Phaser.GameObjects.Text;
  private objective!: HTMLElement;
  private get inSideRoom(): boolean {
    return this.quest.isInSideRoom;
  }
  private transitioning = false;

  constructor() {
    super('museum');
  }

  create(): void {
    this.quest = new MuseumQuest();
    this.transitioning = false;
    this.npcs.clear();
    this.map = drawMuseum(this);
    this.player = new PixelCharacter(this, 400, 464);
    this.createNpcs();
    this.controls = new ExplorationControls(this);
    const root = document.querySelector<HTMLElement>('.game-screen')!;
    this.dialogue = new DialoguePanel(root);
    this.objective = root.querySelector('.game-objective')!;
    this.prompt = this.add
      .text(0, 0, 'E · CONVERSAR', {
        fontFamily: 'monospace',
        fontSize: '9px',
        color: '#fff0c4',
        backgroundColor: '#254a4e',
        padding: { x: 6, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(10)
      .setVisible(false);
    this.marker = this.add
      .text(0, 0, '!', {
        fontFamily: 'monospace',
        fontSize: '18px',
        color: '#ffdf87',
        stroke: '#514636',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(9);
    this.cameras.main
      .startFollow(this.player.view, true, 1, 1, 0, 16)
      .setRoundPixels(true);
    this.fitCamera();
    this.refreshObjective();
    this.scale.on('resize', this.fitCamera, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.fitCamera, this);
      this.dialogue.dispose();
    });
  }

  setTouch(key: string, active: boolean): void {
    this.controls?.setTouch(key, active);
  }
  clearInput(): void {
    this.controls?.clear();
  }

  private createNpcs(): void {
    for (const definition of museumNpcs) {
      if (
        definition.id === 'dodds' &&
        (this.quest.doddsWaiting || this.quest.defeatedDodds)
      )
        continue;
      const character = new PixelCharacter(
        this,
        definition.x,
        definition.y,
        definition.shirt,
        definition.hair,
      );
      if (definition.id === 'brunner') {
        const chair = this.add.graphics();
        chair.fillStyle(0x343f43).fillRect(-12, -8, 5, 15).fillRect(7, -8, 5, 15);
        chair.fillStyle(0x9ba6a1).fillRect(-11, -6, 3, 10).fillRect(8, -6, 3, 10);
        character.view.add(chair);
      }
      const label = this.add
        .text(definition.x, definition.y + 12, definition.name, {
          fontFamily: 'monospace',
          fontSize: '8px',
          color: '#263f3e',
          backgroundColor: '#e3d6ac',
          padding: { x: 3, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(3);
      this.npcs.set(definition.id, { character, label });
    }
  }

  private fitCamera(): void {
    const zoom = Math.max(this.scale.width / 640, this.scale.height / 400);
    this.cameras.main.setZoom(zoom).setBounds(48, 112, 704, 440);
  }

  private canMove(x: number, y: number): boolean {
    if (x < 57 || x > 743 || y < 150 || y > 539) return false;
    const feet = new Phaser.Geom.Rectangle(x - 7, y - 3, 14, 9);
    const npcFeet = [...this.npcs.values()].map(
      ({ character }) =>
        new Phaser.Geom.Rectangle(character.view.x - 10, character.view.y - 6, 20, 14),
    );
    return ![...this.map.solids, ...npcFeet].some((rect) =>
      Phaser.Geom.Intersects.RectangleToRectangle(feet, rect),
    );
  }

  private movePlayer(time: number, delta: number): void {
    const direction = this.controls!.movement();
    const speed = (90 * Math.min(delta, 40)) / 1000;
    const player = this.player.view;
    const x = player.x + direction.x * speed;
    const y = player.y + direction.y * speed;
    if (this.canMove(x, player.y)) player.x = x;
    if (this.canMove(player.x, y)) player.y = y;
    this.player.animate(direction.lengthSq() > 0, time);
  }

  private interactions(): Interaction[] {
    const options: Interaction[] = [];
    for (const [id, npc] of this.npcs) {
      options.push({
        x: npc.character.view.x,
        y: npc.character.view.y,
        label: 'CONVERSAR',
        action: () => this.talkTo(id),
      });
    }
    if (!this.inSideRoom) {
      options.push({
        x: 400,
        y: 532,
        label: 'SAIR DO MUSEU',
        action: () => this.tryFinishPhase(),
      });
      for (const exhibit of exhibits) {
        options.push({
          x: exhibit.x,
          y: exhibit.y + 36,
          label: 'EXAMINAR',
          action: () => {
            this.dialogue.open([{ speaker: exhibit.title, text: exhibit.text }], () => {
              this.quest.examine(exhibit.title);
            });
          },
        });
      }
      options.push({
        ...sideRoomDoor,
        label: 'ENTRAR',
        action: () => {
          if (this.quest.canEnterSideRoom) this.changeRoom(true);
          else
            this.dialogue.open([
              {
                speaker: 'Percy',
                text: 'A visita ainda está acontecendo na galeria. Melhor ficar com o grupo.',
              },
            ]);
        },
      });
    }
    if (this.inSideRoom) {
      options.push({
        ...sideRoomExit,
        label: 'VOLTAR AO MUSEU',
        action: () => this.changeRoom(false),
      });
    }
    return options;
  }

  private nearestInteraction(): Interaction | undefined {
    const distance = (item: Interaction) =>
      Phaser.Math.Distance.Between(
        this.player.view.x,
        this.player.view.y,
        item.x,
        item.y,
      );
    return this.interactions()
      .filter((item) => distance(item) < 48)
      .sort((a, b) => distance(a) - distance(b))[0];
  }

  private talkTo(id: NpcId): void {
    if (this.inSideRoom && id === 'dodds' && this.quest.stage === 'combat-ready') {
      this.startCombat();
      return;
    }
    let action: QuestAction = this.inSideRoom && id === 'dodds' ? 'room' : id;
    if (id === 'grover' && this.quest.stage === 'return-grover') action = 'grover-final';
    if (this.quest.target !== action) {
      const name = museumNpcs.find((npc) => npc.id === id)!.name;
      const text =
        this.quest.stage === 'combat-ready'
          ? 'Dodds está esperando na sala reservada. Ainda preciso resolver isso.'
          : `Ainda tenho algo para fazer: ${this.quest.objective.toLowerCase()}.`;
      this.dialogue.open([{ speaker: name, text }]);
      return;
    }
    this.dialogue.open(museumDialogues[action], () => {
      this.quest.complete(action);
      if (action === 'dodds') this.moveDoddsToDoor();
      if (action === 'room') {
        this.startCombat();
      }
      this.refreshObjective();
    });
  }

  private startCombat(): void {
    if (this.quest.stage !== 'combat-ready' || !this.inSideRoom) return;
    this.controls?.clear();
    this.prompt.setVisible(false);
    this.input.keyboard!.enabled = false;
    this.scene.launch(combatHandoff.scene, {
      onReturn: (victory: boolean) => this.returnFromCombat(victory),
    });
    this.scene.sleep();
  }

  private returnFromCombat(victory: boolean): void {
    this.input.keyboard!.enabled = true;
    this.controls?.clear();
    if (victory && this.quest.winCombat()) {
      this.clearRoom();
      this.map = drawMuseum(this);
      this.createNpcs();
      this.player.view.setPosition(sideRoomDoor.x - 28, sideRoomDoor.y);
    }
    this.fitCamera();
    this.refreshObjective();
    this.game.canvas.focus();
  }

  private tryFinishPhase(): void {
    if (!this.quest.complete('exit')) {
      this.dialogue.open([
        {
          speaker: 'Percy',
          text: 'Ainda não posso ir embora. ' + this.quest.objective + '.',
        },
      ]);
      return;
    }
    this.controls?.clear();
    this.refreshObjective();
    const panel = document.querySelector<HTMLElement>('.phase-complete')!;
    panel.querySelector('[data-exhibit-count]')!.textContent =
      `${this.quest.examinedCount} de 3 exposições examinadas`;
    panel.hidden = false;
    panel.querySelector<HTMLButtonElement>('button')!.focus();
  }

  private moveDoddsToDoor(): void {
    const npc = this.npcs.get('dodds')!;
    this.tweens.add({
      targets: npc.character.view,
      x: 702,
      y: 294,
      duration: 1300,
      onUpdate: () =>
        npc.label.setPosition(npc.character.view.x, npc.character.view.y + 12),
    });
  }

  private changeRoom(entering: boolean): void {
    if (this.transitioning) return;
    this.transitioning = true;
    this.controls?.clear();
    this.prompt.setVisible(false);
    this.cameras.main.fadeOut(250, 18, 27, 31);

    this.time.delayedCall(250, () => {
      const changed = entering ? this.quest.enterSideRoom() : this.quest.leaveSideRoom();

      if (changed) {
        this.clearRoom();
        if (entering) {
          this.map = drawSideRoom(this);
          this.createDoddsInSideRoom();
          this.player.view.setPosition(400, 480);
        } else {
          this.map = drawMuseum(this);
          this.createNpcs();
          this.player.view.setPosition(sideRoomDoor.x - 28, sideRoomDoor.y);
        }
        this.refreshObjective();
      }
      this.cameras.main.fadeIn(350, 18, 27, 31);
      this.transitioning = false;
    });
  }

  private clearRoom(): void {
    this.tweens.killAll();
    this.map.graphics.destroy();
    for (const npc of this.npcs.values()) {
      npc.character.view.destroy();
      npc.label.destroy();
    }
    this.npcs.clear();
  }

  private createDoddsInSideRoom(): void {
    const character = new PixelCharacter(this, 400, 220, 0x50445e, 0x414048);
    const label = this.add
      .text(400, 235, 'Sra. Dodds', {
        fontFamily: 'monospace',
        fontSize: '8px',
        color: '#fff0c4',
      })
      .setOrigin(0.5)
      .setDepth(3);
    this.npcs.set('dodds', { character, label });
  }

  private refreshObjective(): void {
    this.objective.textContent = this.quest.objective;
  }

  private updateMarker(): void {
    const target = this.quest.navigationTarget;
    const npcId =
      target === 'room' ? 'dodds' : target === 'grover-final' ? 'grover' : target;
    const npc = this.npcs.get(npcId as NpcId);
    if (target === 'exit') {
      this.marker.setPosition(400, 498).setVisible(true);
    } else if (target === 'door')
      this.marker.setPosition(sideRoomDoor.x, sideRoomDoor.y - 38).setVisible(true);
    else if (npc)
      this.marker
        .setPosition(npc.character.view.x, npc.character.view.y - 42)
        .setVisible(true);
    else this.marker.setVisible(false);
  }

  update(time: number, delta: number): void {
    if (!this.controls || !this.player || this.quest.stage === 'completed') return;
    const interact = this.controls.consumeInteraction();
    this.updateMarker();
    if (this.transitioning) return;
    if (this.dialogue.isOpen) {
      this.prompt.setVisible(false);
      this.player.animate(false, time);
      if (interact) this.dialogue.advance();
      return;
    }
    this.movePlayer(time, delta);
    const nearby = this.nearestInteraction();
    this.prompt.setVisible(Boolean(nearby));
    if (nearby) {
      this.prompt.setPosition(nearby.x, nearby.y - 58).setText(`E · ${nearby.label}`);
      if (interact) nearby.action();
    }
  }
}
