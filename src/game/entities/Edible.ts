import Phaser from "phaser";
import { ensureItemTexture } from "../art/createSprites";
import type { ItemDef } from "../data/catalog";

export class Edible extends Phaser.GameObjects.Container {
  readonly def: ItemDef;
  readonly radius: number;
  eaten = false;
  vx = 0;
  vy = 0;
  watching = false;
  parentStall?: Edible;
  tension = 0;
  lane = 1;
  private lookT: number;
  private drift = 0;
  private readonly sprite: Phaser.GameObjects.Image;
  private readonly glow?: Phaser.GameObjects.Image;
  private readonly lamp?: Phaser.GameObjects.Image;
  private readonly bang?: Phaser.GameObjects.Image;
  private readonly mark: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, x: number, y: number, def: ItemDef, radius: number, _phase = 0, startWatching = false) {
    super(scene, x, y);
    this.def = def;
    this.radius = radius;
    this.lookT = 0;
    this.watching = startWatching;
    const key = ensureItemTexture(scene, def);
    if (def.tier === "snack" || def.tier === "stall" || def.tier === "vehicle") {
      this.glow = scene.add.image(0, 6, "px-glow");
      this.glow.setAlpha(def.tier === "snack" ? 0.55 : 0.18);
      this.glow.setScale((radius * 2) / (def.tier === "snack" ? 9 : 14));
      this.add(this.glow);
    }
    this.sprite = scene.add.image(0, 0, key);
    const fit = def.tier === "snack" ? 8 : def.tier === "vehicle" ? 11 : 14;
    this.sprite.setScale((radius * 2) / fit);
    this.add(this.sprite);
    if (def.tier === "stall") {
      this.lamp = scene.add.image(0, -radius - 6, "px-lamp");
      this.lamp.setScale(2);
      this.lamp.setVisible(false);
      this.add(this.lamp);
      this.bang = scene.add.image(12, -radius - 16, "px-bang");
      this.bang.setVisible(false);
      this.add(this.bang);
    }
    this.mark = scene.add.image(0, -radius - 8, "px-yes");
    this.mark.setVisible(false);
    this.mark.setScale(1.2);
    this.add(this.mark);
    scene.add.existing(this);
    this.setDepth(1800);
    this.refreshLamp();
  }

  get area(): number {
    return Math.PI * this.radius * this.radius;
  }

  markStarter(): void {
    this.glow?.setAlpha(0.7);
    this.glow?.setScale((this.radius * 2) / 10);
  }

  showMark(kind: "yes" | "no" | "none"): void {
    if (kind === "none") {
      this.mark.setVisible(false);
      return;
    }
    this.mark.setTexture(kind === "yes" ? "px-yes" : "px-no");
    this.mark.setVisible(true);
  }

  watch(dt: number): void {
    if (this.def.tier !== "stall" || this.eaten) return;
    this.lookT += dt;
    const green = Math.max(1.2, 2.6 - this.tension * 0.5);
    const red = 1.1 + this.tension * 0.35;
    const span = this.watching ? red : green;
    if (this.lookT >= span) {
      this.lookT = 0;
      this.watching = !this.watching;
    }
    this.refreshLamp();
  }

  private refreshLamp(): void {
    this.lamp?.setTint(this.watching ? 0xff5a5a : 0x63e38a);
    this.bang?.setVisible(this.watching);
  }

  get jumpable(): boolean {
    return this.def.tier === "ware" || this.def.tier === "vehicle";
  }

  wander(dt: number): void {
    if (this.vy !== 0) this.y += this.vy * dt;
    if (this.def.tier === "snack" && this.glow) {
      this.drift += dt;
      this.glow.setAlpha(0.28 + Math.sin(this.drift * 5) * 0.16);
    }
  }
}
