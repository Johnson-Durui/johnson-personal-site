import FLOW_MEDIA_INVENTORY_DEFAULT, {
  type FlowInventoryEntry,
  type FlowMediaInventoryMap,
} from 'virtual:flow-media-inventory';
import type { Locale, LocalizedText } from '../types/site';

export type FlowSlotId =
  | 'hero-quantum-core'
  | 'flagship-companion-space'
  | 'flagship-apex-cluster'
  | 'flagship-law-atlas'
  | 'quantum-vista-sim'
  | 'quantum-pqc-shield'
  | 'agent-lagrange-field'
  | 'method-studio-reel';

export type FlowPlaybackMode = 'ambient-loop' | 'viewport-auto' | 'hover-or-visible';

export type FlowAccentTone = 'cyan' | 'gold' | 'dual';

export type FlowMediaSourceKind =
  | 'audition-video'
  | 'audition-still'
  | 'live-flow-video'
  | 'live-flow-still'
  | 'default-still';

export interface FlowRuntimeOverride {
  kind: 'video' | 'image';
  objectUrl: string;
  fileName: string;
  mimeType: string;
  bytes: number;
  updatedAt: number;
}

export type FlowRuntimeOverrideMap = Partial<Record<FlowSlotId, FlowRuntimeOverride>>;

export interface FlowSlotMetadata {
  id: FlowSlotId;
  /** Plain drop-in basename without path prefix or extension. */
  expectedBasename: FlowSlotId;
  placement: LocalizedText;
  title: LocalizedText;
  caption: LocalizedText;
  aspectRatio: '16/9' | '16/10';
  recommendedDurationSec: string;
  objectPosition: string;
  defaultPoster: string;
  playbackMode: FlowPlaybackMode;
  accentTone: FlowAccentTone;
  safeZone: LocalizedText;
  flowPromptBrief: LocalizedText;
  flowPromptEn: string;
}

export interface ResolvedFlowMedia {
  slot: FlowSlotMetadata;
  sourceKind: FlowMediaSourceKind;
  posterUrl: string;
  videoMp4Url?: string;
  videoWebmUrl?: string;
  auditionVideoUrl?: string;
  auditionVideoMime?: string;
  hasVideo: boolean;
  hasFlowOverride: boolean;
  hasAuditionOverride: boolean;
  activeFileLabel: string;
  bytes?: number;
  updatedAt?: number;
  mediaKey: string;
}

export const FLOW_SLOT_IDS: readonly FlowSlotId[] = [
  'hero-quantum-core',
  'flagship-companion-space',
  'flagship-apex-cluster',
  'flagship-law-atlas',
  'quantum-vista-sim',
  'quantum-pqc-shield',
  'agent-lagrange-field',
  'method-studio-reel',
] as const;

