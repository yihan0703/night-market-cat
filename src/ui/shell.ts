import type { RoundResult } from "../game/types";

type CoachTone = "plain" | "go" | "wait";

function el<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

export function showMenu(): void {
  el("hud")?.classList.add("is-hidden");
  const overlay = el("overlay");
  overlay?.classList.remove("is-hidden");
  overlay?.classList.add("is-menu");
  setOverlay("夜市猫", "撞障碍掉血，血条清零就结束", "点一下开始");
}

export function showPlay(): void {
  el("overlay")?.classList.add("is-hidden");
  el("hud")?.classList.remove("is-hidden");
  setHp(100, 100, false);
  setRunStats(0, 0);
  setCoach("点左右换道，点中间或空格跳");
}

export function showResult(result: RoundResult): void {
  el("hud")?.classList.add("is-hidden");
  el("overlay")?.classList.remove("is-hidden");
  el("overlay")?.classList.remove("is-menu");
  const title = "游戏结束";
  const body = `血条清零 · 跑了 ${result.meters} 米 · 吃了 ${result.eaten} 口`;
  setOverlay(title, body, "点一下再来一局");
}

export function setRunStats(meters: number, eaten: number): void {
  const stats = el("run-stats");
  if (stats) stats.textContent = `${meters} 米 · ${eaten} 口`;
}

export function setHp(hp: number, max: number, hurt = false): void {
  const wrap = el("hp");
  const fill = el("hp-fill");
  if (!wrap || !fill) return;
  const ratio = Math.max(0, Math.min(1, hp / max));
  fill.style.width = `${ratio * 100}%`;
  wrap.classList.toggle("is-low", ratio <= 0.3);
  wrap.classList.toggle("is-empty", ratio <= 0);
  const num = el("hp-num");
  if (num) num.textContent = String(Math.max(0, Math.ceil(hp)));
  if (hurt) {
    wrap.classList.remove("is-hurt");
    void wrap.offsetWidth;
    wrap.classList.add("is-hurt");
  }
  el("hud")?.classList.toggle("is-critical", ratio <= 0.3);
}

export function setCoach(text: string, tone: CoachTone = "plain"): void {
  const coach = el("coach");
  if (!coach) return;
  coach.textContent = text;
  coach.classList.toggle("is-go", tone === "go");
  coach.classList.toggle("is-wait", tone === "wait");
}

function setOverlay(title: string, body: string, hint: string): void {
  const titleEl = el("overlay-title");
  const bodyEl = el("overlay-body");
  const hintEl = el("overlay-hint");
  if (titleEl) titleEl.textContent = title;
  if (bodyEl) bodyEl.textContent = body;
  if (hintEl) hintEl.textContent = hint;
}
