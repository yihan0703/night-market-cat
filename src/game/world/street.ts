import Phaser from "phaser";
import { VIEW_H, VIEW_W } from "../constants";

export function paintStreet(scene: Phaser.Scene): void {
  scene.add.tileSprite(VIEW_W / 2, VIEW_H / 2, VIEW_W, VIEW_H, "tile-sky").setDepth(0);
  scene.add.image(292, 56, "tile-moon").setScale(2).setDepth(1);
  scene.add.tileSprite(VIEW_W / 2, VIEW_H / 2, 220, VIEW_H, "tile-road").setDepth(2);
  for (let i = 0; i < 7; i++) {
    const y = 70 + i * 110;
    scene.add.image(40, y, "tile-shop").setScale(1.7).setDepth(3);
    scene.add.image(320, y, "tile-shop").setScale(1.7).setFlipX(true).setDepth(3);
  }
  for (let i = 0; i < 8; i++) {
    scene.add.image(68, 50 + i * 80, "tile-lantern").setScale(2).setDepth(4);
    scene.add.image(292, 70 + i * 80, "tile-lantern").setScale(2).setDepth(4);
  }
}

export class NightStreet {
  private readonly sky: Phaser.GameObjects.TileSprite;
  private readonly road: Phaser.GameObjects.TileSprite;
  private readonly shops: Phaser.GameObjects.Image[] = [];
  private readonly lanterns: Phaser.GameObjects.Image[] = [];
  private readonly shopGap = 110;
  private readonly lanternGap = 80;

  constructor(scene: Phaser.Scene) {
    this.sky = scene.add.tileSprite(VIEW_W / 2, VIEW_H / 2, VIEW_W, VIEW_H, "tile-sky").setScrollFactor(0).setDepth(0);
    scene.add.image(300, 52, "tile-moon").setScale(2).setScrollFactor(0.06).setDepth(1);
    this.road = scene.add.tileSprite(VIEW_W / 2, VIEW_H / 2, 228, VIEW_H, "tile-road").setScrollFactor(0).setDepth(2);
    const gutters = scene.add.graphics().setScrollFactor(0).setDepth(5);
    gutters.lineStyle(3, 0x5a3a28, 0.95);
    gutters.lineBetween(134, 8, 134, VIEW_H - 8);
    gutters.lineBetween(226, 8, 226, VIEW_H - 8);

    for (let i = 0; i < 10; i++) {
      this.shops.push(scene.add.image(22, i * this.shopGap, "tile-shop").setScale(1.45).setDepth(3));
      this.shops.push(scene.add.image(338, i * this.shopGap, "tile-shop").setScale(1.45).setFlipX(true).setDepth(3));
    }
    for (let i = 0; i < 12; i++) {
      this.lanterns.push(scene.add.image(54, i * this.lanternGap, "tile-lantern").setScale(2).setDepth(4));
      this.lanterns.push(scene.add.image(306, i * this.lanternGap + 16, "tile-lantern").setScale(2).setDepth(4));
    }
  }

  update(camY: number): void {
    this.sky.tilePositionY = camY * 0.28;
    this.road.tilePositionY = camY;
    wrapCol(this.shops, camY - 80, this.shopGap);
    wrapCol(this.lanterns, camY - 40, this.lanternGap);
  }
}

function wrapCol(nodes: Phaser.GameObjects.Image[], start: number, gap: number): void {
  const cols = 2;
  const rows = nodes.length / cols;
  const span = gap * rows;
  for (let i = 0; i < nodes.length; i++) {
    const row = Math.floor(i / cols);
    const local = ((row * gap - start) % span + span) % span;
    nodes[i].y = start + local;
  }
}