export const FLOW_MEDIA_SLOTS: Readonly<Record<FlowSlotId, FlowSlotMetadata>> = {
  'hero-quantum-core': {
    id: 'hero-quantum-core',
    expectedBasename: 'hero-quantum-core',
    placement: {
      zh: '首屏主舞台 · #quantum-stage',
      en: 'Hero Stage · #quantum-stage',
    },
    title: {
      zh: '极低温相干谐振场',
      en: 'Cryo-Optical Coherent Resonator',
    },
    caption: {
      zh: '左侧保留真空黑曜负空间承托标题与星标带，右侧呈现层叠金青相干波纹与微距冷雾。',
      en: 'Vacuum obsidian left clearing frames hero typography while tiered gold-cyan interferometry ripples breathe on the right.',
    },
    aspectRatio: '16/9',
    recommendedDurationSec: '8s',
    objectPosition: '72% 50%',
    defaultPoster: './media/quantum-cryo-core.jpg',
    playbackMode: 'ambient-loop',
    accentTone: 'dual',
    safeZone: {
      zh: '左侧 0-48% 暗场静区',
      en: 'Left 0-48% obsidian clearing',
    },
    flowPromptBrief: {
      zh: '固定机位微推进（<=2%），深黑曜石镜面之上悬浮层叠拉丝金谐振环，青色同心干涉波纹缓慢扩散并伴随极淡冷雾，无任何文字与 UI。',
      en: 'Locked micro-dolly (<=2%) over mirror-black obsidian; tiered brushed-gold cryo-optical resonator emits slow concentric cyan interferometry ripples with laminar mist, zero text or HUD.',
    },
    flowPromptEn:
      'Ultra-clean architectural cinema loop on #04070d vacuum obsidian studio backdrop: tiered brushed-gold cryo-optical resonator suspended on the right third (x: 56-86%) emitting slow concentric #38e8ff coherent cyan interferometry ripples and subtle laminar cryogenic mist, pure dark negative space across left 0-48%, locked camera with <=2% breathing drift, seamless 8s loop, zero text, zero logos, zero UI.',
  },
  'flagship-companion-space': {
    id: 'flagship-companion-space',
    expectedBasename: 'flagship-companion-space',
    placement: {
      zh: '旗舰 #1 · Companion-Space (954 ★)',
      en: 'Flagship #1 · Companion-Space (954 ★)',
    },
    title: {
      zh: '声光参数化伴学空间',
      en: 'Acoustic Parametric Companion Studio',
    },
    caption: {
      zh: '烟熏玻璃参数曲面在黑曜书桌上方随青金声波环流畅形变，呼应 1v1 伴学与无 eval AST 数学白板。',
      en: 'Smoked-glass parametric wave surface morphing smoothly above reflective obsidian with cyan-gold acoustic rings for 1v1 AI tutoring and zero-eval AST whiteboards.',
    },
    aspectRatio: '16/9',
    recommendedDurationSec: '6-8s',
    objectPosition: '68% 50%',
    defaultPoster: './media/stills/flagship-companion-space.jpg',
    playbackMode: 'viewport-auto',
    accentTone: 'cyan',
    safeZone: {
      zh: '左下 0-40% 暗场静区',
      en: 'Lower-left 0-40% dark clearing',
    },
    flowPromptBrief: {
      zh: '4 度轻缓视差弧移，烟熏透明玻璃参数曲面在反光黑曜石桌面上方平滑演进，青色与暖金同心声波环周期律动，无文字无图标。',
      en: 'Gentle 4-degree parallax arc around a translucent smoked-glass parametric wave surface morphing above a reflective obsidian desk with pulsing cyan and warm-gold acoustic rings, zero text.',
    },
    flowPromptEn:
      'Minimalist dark studio cinematography on #04070d obsidian: translucent smoked-glass parametric mathematical wave surface morphing smoothly in #38e8ff cyan and #f4c97a warm gold above a reflective black studio desk with subtle pulsing concentric acoustic light rings, calm lower-left 0-40% negative space, gentle 4-degree parallax arc, seamless 6-8s loop, zero text, zero letters, zero UI overlays.',
  },
  'flagship-apex-cluster': {
    id: 'flagship-apex-cluster',
    expectedBasename: 'flagship-apex-cluster',
    placement: {
      zh: '旗舰 #2 · ApexCluster (331 ★)',
      en: 'Flagship #2 · ApexCluster (331 ★)',
    },
    title: {
      zh: '六棱镜多模型协同沙箱',
      en: 'Six-Prism Multi-Lab Containment Sandbox',
    },
    caption: {
      zh: '六座切割光学棱镜呈六边形环列，向中央晶体隔离舱发射青金校验光束，映射六大模型分权协作与双门禁沙箱。',
      en: 'Six cut-glass optical prism monoliths arranged hexagonally firing cyan and gold verification beams into a central containment cube for cross-vendor orchestration.',
    },
    aspectRatio: '16/9',
    recommendedDurationSec: '6-8s',
    objectPosition: '62% 50%',
    defaultPoster: './media/stills/flagship-apex-cluster.jpg',
    playbackMode: 'viewport-auto',
    accentTone: 'gold',
    safeZone: {
      zh: '左上 0-36% 暗场静区',
      en: 'Upper-left 0-36% quiet void',
    },
    flowPromptBrief: {
      zh: '6 度高位缓轨环移，六座切割玻璃棱镜立柱在哑光黑曜底座围成六边形，青金激光汇聚至中央晶体容器并周期锁金脉冲，无任何字符。',
      en: 'Slow 6-degree elevated orbital glide over six cut-glass optical prism monoliths on matte black obsidian firing razor-sharp cyan and gold beams into a central crystalline containment cube pulsing gold.',
    },
    flowPromptEn:
      'Precision architectural product film on #04070d matte obsidian: six cut-glass optical prism monoliths arranged in a hexagonal ring firing crisp #38e8ff cyan and #f4c97a gold laser beams into a central crystalline containment cube that pulses warm gold on lock, quiet upper-left 0-36% shadow void, slow 6-degree elevated orbital glide, seamless 6-8s loop, zero text, zero numbers, zero UI.',
  },
  'flagship-law-atlas': {
    id: 'flagship-law-atlas',
    expectedBasename: 'flagship-law-atlas',
    placement: {
      zh: '旗舰 #3 · law-exam-atlas (2 ★ 在线)',
      en: 'Flagship #3 · law-exam-atlas (2 ★ Live)',
    },
    title: {
      zh: '全景知识星图推演台',
      en: 'Knowledge Graph Constellation Table',
    },
    caption: {
      zh: '烟熏玻璃长台悬浮金色节点与极细青色连边光丝，沿推理路径周期点亮，对应 1,579 真题与 6,025 知识边。',
      en: 'Dark smoked-glass architectural table suspending luminous gold nodes and hair-thin cyan pathway filaments across 1,579 items and 6,025 graph edges.',
    },
    aspectRatio: '16/9',
    recommendedDurationSec: '6s',
    objectPosition: '66% 52%',
    defaultPoster: './media/knowledge-holo-stage.jpg',
    playbackMode: 'hover-or-visible',
    accentTone: 'gold',
    safeZone: {
      zh: '左侧 0-35% 静区留白',
      en: 'Left 0-35% quiet void',
    },
    flowPromptBrief: {
      zh: '微距前推摇臂缓移，暗色烟熏玻璃建筑桌面上悬浮致密金色节点与青色细丝星座，光线沿 5 条逻辑路径周期流转，无文字无水印。',
      en: 'Slow forward crane micro-drift over a dark smoked-glass table holding a suspended 3D filigree constellation of gold nodes and hair-thin cyan filaments with rhythmic pathway light pulses.',
    },
    flowPromptEn:
      'Architectural cinema shot on #04070d dark obsidian: smoked-glass gallery table cradling a dense suspended 3D filigree constellation of #f4c97a gold nodes and hair-thin #38e8ff cyan filaments with calm rhythmic pathway pulses reflecting softly in glass, quiet left 0-35% dark margin, slow forward crane micro-drift, seamless 6s loop, zero text, zero UI.',
  },
  'quantum-vista-sim': {
    id: 'quantum-vista-sim',
    expectedBasename: 'quantum-vista-sim',
    placement: {
      zh: '量子实验 · QuantumVista Studio (正在研发)',
      en: 'Quantum Lab · QuantumVista Studio (In R&D)',
    },
    title: {
      zh: '纯软件光学干涉仿真台',
      en: 'Optical Mach-Zehnder Interferometry Bench',
    },
    caption: {
      zh: '85mm 微距干涉光学台面，青色相干光束穿过金座分光镜形成悬浮干涉条纹，呈现理想态、Kraus 与 ZNE 纯软件演化。',
      en: 'Macro 85mm optical interferometer bench where coherent cyan beams split through gold mounts into luminous interference fringes visualizing pure-software simulation.',
    },
    aspectRatio: '16/9',
    recommendedDurationSec: '6-8s',
    objectPosition: '50% 42%',
    defaultPoster: './media/quantum-cryo-core.jpg',
    playbackMode: 'viewport-auto',
    accentTone: 'cyan',
    safeZone: {
      zh: '底部 18% 深黑曜留白',
      en: 'Bottom 18% obsidian margin',
    },
    flowPromptBrief: {
      zh: '85mm 微距横移滑轨，黑曜石光学台面上青色相干光束经拉丝金分光镜形成清晰悬浮干涉条纹，纯软件光学抽象表达，无文字无仪表盘。',
      en: 'Locked slow lateral macro 85mm slider across an obsidian optical interferometer bench: coherent cyan beams split through brushed-gold mounts into sharpening luminous interference fringes, zero text.',
    },
    flowPromptEn:
      'Macro 85mm optical cinematography on #04070d vacuum black bench: coherent #38e8ff cyan light beams splitting through precision brushed-gold #f4c97a optical beam-splitters to form delicate suspended interference fringes that rhythmically sharpen and breathe, clean dark bottom 18% margin, locked slow lateral slider, seamless 6-8s loop, zero text, zero HUD.',
  },
  'quantum-pqc-shield': {
    id: 'quantum-pqc-shield',
    expectedBasename: 'quantum-pqc-shield',
    placement: {
      zh: '量子实验 · QShield PQC (正在研发)',
      en: 'Quantum Lab · QShield PQC (In R&D)',
    },
    title: {
      zh: 'Module-LWE 抗量子晶格护盾',
      en: 'Module-LWE Post-Quantum Crystal Vault',
    },
    caption: {
      zh: '烟熏玻璃与拉丝金同心几何环包裹三维晶格顶点，青色校验波扫过并吸收外层扰动涟漪，诠释 1-bit 篡改拒绝。',
      en: 'Sculptural 3D Module-LWE lattice inside interlocking smoked-glass and brushed-gold rings as cyan verification waves sweep vertices and absorb outer tamper ripples.',
    },
    aspectRatio: '16/9',
    recommendedDurationSec: '6-8s',
    objectPosition: '66% 50%',
    defaultPoster: './media/stills/quantum-pqc-shield.jpg',
    playbackMode: 'viewport-auto',
    accentTone: 'dual',
    safeZone: {
      zh: '四周边框干净黑曜暗缘',
      en: 'Clean obsidian perimeter frame',
    },
    flowPromptBrief: {
      zh: '12 度慢速轴向循环，三维 Module-LWE 晶格悬浮于同心烟熏玻璃与拉丝金环内，青色验签波律动扫描，外层玻璃瞬间吸收琥珀色扰动波纹。',
      en: 'Slow 12-degree axial cycle around a sculptural 3D Module-LWE crystal lattice inside concentric smoked-glass and brushed-gold rings; rhythmic cyan verification waves sweep while an outer shell absorbs a faint amber ripple.',
    },
    flowPromptEn:
      'Sculptural dark studio macro on #04070d obsidian: geometric 3D Module-LWE crystal lattice suspended inside interlocking smoked-glass and brushed-gold #f4c97a rings, rhythmic #38e8ff cyan verification waves sweeping crystal vertices while a subtle amber perturbation ripple dissipates cleanly at the outer glass shell, slow 12-degree axial rotation, seamless 6-8s loop, zero text, zero symbols.',
  },
  'agent-lagrange-field': {
    id: 'agent-lagrange-field',
    expectedBasename: 'agent-lagrange-field',
    placement: {
      zh: '智能体拓扑背景 · #agents',
      en: 'Agent Topology Backdrop · #agents',
    },
    title: {
      zh: '认知拉格朗日引力场',
      en: 'Cognitive Lagrange Orbital Gravity Field',
    },
    caption: {
      zh: '极简纯黑轨道势能场，双金色吸引弧与柔青色群智光晕围绕中央鞍点缓慢流转，确保前景 Canvas 拓扑线绝对清晰。',
      en: 'Ultra-minimal pitch-black orbital gravity field where twin golden attractors and a soft cyan swarm halo bend contour lines around a tranquil central saddle point.',
    },
    aspectRatio: '16/9',
    recommendedDurationSec: '8s',
    objectPosition: '50% 50%',
    defaultPoster: './media/agent-cluster-lattice.jpg',
    playbackMode: 'ambient-loop',
    accentTone: 'cyan',
    safeZone: {
      zh: '中央 20-80% 低亮度背景场',
      en: 'Center 20-80% low-luminance field',
    },
    flowPromptBrief: {
      zh: '完全静止镜头，极简纯黑轨道光学等势线，双金色吸引子弧光与微弱青色粒子环绕中央鞍点慢速漂移，保持低亮度不抢前景交互图。',
      en: 'Locked static camera on ultra-minimal pitch-black orbital gravity-well optics: twin warm-gold attractor arcs and a soft cyan halo bending fine translucent contour lines around a tranquil central saddle point.',
    },
    flowPromptEn:
      'Ultra-minimal low-key abstract optics on pure #04070d black background: twin delicate #f4c97a golden orbital attractor arcs and a restrained #38e8ff cyan swarm halo bending fine translucent gravity contour lines around a tranquil dark central saddle point, locked camera with slow orbital light drift only, seamless 8s loop, zero text, zero UI.',
  },
  'method-studio-reel': {
    id: 'method-studio-reel',
    expectedBasename: 'method-studio-reel',
    placement: {
      zh: '工程方法工作室 · #method',
      en: 'Engineering Method Studio · #method',
    },
    title: {
      zh: '精工棱镜焦散工作台',
      en: 'Precision Prism Caustic Studio Bench',
    },
    caption: {
      zh: '博物馆级深板岩工作台上，阳极黑校准块与精密玻璃棱镜折射出呼吸般律动的青金光谱焦散线。',
      en: 'Museum-calm dark slate studio bench where anodized calibration blocks and a precision glass prism cast a breathing cyan-gold spectral caustic line.',
    },
    aspectRatio: '16/10',
    recommendedDurationSec: '8s',
    objectPosition: '62% 48%',
    defaultPoster: './media/stills/method-studio-craft.jpg',
    playbackMode: 'viewport-auto',
    accentTone: 'gold',
    safeZone: {
      zh: '底部 22% 深黑曜说明留白',
      en: 'Bottom 22% deep obsidian caption zone',
    },
    flowPromptBrief: {
      zh: '固定建筑静物机位，博物馆级暗色板岩工作台上放置阳极黑校准块与透明精密三棱镜，青金光谱焦散光束在哑光石面缓慢呼吸明暗。',
      en: 'Locked architectural still-life shot on museum-calm dark slate desk: matte anodized black calibration blocks beside a single precision glass prism casting a razor-thin cyan-gold spectral caustic beam.',
    },
    flowPromptEn:
      'Museum-calm editorial architectural still-life on #09111e matte dark slate desk: precision anodized black calibration blocks and a single crystal glass prism casting a razor-thin #38e8ff cyan and #f4c97a gold spectral caustic light ribbon that breathes gently across dark stone, deep obsidian bottom 22% shadow margin, locked tripod shot, seamless 8s loop, zero text, zero logos.',
  },
};

