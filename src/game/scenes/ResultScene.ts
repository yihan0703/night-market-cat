import Phaser from "phaser";
import { ensureArt } from "../art/createSprites";
import { startSound, unlockAudio } from "../audio/sfx";
import type { RoundResult } from "../types";
import { paintStreet } from "../world/street";
import { showResult } from "../../ui/shell";

export class ResultScene extends Phaser.Scene {
  private result!: RoundResult;

  constructor() {
    super("result");
  }

  init(data: RoundResult): void {
    this.result = data;
  }

  create(): void {
    ensureArt(this);
    paintStreet(this);
    this.cameras.main.centerOn(180, 420);
    const cat = this.add.sprite(180, 500, "cat-mascot-0").setScale(3.2).setOrigin(0.5, 1);
    cat.play("cat-idle");
    showResult(this.result);

    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      unlockAudio();
      startSound();
      this.scene.start("play");
    };
    this.time.delayedCall(560, () => {
      const stage = document.getElementById("stage");
      stage?.addEventListener("pointerdown", go, { once: true });
      this.input.once("pointerdown", go);
    });
  }
}
