# Popup Book Constraints — Remotion 3D 复刻

使用 **Remotion + Three.js (`@remotion/three` / `@react-three/fiber`)** 完整复刻的 3D 纸艺立体书动效视频：**《立体书：约束越多，作品越能脱颖而出》**（1920×1080，30fps，38.2 秒 / 1146 帧）。

## 视觉与动画特点

- **纯代码 3D 纸艺舞台**：程序化生成暖棕木纹桌面、柔和聚光灯投射阴影、手剪米白纸条字幕与舞台暗角。
- **11 个连贯分镜与电影运镜**：
  1. **OMNI 机器直出失败**：一句话提示词卡片（「海边，女孩，电影感」）飞入顶部进纸槽，摇柄转动后吐出平庸灰白卡片，木质印章盖下红叉 `⊗`。
  2. **与 Gemini 反复对话**：镜头右移至平摊书本，左右「我」与「✦Gemini」立牌弹出 5 个彩色对话气泡并抛物线飞入书缝，彩页滑入，深蓝烫金封面《视频生成提示词》合上。
  3. **开启多维约束**：书本翻开至 90° 竖立，前缘 5 个约束维度立牌（世界观·故事、时间跨度、时代背景、画面风格、节奏·声音）依次翻起。
  4. **世界观与故事背景**：海滨夜景立体背板展开（星空、立体圆月、山峦、亮灯海边小屋、红白灯塔与动态扫射探照光束、波浪与草地），黄雨衣小女孩剪纸人偶弹起。
  5. **时间跨度**：4 联手风琴胶片折页（镜头 1–4：1925 / 1965 / 1995 / 2035）Z 字展开。
  6. **时代背景**：四联线稿浮现，前方依次弹出蒸汽小火车、太空火箭、复古台式电脑、未来无人机剪纸立牌。
  7. **画面风格**：四联胶片分别着色为 `剪影`、`网点`、`像素`、`霓虹` 四种风格，并弹出顶部深蓝标牌。
  8. **节奏与声音**：左前方弹出紫色复古留声机与实时跳动紫白音频波形，5 个约束维度立牌右上角依次盖上红勾 `✓`。
  9. **对比**：镜头大幅拉远，左侧 OMNI 机器贴上 `• 平均水平` 标签，中间弹起朱红立体 `≠` 不等号。
  10. **内容泛滥**：立体书合上，OMNI 机器狂吐 48 张灰白平庸纸片铺满桌面与书封。
  11. **脱颖而出**：5 个带红勾的约束立牌顶开纸堆依次弹起，立体书猛然掀飞平庸纸片，绚丽全貌破纸而出。

## 目录结构

```text
src/
├── index.ts                      # Remotion 入口
├── Root.tsx                      # Composition 注册 (1920x1080 @ 30fps)
├── timeline.ts                   # 全局时间轴、缓动函数、字幕与维度元数据
├── textures.ts                   # 程序化高分辨率 CanvasTexture 纹理工厂
├── PopupBookComposition.tsx      # ThreeCanvas 与 2D 字幕层主合成
└── components/
    ├── DeskAndLights.tsx         # 木纹桌面与暖色阴影布光
    ├── CameraRig.tsx             # 关键帧平滑 3D 运镜系统
    ├── OmniMachine.tsx           # OMNI 机器、印章、不等号与漫天纸片系统
    ├── PopupBook.tsx             # 立体书开合、对话气泡、海滨背景、四联折页与留声机
    └── SubtitleOverlay.tsx       # 手剪米白纸条中文字幕与舞台暗角
```

## 快速开始

### 安装依赖

```bash
bun install
# 或 npm install
```

### 本地预览（Remotion Studio）

```bash
bun run dev
# 或 npm run dev
```

### 渲染完整 MP4 视频

```bash
bun run render
# 等价于:
# npx remotion render src/index.ts PopupBookConstraints out/popup-book-constraints.mp4 --gl=angle
```

### 渲染单帧静帧预览

```bash
bun run still -- --frame=660
```
