import Phaser from "phaser";
import { CAT_MAX_HP, CAT_START_RADIUS, DODGE_IFRAME, HURT_COOLDOWN, JUMP_TIME, LANES } from "../constants";

export class Cat extends Phaser.GameObjects.Sprite {
  radius = CAT_START_RADIUS;
  hp = CAT_MAX_HP;
  readonly maxHp = CAT_MAX_HP;
  eaten = 0;
  biggestName = "还没开口";
  biggestRadius = 0;
  ateArch = false;
  lane = 1;
  invuln = 0.4;
  private jumpT = 0;
  private readonly startY: number;
  private readonly baseScale = (CAT_START_RADIUS * 2) / 16;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, "cat-mascot-0");
    scene.add.existing(this);
    this.setDepth(2000);
    this.setOrigin(0.5, 0.85);
    this.setScale(this.baseScale);
    this.play("cat-walk");
    this.startY = y;
    this.x = LANES[this.lane];
  }

  get airborne(): boolean {
    return this.jumpT > 0;
  }

  get meters(): number {
    return Math.max(0, Math.floor((this.startY - this.y) / 10));
  }

  shiftLane(dir: number): boolean {
    if (this.hp <= 0) return false;
    const next = Phaser.Math.Clamp(this.lane + dir, 0, LANES.length - 1);
    if (next === this.lane) return false;
    this.lane = next;
    this.invuln = Math.max(this.invuln, DODGE_IFRAME);
    return true;
  }

  jump(): boolean {
    if (this.hp <= 0 || this.jumpT > 0) return false;
    this.jumpT = JUMP_TIME;
    return true;
  }

  run(dt: number, speed: number): void {
    if (this.hp <= 0) {
      this.setAlpha(1);
      this.setScale(this.baseScale);
      if (this.anims.currentAnim?.key !== "cat-idle") this.play("cat-idle", true);
      return;
    }
    this.y -= speed * dt;
    this.invuln = Math.max(0, this.invuln - dt);
    if (this.invuln <= 0) this.clearTint();
    this.setAlpha(this.invuln > 0 ? 0.75 : 1);

    if (this.jumpT > 0) {
      this.jumpT = Math.max(0, this.jumpT - dt);
      const t = 1 - this.jumpT / JUMP_TIME;
      const lift = Math.sin(t * Math.PI);
      this.setScale(this.baseScale * (1 + lift * 0.22));
    } else {
      this.setScale(this.baseScale);
    }

    this.x += (LANES[this.lane] - this.x) * Math.min(1, 22 * dt);
    this.setFlipX(false);
    if (this.anims.currentAnim?.key !== "cat-walk") this.play("cat-walk", true);
  }

  takeHit(amount: number): boolean {
    if (this.invuln > 0 || this.hp <= 0) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.invuln = HURT_COOLDOWN;
    this.setTint(0xff5a4a);
    return true;
  }

  get dead(): boolean {
    return this.hp <= 0;
  }

  heal(amount: number): void {
    if (this.hp <= 0) return;
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  bite(name: string, eatenRadius: number): void {
    this.eaten += 1;
    if (eatenRadius >= this.biggestRadius) {
      this.biggestRadius = eatenRadius;
      this.biggestName = name;
    }
  }
}
