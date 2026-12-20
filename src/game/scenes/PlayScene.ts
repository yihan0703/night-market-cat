import Phaser from "phaser";
import { ensureArt } from "../art/createSprites";
import { closingSound, eatSound, hurtSound } from "../audio/sfx";
import { HEAL_SNACK, HIT_SCOOTER, HIT_STALL, HIT_WARE, LANES, RUN_SPEED, RUN_SPEED_MAX, VIEW_W } from "../constants";
import { Cat } from "../entities/Cat";
import { Edible } from "../entities/Edible";
import type { EndReason, RoundResult } from "../types";
import { nextChunkY, spawnRunChunk } from "../world/spawnMarket";
import { NightStreet } from "../world/street";
import { setCoach, setHp, setRunStats, showPlay } from "../../ui/shell";

export class PlayScene extends Phaser.Scene {
  private cat!: Cat;
  private items: Edible[] = [];
  private street!: NightStreet;
  private crumbs!: Phaser.GameObjects.Particles.ParticleEmitter;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private rng!: Phaser.Math.RandomDataGenerator;
  private swipeFrom?: Phaser.Math.Vector2;
  private ended = false;
  private holdCoachUntil = 0;
  private hpFlash = false;
  private laneCool = 0;
  private nextY = 380;
  private readonly startY = 520;

  constructor() {
    super("play");
  }

