# 夜市猫 · Night Market Cat

**v0.9.2｜竖屏三车道跑酷｜Phaser 3 + TypeScript**

一款以夜市为主题的像素风竖屏跑酷小游戏。玩家操控橘猫在三条车道间移动，躲避电动车、货物和摊位，同时收集零食恢复生命值。随着前进距离增加，游戏速度与双障碍生成概率逐步提高。

## 在线试玩

部署完成后，将 GitHub Pages 地址放在这里。

## 操作方式

点击游戏画面开始。生命值归零后，点击画面重新开始。

| 动作 | 键盘 | 触屏 |
|---|---|---|
| 左右换道 | A / D 或方向键 | 左右滑动，或轻点画面左侧、右侧 |
| 跳跃 | 空格、W 或上方向键 | 上滑或轻点画面中间 |

## 核心机制

- 三条车道；每排生成 1 或 2 个障碍，并至少保留一条安全车道。
- 双障碍生成概率随危险度变化：`0.5 + danger × 0.2`，危险度最高按 1 计算。
- 初始生命值为 100；撞上电动车、货物、摊位分别损失 24、16、30 点生命值。
- 每份零食恢复 6 点生命值。
- 速度随进程提升，具体参数见 `src/game/constants.ts` 与场景逻辑。

## 技术栈

- Phaser 3：游戏场景、实体与碰撞逻辑
- TypeScript：玩法与系统逻辑
- Vite：开发服务器与静态构建
- GitHub Actions：类型检查、构建与 GitHub Pages 部署

## 本地运行

需要 Node.js 20 或更高版本。

```bash
npm ci
npm run dev
```

类型检查与生产构建：

```bash
npm run typecheck
npm run build
```

生产构建输出到 `dist/`。

## 项目结构

```text
src/
  game/
    art/         程序化像素美术绘制
    audio/       音效
    data/        游戏物品与数据
    entities/    游戏实体
    scenes/      菜单、游玩与结算场景
    systems/     游戏系统
    world/       夜市场景与障碍生成
  ui/            页面外壳
  styles.css     页面样式
docs/            设计、开发与路线说明
.github/
  workflows/     CI 与 Pages 部署工作流
```

## 数值与生成逻辑

障碍生成逻辑位于 `src/game/world/spawnMarket.ts`。该版本按车道索引顺序选取候选障碍车道，可能造成左右车道安全概率不对称。相关推导与独立复核脚本见 `docs/NUMERICAL_ANALYSIS.md` 和 `analysis/lane_probability.py`。分析脚本不修改游戏源码。

## 版本记录

参见 [CHANGELOG.md](CHANGELOG.md)。

## 许可

本项目采用 MIT License，详见 [LICENSE](LICENSE)。