export const FLOW_MEDIA_SLOT_LIST: readonly FlowSlotMetadata[] = FLOW_SLOT_IDS.map(
  (id) => FLOW_MEDIA_SLOTS[id],
);

export function formatFlowDropInPath(
  slotId: FlowSlotId,
  ext: 'mp4' | 'webm' | 'jpg' = 'mp4',
): string {
  const folder = ['public', 'media', 'flow'].join('/');
  return `${folder}/${slotId}.${ext}`;
}

function withDevVersion(url: string | undefined, updatedAt: number | undefined): string | undefined {
  if (!url) {
    return undefined;
  }
  if (import.meta.env.DEV && updatedAt && updatedAt > 0) {
    return `${url}?v=${updatedAt}`;
  }
  return url;
}

export function resolveFlowMedia(
  slotId: FlowSlotId,
  runtimeOverrides?: FlowRuntimeOverrideMap,
  inventory: FlowMediaInventoryMap = FLOW_MEDIA_INVENTORY_DEFAULT,
): ResolvedFlowMedia {
  const slot = FLOW_MEDIA_SLOTS[slotId];
  const override = runtimeOverrides?.[slotId];
  const diskEntry: FlowInventoryEntry | undefined = inventory?.[slotId];

  const diskStill = withDevVersion(diskEntry?.still, diskEntry?.updatedAt);
  const diskMp4 = withDevVersion(diskEntry?.mp4, diskEntry?.updatedAt);
  const diskWebm = withDevVersion(diskEntry?.webm, diskEntry?.updatedAt);

  if (override) {
    if (override.kind === 'video') {
      return {
        slot,
        sourceKind: 'audition-video',
        posterUrl: diskStill ?? slot.defaultPoster,
        auditionVideoUrl: override.objectUrl,
        auditionVideoMime: override.mimeType || undefined,
        hasVideo: true,
        hasFlowOverride: Boolean(diskEntry),
        hasAuditionOverride: true,
        activeFileLabel: override.fileName,
        bytes: override.bytes,
        updatedAt: override.updatedAt,
        mediaKey: `${slotId}:audition-video:${override.updatedAt}`,
      };
    }

    return {
      slot,
      sourceKind: 'audition-still',
      posterUrl: override.objectUrl,
      hasVideo: false,
      hasFlowOverride: Boolean(diskEntry),
      hasAuditionOverride: true,
      activeFileLabel: override.fileName,
      bytes: override.bytes,
      updatedAt: override.updatedAt,
      mediaKey: `${slotId}:audition-still:${override.updatedAt}`,
    };
  }

  if (diskMp4 || diskWebm) {
    const fileLabel =
      diskEntry?.files.find((f) => f.endsWith('.mp4') || f.endsWith('.webm')) ??
      `${slot.expectedBasename}.mp4`;
    return {
      slot,
      sourceKind: 'live-flow-video',
      posterUrl: diskStill ?? slot.defaultPoster,
      videoMp4Url: diskMp4,
      videoWebmUrl: diskWebm,
      hasVideo: true,
      hasFlowOverride: true,
      hasAuditionOverride: false,
      activeFileLabel: fileLabel,
      bytes: diskEntry?.bytes,
      updatedAt: diskEntry?.updatedAt,
      mediaKey: `${slotId}:live-video:${diskEntry?.updatedAt ?? 0}`,
    };
  }

  if (diskStill) {
    const fileLabel = diskEntry?.files[0] ?? `${slot.expectedBasename}.jpg`;
    return {
      slot,
      sourceKind: 'live-flow-still',
      posterUrl: diskStill,
      hasVideo: false,
      hasFlowOverride: true,
      hasAuditionOverride: false,
      activeFileLabel: fileLabel,
      bytes: diskEntry?.bytes,
      updatedAt: diskEntry?.updatedAt,
      mediaKey: `${slotId}:live-still:${diskEntry?.updatedAt ?? 0}`,
    };
  }

  return {
    slot,
    sourceKind: 'default-still',
    posterUrl: slot.defaultPoster,
    hasVideo: false,
    hasFlowOverride: false,
    hasAuditionOverride: false,
    activeFileLabel: slot.defaultPoster.split('/').pop() ?? slot.expectedBasename,
    mediaKey: `${slotId}:default-still`,
  };
}

export function getFlowMediaStatusLabel(
  sourceKind: FlowMediaSourceKind,
  locale: Locale,
): string {
  switch (sourceKind) {
    case 'live-flow-video':
      return locale === 'zh' ? 'Flow 实装视频' : 'Live Flow Video';
    case 'live-flow-still':
      return locale === 'zh' ? 'Flow 实装静帧' : 'Live Flow Still';
    case 'audition-video':
    case 'audition-still':
      return locale === 'zh' ? '本地试映覆盖' : 'Local Audition';
    case 'default-still':
      return locale === 'zh' ? '默认工作室静帧' : 'Default Studio Still';
  }
}

export function formatMediaBytes(bytes: number | undefined): string {
  if (!bytes || bytes <= 0) {
    return '0 KB';
  }
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