  create(): void {
    ensureArt(this);
    this.street = new NightStreet(this);
    this.cameras.main.setBounds(0, -400000, VIEW_W, 401200);
    this.cameras.main.setZoom(1);
    this.cameras.main.fadeIn(220, 12, 8, 18);
    this.cameras.main.setFollowOffset(0, 170);

    this.rng = new Phaser.Math.RandomDataGenerator();
    this.cat = new Cat(this, LANES[1], this.startY);
    showPlay();

    this.crumbs = this.add.particles(0, 0, "px-crumb", {
      lifespan: 420,
      speed: { min: 30, max: 90 },
      scale: { start: 1.2, end: 0 },
      alpha: { start: 1, end: 0 },
      emitting: false,
      quantity: 8,
    });
    this.crumbs.setDepth(3000);

    const kb = this.input.keyboard;
    this.keys = {};
    if (kb) {
      this.keys.A = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keys.D = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keys.LEFT = kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
      this.keys.RIGHT = kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);
      this.keys.SPACE = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keys.W = kb.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keys.UP = kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    }
    this.cameras.main.startFollow(this.cat, true, 0.14, 0.2);
    this.bindSwipe();
    this.updateHud();
  }

  update(_time: number, delta: number): void {
    if (this.ended) return;
    const dt = Math.min(delta, 40) / 1000;
    this.holdCoachUntil = Math.max(0, this.holdCoachUntil - dt);
    this.laneCool = Math.max(0, this.laneCool - dt);
    this.readMove();
    const speed = Math.min(RUN_SPEED_MAX, RUN_SPEED + this.cat.meters * 0.55);
    this.cat.run(dt, speed);
    this.street.update(this.cameras.main.scrollY);
    this.fillAhead();
    this.resolveHits(dt);
    this.sweepBehind();
    this.updateHud();
    if (!this.ended && this.cat.dead) this.finish("faint");
  }

  private bindSwipe(): void {
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      this.swipeFrom = new Phaser.Math.Vector2(pointer.x, pointer.y);
    });
    this.input.on("pointerup", (pointer: Phaser.Input.Pointer) => {
      if (this.ended || this.cat.dead) return;
      if (!this.swipeFrom) return;
      const dx = pointer.x - this.swipeFrom.x;
      const dy = pointer.y - this.swipeFrom.y;
      this.swipeFrom = undefined;
      if (Math.abs(dx) > 24 && Math.abs(dx) >= Math.abs(dy)) {
        this.tryLane(dx > 0 ? 1 : -1);
        return;
      }
      if (dy < -28) {
        this.cat.jump();
        return;
      }
      if (pointer.getDuration() > 200) return;
      if (pointer.x < VIEW_W * 0.34) this.tryLane(-1);
      else if (pointer.x > VIEW_W * 0.66) this.tryLane(1);
      else this.cat.jump();
    });
  }

  private tryLane(dir: number): void {
    if (this.ended || this.cat.dead || this.laneCool > 0) return;
    if (!this.cat.shiftLane(dir)) return;
    this.laneCool = 0.12;
  }

  private readMove(): void {
    if (this.ended || this.cat.dead) return;
    const left = (this.keys.A?.isDown || this.keys.LEFT?.isDown) ?? false;
    const right = (this.keys.D?.isDown || this.keys.RIGHT?.isDown) ?? false;
    if (left) this.tryLane(-1);
    if (right) this.tryLane(1);
    if (this.keys.SPACE && Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) this.cat.jump();
    if (this.keys.W && Phaser.Input.Keyboard.JustDown(this.keys.W)) this.cat.jump();
    if (this.keys.UP && Phaser.Input.Keyboard.JustDown(this.keys.UP)) this.cat.jump();
  }

  private fillAhead(): void {
    const danger = Math.min(1, this.cat.meters / 220);
    while (this.nextY > this.cat.y - 860) {
      this.items.push(...spawnRunChunk(this, this.nextY, this.rng, danger));
      this.nextY = nextChunkY(this.nextY, this.rng, danger);
    }
  }

  private sweepBehind(): void {
    const cut = this.cat.y + 280;
    this.items = this.items.filter((item) => {
      if (item.eaten) return false;
      if (item.y < cut) return true;
      item.destroy();
      return false;
    });
  }

  private resolveHits(dt: number): void {
    if (this.ended) return;
    for (const item of this.items) {
      if (this.ended || this.cat.dead) return;
      if (item.eaten) continue;
      item.wander(dt);
      if (!this.overlaps(item)) continue;
      if (item.def.tier === "snack") {
        this.eatSnack(item);
        continue;
      }
      if (this.cat.airborne && item.jumpable) continue;
      this.bang(item);
    }
  }

  private overlaps(item: Edible): boolean {
    if (item.lane !== this.cat.lane) return false;
    const dy = Math.abs(item.y - this.cat.y);
    const tall = this.cat.radius + item.radius * (item.def.tier === "snack" ? 0.75 : 0.95);
    return dy < tall;
  }

  private eatSnack(item: Edible): void {
    if (this.cat.dead) return;
    item.eaten = true;
    this.cat.bite(item.def.name, item.radius);
    this.cat.heal(HEAL_SNACK);
    this.crumbs.emitParticleAt(item.x, item.y, 8);
    eatSound(item.radius);
    this.tweens.add({ targets: item, scale: 0, alpha: 0, duration: 120, onComplete: () => item.destroy() });
  }

  private bang(item: Edible): void {
    const dmg = item.def.tier === "vehicle" ? HIT_SCOOTER : item.def.tier === "stall" ? HIT_STALL : HIT_WARE;
    const label = item.def.tier === "vehicle" ? "被车撞了" : `撞上${item.def.name}`;
    if (!this.cat.takeHit(dmg)) return;
    this.hpFlash = true;
    this.cameras.main.shake(150, 0.012);
    this.cameras.main.flash(70, 170, 28, 28);
    hurtSound();
    setHp(this.cat.hp, this.cat.maxHp, true);
    if (this.cat.dead) {
      this.note("血条清零，游戏结束", "wait");
      this.finish("faint");
      return;
    }
    this.note(label, "wait");
  }

  private note(text: string, tone: "go" | "wait"): void {
    setCoach(text, tone);
    this.holdCoachUntil = 1;
  }

  private updateHud(): void {
    setHp(this.cat.hp, this.cat.maxHp, this.hpFlash);
    this.hpFlash = false;
    setRunStats(this.cat.meters, this.cat.eaten);
    if (this.holdCoachUntil > 0) return;
    if (this.cat.hp <= 28) setCoach("血少了，空了就结束", "wait");
    else if (this.cat.meters < 16) setCoach("点左边/右边换道，点中间跳");
    else setCoach("空格跳过车，左右躲开");
  }

  private finish(reason: EndReason): void {
    if (this.ended) return;
    this.ended = true;
    this.cat.hp = 0;
    setHp(0, this.cat.maxHp, true);
    setCoach("血条清零，游戏结束", "wait");
    closingSound();
    const result: RoundResult = {
      eaten: this.cat.eaten,
      radius: this.cat.radius,
      biggestName: this.cat.biggestName,
      remaining: this.items.filter((item) => !item.eaten).length,
      ateArch: this.cat.ateArch,
      reason,
      completed: this.cat.eaten,
      alert: 0,
      courses: [],
      meters: this.cat.meters,
    };
    this.time.delayedCall(520, () => this.scene.start("result", result));
  }
}
