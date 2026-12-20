import Phaser from "phaser";
import { ensureArt } from "../art/createSprites";
import { startSound, unlockAudio } from "../audio/sfx";
import { paintStreet } from "../world/street";
import { showMenu } from "../../ui/shell";

export class MenuScene extends Phaser.Scene {
  constructor() {
    super("menu");
  }

  create(): void {
    ensureArt(this);
    paintStreet(this);
    showMenu();
    this.cameras.main.centerOn(180, 420);
    const cat = this.add.sprite(180, 500, "cat-mascot-0").setScale(3.2).setOrigin(0.5, 1).setDepth(3000);
    cat.play("cat-idle");

    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      unlockAudio();
      startSound();
      this.cameras.main.fadeOut(180, 12, 8, 18);
      this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start("play"));
    };
    const stage = document.getElementById("stage");
    stage?.addEventListener("pointerdown", go, { once: true });
    this.input.once("pointerdown", go);
  }
}
