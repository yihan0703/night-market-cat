import Phaser from "phaser";
import { SNACKS, STALLS, VEHICLES, WARES, type ItemDef } from "../data/catalog";
import { Edible } from "../entities/Edible";
import { CHUNK_GAP, LANES } from "../constants";

function pick<T>(rng: Phaser.Math.RandomDataGenerator, list: T[]): T {
  return list[rng.integerInRange(0, list.length - 1)];
}

export function makeOnLane(
  scene: Phaser.Scene,
  y: number,
  lane: number,
  def: ItemDef,
  rng: Phaser.Math.RandomDataGenerator,
  vy = 0,
): Edible {
  const item = new Edible(scene, LANES[lane], y, def, def.radius * rng.realInRange(0.94, 1.04));
  item.lane = lane;
  item.vy = vy;
  return item;
}

export function spawnRunChunk(scene: Phaser.Scene, y: number, rng: Phaser.Math.RandomDataGenerator, danger: number): Edible[] {
  const items: Edible[] = [];
  const open = rng.integerInRange(0, 2);
  const others = [0, 1, 2].filter((lane) => lane !== open);
  const blockCount = rng.frac() < 0.5 + danger * 0.2 ? 2 : 1;
  const blocked = new Set(others.slice(0, blockCount));

  for (let lane = 0; lane < 3; lane++) {
    if (blocked.has(lane)) {
      const roll = rng.frac();
      if (roll < 0.62) {
        items.push(makeOnLane(scene, y, lane, VEHICLES[0], rng, 0));
      } else if (roll < 0.88) {
        items.push(makeOnLane(scene, y, lane, pick(rng, WARES), rng));
      } else {
        items.push(makeOnLane(scene, y, lane, pick(rng, STALLS), rng));
      }
    } else {
      const count = 2 + (rng.frac() < 0.55 ? 2 : 0);
      for (let i = 0; i < count; i++) {
        items.push(makeOnLane(scene, y - i * 32, lane, pick(rng, SNACKS), rng));
      }
    }
  }

  return items;
}

export function nextChunkY(y: number, rng: Phaser.Math.RandomDataGenerator, danger: number): number {
  return y - (CHUNK_GAP - Math.floor(danger * 36) + rng.between(-16, 24));
}
