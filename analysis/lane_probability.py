"""复核夜市猫 v0.9.2 的车道安全概率。仅使用 Python 标准库。"""
from random import Random


def simulate(double_probability: float, samples: int = 100_000, seed: int = 861):
    rng = Random(seed)
    safe_counts = [0, 0, 0]
    for _ in range(samples):
        open_lane = rng.randrange(3)
        candidates = [lane for lane in range(3) if lane != open_lane]
        block_count = 2 if rng.random() < double_probability else 1
        blocked = set(candidates[:block_count])
        for lane in range(3):
            if lane not in blocked:
                safe_counts[lane] += 1
    return [count / samples for count in safe_counts]


def theoretical(double_probability: float):
    p = double_probability
    return [1 / 3, (2 - p) / 3, 1 - 2 * p / 3]


if __name__ == "__main__":
    for p in (0.5, 0.7):
        observed = simulate(p)
        expected = theoretical(p)
        print(f"双障碍概率 p={p:.0%}，每组 100,000 排")
        print("车道       左道       中道       右道")
        print("模拟    " + "  ".join(f"{x:.2%}" for x in observed))
        print("理论    " + "  ".join(f"{x:.2%}" for x in expected))
        print()
