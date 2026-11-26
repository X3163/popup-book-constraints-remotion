export const FPS = 30;
export const TOTAL_FRAMES = 1146; // 38.20s @ 30fps

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const progress = (frame: number, start: number, end: number): number => {
  if (end <= start) return frame >= start ? 1 : 0;
  return clamp01((frame - start) / (end - start));
};

export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - clamp01(t), 3);

export const easeInCubic = (t: number): number => Math.pow(clamp01(t), 3);

export const easeInOutCubic = (t: number): number => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const easeOutBack = (t: number, overshoot = 1.70158): number => {
  const x = clamp01(t);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
};

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export interface SubtitleItem {
  start: number;
  end: number;
  text: string;
}

export const SUBTITLES: SubtitleItem[] = [
  { start: 0, end: 104, text: '我通常不会给Omni模型直接写提示词' },
  { start: 112, end: 192, text: '而是反复和 Gemini 对话' },
  { start: 194, end: 268, text: '产生一套视频生成提示词' },
  { start: 270, end: 344, text: '例如我会从不同的角度进行约束' },
  { start: 346, end: 418, text: '例如世界观和故事背景层面' },
  { start: 420, end: 478, text: '这条片子的时间跨度' },
  { start: 480, end: 568, text: '每个镜头都有哪些特殊的时代背景' },
  { start: 570, end: 622, text: '不同的镜头分别应用' },
  { start: 624, end: 674, text: '什么样的画面风格' },
  { start: 676, end: 720, text: '同时剪辑节奏和声音' },
  { start: 722, end: 778, text: '设计也会一同定义' },
  { start: 780, end: 848, text: '跨模态的约束往往能让AI' },
  { start: 850, end: 928, text: '产出不同于平均水平的内容' },
  { start: 930, end: 1002, text: '在内容不再稀缺的今天' },
  { start: 1004, end: 1064, text: '足够多的约束意味着独特性' },
  { start: 1066, end: 1146, text: '也能让一条视频脱颖而出' },
];

export interface ConstraintDimension {
  id: string;
  label: string;
  color: string;
  icon: 'globe' | 'hourglass' | 'calendar' | 'brush' | 'music';
}

export const DIMENSIONS: ConstraintDimension[] = [
  { id: 'world', label: '世界观·故事', color: '#1b7a68', icon: 'globe' },
  { id: 'time', label: '时间跨度', color: '#d89624', icon: 'hourglass' },
  { id: 'era', label: '时代背景', color: '#c8452c', icon: 'calendar' },
  { id: 'style', label: '画面风格', color: '#1e5b96', icon: 'brush' },
  { id: 'rhythm', label: '节奏·声音', color: '#782d6b', icon: 'music' },
];

export interface ShotInfo {
  shotLabel: string;
  year: string;
  styleTag: string;
  key: 'silhouette' | 'halftone' | 'pixel' | 'neon';
}

export const SHOTS: ShotInfo[] = [
  { shotLabel: '镜头 1', year: '1925', styleTag: '剪影', key: 'silhouette' },
  { shotLabel: '镜头 2', year: '1965', styleTag: '网点', key: 'halftone' },
  { shotLabel: '镜头 3', year: '1995', styleTag: '像素', key: 'pixel' },
  { shotLabel: '镜头 4', year: '2035', styleTag: '霓虹', key: 'neon' },
];
