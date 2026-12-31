export type QuestStage =
  | 'meet-grover'
  | 'meet-brunner'
  | 'help-grover'
  | 'follow-dodds'
  | 'enter-room'
  | 'confront-dodds'
  | 'combat-ready';

export type QuestAction = 'grover' | 'brunner' | 'nancy' | 'dodds' | 'door' | 'room';

const steps: Record<
  QuestStage,
  { objective: string; action?: QuestAction; next?: QuestStage }
> = {
  'meet-grover': {
    objective: 'Encontre Grover na entrada',
    action: 'grover',
    next: 'meet-brunner',
  },
  'meet-brunner': {
    objective: 'Converse com o professor Brunner',
    action: 'brunner',
    next: 'help-grover',
  },
  'help-grover': {
    objective: 'Veja o que aconteceu com Nancy e Grover',
    action: 'nancy',
    next: 'follow-dodds',
  },
  'follow-dodds': {
    objective: 'Converse com a senhora Dodds',
    action: 'dodds',
    next: 'enter-room',
  },
  'enter-room': {
    objective: 'Siga Dodds pela porta à direita',
    action: 'door',
    next: 'confront-dodds',
  },
  'confront-dodds': {
    objective: 'Aproxime-se de Dodds na sala reservada',
    action: 'room',
    next: 'combat-ready',
  },
  'combat-ready': { objective: 'Primeiro confronto · próxima etapa' },
};

/** Estado da história separado da renderização. Só avança ao concluir uma interação. */
export class MuseumQuest {
  private current: QuestStage = 'meet-grover';
  private insideRoom = false;
  private examined = new Set<string>();

  get stage(): QuestStage {
    return this.current;
  }
  get objective(): string {
    if (this.doddsWaiting && !this.insideRoom) {
      return 'Volte à sala de Dodds pela porta marcada';
    }
    return steps[this.current].objective;
  }
  get target(): QuestAction | undefined {
    return steps[this.current].action;
  }
  get examinedCount(): number {
    return this.examined.size;
  }

  get isInSideRoom(): boolean {
    return this.insideRoom;
  }

  get doddsWaiting(): boolean {
    return this.current === 'confront-dodds' || this.current === 'combat-ready';
  }

  get canEnterSideRoom(): boolean {
    return this.current === 'enter-room' || this.doddsWaiting;
  }

  get navigationTarget(): QuestAction | undefined {
    if (this.doddsWaiting) {
      return this.insideRoom ? 'room' : 'door';
    }
    return this.target;
  }

  enterSideRoom(): boolean {
    if (!this.canEnterSideRoom || this.insideRoom) return false;
    if (this.current === 'enter-room') this.complete('door');
    this.insideRoom = true;
    return true;
  }

  leaveSideRoom(): boolean {
    if (!this.insideRoom) return false;
    this.insideRoom = false;
    // Sair preserva o objetivo pendente. Não equivale a vencer o encontro.
    return true;
  }

  complete(action: QuestAction): boolean {
    const step = steps[this.current];
    if (step.action !== action || !step.next) return false;
    this.current = step.next;
    return true;
  }

  examine(title: string): void {
    this.examined.add(title);
  }
}
