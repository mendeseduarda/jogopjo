/** Regras do duelo, independentes do Phaser: tempo em ms e posições em pixels lógicos. */
export interface CombatInput {
  move: number;
  attack: boolean;
  dodge: boolean;
}

export type EnemyPhase = 'approach' | 'windup' | 'strike' | 'recovery';
export type CombatResult = 'playing' | 'won' | 'lost';

export const combatRules = {
  arenaLeft: 40,
  arenaRight: 600,
  playerHealth: 100,
  enemyHealth: 126,
  playerSpeed: 155,
  attackDamage: 18,
  attackRange: 104,
  attackCooldown: 440,
  dodgeDuration: 300,
  dodgeCooldown: 1000,
  enemyDamage: 20,
} as const;

const idleInput: CombatInput = { move: 0, attack: false, dodge: false };
const clampPosition = (x: number) =>
  Math.max(combatRules.arenaLeft, Math.min(combatRules.arenaRight, x));

export class CombatModel {
  playerX = 170;
  enemyX = 490;
  playerHealth: number = combatRules.playerHealth;
  enemyHealth: number = combatRules.enemyHealth;
  playerFacing = 1;
  enemyFacing = -1;
  enemyPhase: EnemyPhase = 'approach';
  enemyAttack: 'claw' | 'dash' = 'claw';
  result: CombatResult = 'playing';
  time = 0;
  private phaseUntil = 0;
  private attackStarted = -Infinity;
  private attackLanded = false;
  private nextAttackAt = 0;
  private dodgeUntil = 0;
  private nextDodgeAt = 0;
  private dodgeDirection = 1;
  private hurtUntil = 0;
  private enemyHurtUntil = 0;
  private enemyHitLanded = false;
  private attackCount = 0;

  get attacking(): boolean {
    return this.time - this.attackStarted < 260;
  }
  get dodging(): boolean {
    return this.time < this.dodgeUntil;
  }
  get hurt(): boolean {
    return this.time < this.hurtUntil;
  }
  get enemyHurt(): boolean {
    return this.time < this.enemyHurtUntil;
  }
  get dodgeReady(): boolean {
    return this.time >= this.nextDodgeAt;
  }
  get dodgeRecharge(): number {
    return Math.min(
      1,
      Math.max(0, 1 - (this.nextDodgeAt - this.time) / combatRules.dodgeCooldown),
    );
  }

  step(delta: number, input: CombatInput = idleInput): void {
    if (this.result !== 'playing') return;
    // Subpassos evitam que uma investida atravesse um alvo entre dois frames.
    const duration = Math.max(0, Math.min(delta, 100));
    let remaining = duration;
    let first = true;
    while (remaining > 0 && this.result === 'playing') {
      const dt = Math.min(remaining, 16);
      this.time += dt;
      this.movePlayer(dt, input, first);
      this.resolveSword();
      if (this.result === 'playing') this.updateEnemy(dt);
      first = false;
      remaining -= dt;
    }
  }

  private movePlayer(delta: number, input: CombatInput, acceptAction: boolean): void {
    const movement = Math.sign(input.move);
    if (!this.dodging && !this.attacking) {
      this.playerFacing = this.enemyX >= this.playerX ? 1 : -1;
    }
    if (acceptAction && input.dodge && this.dodgeReady && !this.dodging) {
      this.dodgeDirection = movement || this.playerFacing;
      this.dodgeUntil = this.time + combatRules.dodgeDuration;
      this.nextDodgeAt = this.time + combatRules.dodgeCooldown;
      this.attackStarted = -Infinity;
    }
    if (acceptAction && input.attack && !this.dodging && this.time >= this.nextAttackAt) {
      this.attackStarted = this.time;
      this.nextAttackAt = this.time + combatRules.attackCooldown;
      this.attackLanded = false;
      this.playerFacing = this.enemyX >= this.playerX ? 1 : -1;
    }
    const velocity = this.dodging
      ? this.dodgeDirection * 380
      : movement * combatRules.playerSpeed;
    const next = clampPosition(this.playerX + (velocity * delta) / 1000);
    if (this.dodging || Math.abs(next - this.enemyX) >= 35) this.playerX = next;
  }

  private resolveSword(): void {
    const age = this.time - this.attackStarted;
    const distance = (this.enemyX - this.playerX) * this.playerFacing;
    if (age < 55 || age > 190 || this.attackLanded) return;
    if (distance < 0 || distance > combatRules.attackRange) return;
    this.attackLanded = true;
    this.enemyHealth = Math.max(0, this.enemyHealth - combatRules.attackDamage);
    this.enemyHurtUntil = this.time + 140;
    if (this.enemyHealth === 0) this.result = 'won';
  }

  private updateEnemy(delta: number): void {
    if (this.enemyPhase === 'approach') {
      this.enemyFacing = this.playerX >= this.enemyX ? 1 : -1;
      const distance = Math.abs(this.playerX - this.enemyX);
      if (distance > 105) {
        this.enemyX = clampPosition(this.enemyX + (this.enemyFacing * 90 * delta) / 1000);
      } else {
        this.enemyAttack = this.attackCount % 2 === 0 ? 'claw' : 'dash';
        this.enemyPhase = 'windup';
        this.phaseUntil = this.time + (this.enemyAttack === 'claw' ? 750 : 950);
        this.enemyHitLanded = false;
      }
      return;
    }
    if (this.enemyPhase === 'windup' && this.time >= this.phaseUntil) {
      this.enemyPhase = 'strike';
      this.phaseUntil = this.time + (this.enemyAttack === 'claw' ? 200 : 380);
    }
    if (this.enemyPhase === 'strike') {
      if (this.enemyAttack === 'dash') {
        this.enemyX = clampPosition(
          this.enemyX + (this.enemyFacing * 420 * delta) / 1000,
        );
      }
      this.resolveEnemyHit();
      if (this.time >= this.phaseUntil) {
        this.enemyPhase = 'recovery';
        this.phaseUntil = this.time + 1100;
        this.attackCount += 1;
      }
    } else if (this.enemyPhase === 'recovery' && this.time >= this.phaseUntil) {
      this.enemyPhase = 'approach';
    }
  }

  private resolveEnemyHit(): void {
    if (this.enemyHitLanded || this.dodging || this.hurt) return;
    const distance = (this.playerX - this.enemyX) * this.enemyFacing;
    const reach = this.enemyAttack === 'claw' ? 112 : 48;
    if (distance < -24 || distance > reach) return;
    this.enemyHitLanded = true;
    this.playerHealth = Math.max(0, this.playerHealth - combatRules.enemyDamage);
    this.hurtUntil = this.time + 700;
    if (this.playerHealth === 0) this.result = 'lost';
  }
}
