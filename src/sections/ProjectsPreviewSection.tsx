import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ArrowUpRight, ChevronDown, Star } from 'lucide-react';
import { FlowMediaStage } from '../components/FlowMediaStage';
import { SegmentedTabs } from '../components/SegmentedTabs';
import type { SegmentedTabOption } from '../components/SegmentedTabs';
import {
  GITHUB_PROFILE_STATS,
  RESEARCH_RADAR_FORKS,
  SEED_PROJECTS,
  pickText,
} from '../data/siteData';
import type { CatalogProjectItem } from '../data/siteData';
import { useReducedMotion } from '../engine/useReducedMotion';
import type { Locale, LocalizedText, VerificationStatus } from '../types/site';

export interface ProjectsPreviewSectionProps {
  locale: Locale;
}

type FilterGroup = 'all' | 'quantum' | 'agent-ai' | 'knowledge-systems';

interface EnrichedCatalogItem extends CatalogProjectItem {
  filterGroup: Exclude<FilterGroup, 'all'>;
  engineeringBullets: readonly LocalizedText[];
}

const EXTRA_BULLETS_BY_ID: Readonly<Record<string, readonly LocalizedText[]>> = {
  'companion-space': [
    {
      zh: '内置 16 位动态导师（含 4 位 720p Flow HD 实时音素口型导师）与可一键永久遗忘的三层溯源学习记忆。',
      en: 'Ships 16 animated tutors (including 4 Flow HD 720p viseme lip-sync tutors) and click-to-source 3-tier memory with 1-click Forget control.',
    },
    {
      zh: 'GitHub Pages 部署完整 40 分钟零后端编程与逻辑启蒙交互课堂（15 个互动关卡与 98 段神经语音）。',
      en: 'Hosts a complete 40-minute zero-backend interactive AI & logic classroom on GitHub Pages with 15 stations and 98 voice clips.',
    },
  ],
  'apex-cluster': [
    {
      zh: '关卡 A 独立冻结规格文档、架构契约与交互原型，支持编码前先行核验。',
      en: 'Gate A freezes specification docs, CONTRACT.json, and an interactive prototype for pre-implementation verification.',
    },
    {
      zh: '关卡 B 强制异厂交叉互审并在 sha256 锁定非 root Docker 沙箱中凭测试回执与 TRACE 放行。',
      en: 'Gate B enforces cross-vendor review and requires non-root sha256 Docker test receipts with cryptographic TRACE logs.',
    },
  ],
  'quantumvista-studio': [
    {
      zh: '本地 20 线程工作站纯软件基准：20Q 态矢 10.34 ms，2,048Q x 512 稳定子采样 78.66 ms，三路 ZNE 对比小于 2 ms。',
      en: 'Local 20-thread pure-software lab timings: 20Q statevector in 10.34 ms, 2,048Q x 512 stabilizer in 78.66 ms, 3-way ZNE under 2 ms.',
    },
    {
      zh: '实现 OpenQASM 3.0 / Qiskit / Cirq / PennyLane 无损互转（态矢等价度 F = 1.0000）与旋转表面码解码。',
      en: 'Delivers lossless QASM3, Qiskit, Cirq, and PennyLane transpilation (statevector fidelity F = 1.0000) plus surface-code decoding.',
    },
  ],
  'qshield-pqc': [
    {
      zh: '零外部 OpenSSL 依赖实现 FIPS 202 / 203 ML-KEM / 204 ML-DSA / 205 SLH-DSA，通过全部 48/48 项标准向量测试。',
      en: 'Zero-OpenSSL C++20 kernels for FIPS 202, ML-KEM, ML-DSA, and SLH-DSA passing 48/48 NIST and RFC known-answer tests.',
    },
    {
      zh: 'X25519 + ML-KEM-768 混合信封具备常量时间 1-bit 篡改隐式拒绝，配套哈希链 KMS 与 CycloneDX 1.6 CBOM 扫描。',
      en: 'X25519 + ML-KEM-768 hybrid envelope enforces constant-time 1-bit tamper rejection alongside hash-chained KMS and CBOM scanning.',
    },
  ],
  'cognitive-lagrange-point': [
    {
      zh: '三幕式架构串联 Engine A 三道筛子、Engine B 可逆第三路径生成与 Monte Carlo 顺逆风时间线模拟。',
      en: 'Three-act pipeline chains Engine A structural sieves, Engine B reversible Third-Path synthesis, and Monte Carlo timeline simulation.',
    },
    {
      zh: '内置零密钥离线演示引擎（--demo）及完整版故事板 + 一页汇报版 fpdf2 双轨 PDF 导出。',
      en: 'Includes an offline zero-key --demo mode and a dual-track fpdf2 publisher producing full storyboard and 1-page executive PDFs.',
    },
  ],
  'law-exam-atlas': [
    {
      zh: '串联 1,579 道历年真题、80 个核心考点、6,025 条可追溯图谱边与五科 27 阶审题逻辑路径。',
      en: 'Connects 1,579 past exam questions, 80 core legal concepts, 6,025 traceable edges, and 5 subject reasoning flowcharts.',
    },
    {
      zh: '同时输出 JSON 与脚本直载 JS 双载荷，兼顾 GitHub Pages 在线浏览与本地 file:// 零服务器双击即开。',
      en: 'Generates dual JSON and script-loadable JS payloads so the workbench runs both on GitHub Pages and offline via file://.',
    },
  ],
  'meta-dev-agent': [
    {
      zh: '遵循 Python LEGB 作用域规则精准拦截阻塞内置 input()，避免误伤自定义对象方法调用。',
      en: 'Applies Python LEGB lexical scope analysis to block builtin input() hangs without false positives on object methods.',
    },
    {
      zh: '内置确定性 --dry-run 管线完整复现缺陷注入、pytest 失败归因、自动修复与门禁放行闭环。',
      en: 'Ships a deterministic zero-key --dry-run pipeline verifying defect injection, QA attribution, self-healing, and gate pass.',
    },
  ],
  tuiyanju: [
    {
      zh: '暗房独白阶段为每位角色分配独立 asyncio 上下文窗口，彻底隔离前序发言迎合偏差。',
      en: 'Isolates each stakeholder inside an independent asyncio context window during dark-room monologues to prevent groupthink bleed.',
    },
    {
      zh: '配备 10 组基准案例（evals/cases.jsonl）与 JSON Schema + 100 分制量化张力评测运行器。',
      en: 'Validated by a 10-case benchmark suite and automated 100-point rubric runner scoring structural rigor and multi-view tension.',
    },
  ],
  'viralforge-ai': [
    {
      zh: 'Nova 至 Pulse 七角色经细粒度 SSE 事件流实时推送定位楔子、多平台成稿与就绪度评分。',
      en: 'Streams per-agent artifacts from Nova through Pulse into a Next.js 15 Command Center with a 0-to-100 readiness score.',
    },
    {
      zh: '采用最大余额法（Largest Remainder Method）切分多渠道整数预算，从冷启动起保持总额零误差守恒。',
      en: 'Allocates integer channel budgets via the Largest Remainder Method so total spend sums exactly with zero rounding drift.',
    },
  ],
  'heartfinding-2': [
    {
      zh: '零第三方运行时依赖启动 CLI 与 WSGI Web 工坊，支持 30 位原型与 7 阶人格水晶凝练。',
      en: 'Launches both CLI and local WSGI Web Studio on pure Python 3.10+ stdlib across 30 archetypes and 7-stage crystal synthesis.',
    },
    {
      zh: '状态写入经同目录临时文件校验后执行 os.replace 原子替换，支持直出标准 SillyTavern V2 角色卡。',
      en: 'Protects state via temp-file verification plus atomic os.replace swaps and exports compliant SillyTavern chara_card_v2 JSON.',
    },
  ],
};

function resolveFilterGroup(project: CatalogProjectItem): Exclude<FilterGroup, 'all'> {
  if (project.category === 'quantum') {
    return 'quantum';
  }
  if (project.category === 'knowledge-systems') {
    return 'knowledge-systems';
  }
  return 'agent-ai';
}

function formatRowTelemetry(project: CatalogProjectItem, locale: Locale): string {
  if (project.status === 'in-rd') {
    return locale === 'zh'
      ? '正在研发 · In R&D（个人本地纯软件双栈）'
      : 'In R&D · Personal Local Pure-Software Suite';
  }

  const parts: string[] = [];
  if (typeof project.stars === 'number' && project.stars > 0) {
    parts.push(`${project.stars.toLocaleString('en-US')} ★`);
  }
  if (typeof project.forks === 'number' && project.forks > 0) {
    parts.push(`${project.forks} Forks`);
  }
  if (project.liveUrl) {
    parts.push(locale === 'zh' ? '在线交互演示' : 'Live Demo');
  } else {
    parts.push(locale === 'zh' ? '公开开源仓库' : 'Public Repo');
  }
  if (project.license) {
    parts.push(project.license);
  }
  return parts.join(' · ');
}

function statusAccentColor(status: VerificationStatus): string {
  switch (status) {
    case 'in-rd':
      return 'var(--accent-gold)';
    case 'verified-public':
      return 'var(--accent-cyan)';
  }
}

interface PrimaryActionSpec {
  href: string;
  label: string;
  external: boolean;
}

function resolvePrimaryAction(
  project: CatalogProjectItem,
  locale: Locale,
): PrimaryActionSpec | null {
  if (project.liveUrl) {
    return {
      href: project.liveUrl,
      label: locale === 'zh' ? '打开在线交互演示' : 'Open Live Demo',
      external: true,
    };
  }
  if (project.repoUrl) {
    return {
      href: project.repoUrl,
      label: locale === 'zh' ? '访问 GitHub 仓库' : 'View on GitHub',
      external: true,
    };
  }
  if (project.category === 'quantum') {
    return {
      href: '#quantum',
      label: locale === 'zh' ? '前往量子交互实验台' : 'Inspect Quantum Lab',
      external: false,
    };
  }
  return null;
}

function isTwinFlagshipProject(project: CatalogProjectItem): boolean {
  return project.id === 'companion-space' || project.id === 'apex-cluster';
}

function ProjectVisualPlate({
  project,
  locale,
  active,
}: {
  project: EnrichedCatalogItem;
  locale: Locale;
  active: boolean;
}) {
  return (
    <div
      className="relative w-full overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-vacuum)',
        borderBottom: '1px solid var(--line-subtle)',
      }}
    >
      <FlowMediaStage
        slotId={project.flowSlotId ?? 'flagship-law-atlas'}
        variant="cinema-card"
        locale={locale}
        active={active}
        showControls={active}
        className="!rounded-none"
      />
    </div>
  );
}

export function ProjectsPreviewSection({ locale }: ProjectsPreviewSectionProps) {
  const reducedMotion = useReducedMotion();

  const catalogItems: readonly EnrichedCatalogItem[] = useMemo(
    () =>
      SEED_PROJECTS.map((item) => ({
        ...item,
        filterGroup: resolveFilterGroup(item),
        engineeringBullets: EXTRA_BULLETS_BY_ID[item.id] ?? [],
      })),
    [],
  );

  const [filter, setFilter] = useState<FilterGroup>('all');
  const [activeId, setActiveId] = useState<string>(
    () => catalogItems[0]?.id ?? 'companion-space',
  );
  const [mobileOpenId, setMobileOpenId] = useState<string>(
    () => catalogItems[0]?.id ?? 'companion-space',
  );

  // M11 Async Transition Token Guard (prevents stale hover/scrub race conditions)
  const switchTokenRef = useRef<number>(0);
  const hoverTimerRef = useRef<number | null>(null);
  const rowButtonRefs = useRef<Array<HTMLDivElement | null>>([]);

  const filteredProjects = useMemo(() => {
    if (filter === 'all') {
      return catalogItems;
    }
    return catalogItems.filter((project) => project.filterGroup === filter);
  }, [catalogItems, filter]);

  const activeIndex = useMemo(() => {
    const idx = filteredProjects.findIndex((item) => item.id === activeId);
    return idx >= 0 ? idx : 0;
  }, [activeId, filteredProjects]);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  const commitActiveSelection = useCallback((nextId: string, immediate = false) => {
    switchTokenRef.current += 1;
    const token = switchTokenRef.current;

    if (hoverTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }

    if (immediate || typeof window === 'undefined') {
      setActiveId((prev) => (prev === nextId ? prev : nextId));
      return;
    }

    hoverTimerRef.current = window.setTimeout(() => {
      if (token !== switchTokenRef.current) {
        return;
      }
      setActiveId((prev) => (prev === nextId ? prev : nextId));
    }, 28);
  }, []);

  const handleFilterChange = useCallback(
    (nextFilter: FilterGroup) => {
      switchTokenRef.current += 1;
      if (hoverTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }

      setFilter(nextFilter);
      const nextList =
        nextFilter === 'all'
          ? catalogItems
          : catalogItems.filter((item) => item.filterGroup === nextFilter);

      if (nextList.length > 0 && !nextList.some((item) => item.id === activeId)) {
        setActiveId(nextList[0].id);
        setMobileOpenId(nextList[0].id);
      }
    },
    [activeId, catalogItems],
  );

  const filterOptions: readonly SegmentedTabOption<FilterGroup>[] = useMemo(
    () => [
      {
        value: 'all',
        label: locale === 'zh' ? '全部项目' : 'All',
      },
      {
        value: 'quantum',
        label: locale === 'zh' ? '量子预研' : 'Quantum R&D',
      },
      {
        value: 'agent-ai',
        label: locale === 'zh' ? '多智能体集群' : 'Multi-Agent',
      },
      {
        value: 'knowledge-systems',
        label: locale === 'zh' ? '知识图谱与应用' : 'Knowledge & Apps',
      },
    ],
    [locale],
  );

  const handleRowClick = (projectId: string) => {
    commitActiveSelection(projectId, true);
    setMobileOpenId((prev) => (prev === projectId ? '' : projectId));
  };

  const handleRowKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    index: number,
    projectId: string,
  ) => {
    const total = filteredProjects.length;
    if (total === 0) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleRowClick(projectId);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIdx = (index + 1) % total;
      const nextProj = filteredProjects[nextIdx];
      if (nextProj) {
        rowButtonRefs.current[nextIdx]?.focus();
        commitActiveSelection(nextProj.id, true);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIdx = (index - 1 + total) % total;
      const prevProj = filteredProjects[prevIdx];
      if (prevProj) {
        rowButtonRefs.current[prevIdx]?.focus();
        commitActiveSelection(prevProj.id, true);
      }
    }
  };

  const totalCount = filteredProjects.length;

  return (
    <section
      id="projects"
      className="relative py-24 lg:py-32"
      style={{
        backgroundColor: 'var(--bg-vacuum)',
        borderTop: '1px solid var(--line-subtle)',
      }}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <h2 className="type-heading" style={{ color: 'var(--text-primary)' }}>
            {locale === 'zh'
              ? '个人开源仓库与纯软件量子研发矩阵'
              : 'Personal open-source repositories and pure-software quantum R&D'}
          </h2>
          <p className="type-body mt-4" style={{ color: 'var(--text-muted)' }}>
            {locale === 'zh'
              ? `完整收录个人独立构建的 ${GITHUB_PROFILE_STATS.totalPublicOriginalRepos} 个公开开源仓库（累计 ${GITHUB_PROFILE_STATS.totalStars.toLocaleString('en-US')} ★ 与 ${GITHUB_PROFILE_STATS.totalForks} Forks）与 ${GITHUB_PROFILE_STATS.activeQuantumPlatforms} 套正在本地推进的纯软件量子仿真及抗量子密码研发套件（共 ${GITHUB_PROFILE_STATS.totalPersonalWorks} 项个人原创工程）。`
              : `Catalogs ${GITHUB_PROFILE_STATS.totalPublicOriginalRepos} personal public open-source repositories (${GITHUB_PROFILE_STATS.totalStars.toLocaleString('en-US')} ★ and ${GITHUB_PROFILE_STATS.totalForks} forks) alongside ${GITHUB_PROFILE_STATS.activeQuantumPlatforms} active local pure-software quantum simulation and post-quantum cryptography R&D suites (${GITHUB_PROFILE_STATS.totalPersonalWorks} personal works).`}
          </p>
        </div>

        {/* Filter Bar + Tabular Portfolio Telemetry */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <SegmentedTabs
            ariaLabel={
              locale === 'zh' ? '按工程领域筛选项目' : 'Filter projects by domain'
            }
            options={filterOptions}
            value={filter}
            onChange={handleFilterChange}
            role="tablist"
            className="w-full sm:w-fit"
          />

          <p
            className="type-sm tabular-nums"
            style={{ color: 'var(--text-muted)' }}
          >
            {locale === 'zh'
              ? `当前展示 ${totalCount} 项个人工程 · 公开仓库累计 ${GITHUB_PROFILE_STATS.totalStars.toLocaleString('en-US')} ★ · ${GITHUB_PROFILE_STATS.totalForks} Forks`
              : `Showing ${totalCount} personal works · ${GITHUB_PROFILE_STATS.totalStars.toLocaleString('en-US')} ★ · ${GITHUB_PROFILE_STATS.totalForks} forks`}
          </p>
        </div>

        {/* M11 Split: 7-Col Exhibition Hairline Index + 5-Col Sticky 4-Layer Depth Stack */}
        <div className="mt-10 grid gap-10 md:grid-cols-12 md:items-start lg:gap-12">
          {/* Left 7 Columns: Exhibition Hairline Index (Zero card borders, zero chips) */}
          <div
            className="md:col-span-7"
            style={{ borderTop: '1px solid var(--line-subtle)' }}
          >
            {filteredProjects.map((project, index) => {
              const isSelected = index === activeIndex;
              const isMobileExpanded = mobileOpenId === project.id;
              const mobilePanelId = `project-preview-${project.id}`;
              const primaryAction = resolvePrimaryAction(project, locale);
              const isTwinFlagship = isTwinFlagshipProject(project);

              return (
                <article
                  key={project.id}
                  style={{ borderBottom: '1px solid var(--line-subtle)' }}
                >
                  <div
                    ref={(node) => {
                      rowButtonRefs.current[index] = node;
                    }}
                    role="button"
                    tabIndex={0}
                    aria-expanded={isMobileExpanded}
                    aria-controls={mobilePanelId}
                    onMouseEnter={() => {
                      if (
                        typeof window !== 'undefined' &&
                        window.matchMedia('(hover: hover) and (pointer: fine)').matches
                      ) {
                        commitActiveSelection(project.id, false);
                      }
                    }}
                    onFocus={() => commitActiveSelection(project.id, true)}
                    onClick={() => handleRowClick(project.id)}
                    onKeyDown={(event) => handleRowKeyDown(event, index, project.id)}
                    className="group relative cursor-pointer py-6 pr-2 pl-4 sm:py-7 sm:pl-5"
                    style={{
                      minHeight: '48px',
                      backgroundColor: isSelected
                        ? isTwinFlagship
                          ? 'rgba(244, 201, 122, 0.06)'
                          : 'rgba(56, 232, 255, 0.045)'
                        : 'transparent',
                      transitionProperty: 'background-color',
                      transitionDuration: '180ms',
                      transitionTimingFunction: 'var(--ease-out-quart)',
                    }}
                  >
                    {/* Left 2px coherent optical selection indicator */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-[2px] origin-center"
                      style={{
                        backgroundColor:
                          project.status === 'in-rd' || isTwinFlagship
                            ? 'var(--accent-gold)'
                            : 'var(--accent-cyan)',
                        transform: isSelected ? 'scaleY(1)' : 'scaleY(0)',
                        opacity: isSelected ? 1 : 0,
                        transitionProperty: 'transform, opacity',
                        transitionDuration: '200ms',
                        transitionTimingFunction: 'var(--ease-out-quart)',
                      }}
                    />

                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                          <h3 className="type-subhead">
                            {pickText(project.title, locale)}
                          </h3>
                          {isTwinFlagship && typeof project.stars === 'number' ? (
                            <span
                              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 type-sm tabular-nums"
                              style={{
                                backgroundColor: 'rgba(244, 201, 122, 0.14)',
                                border: '1px solid rgba(244, 201, 122, 0.38)',
                                color: 'var(--accent-gold)',
                                fontWeight: 600,
                              }}
                            >
                              <Star className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
                              <span>{project.stars.toLocaleString('en-US')}</span>
                            </span>
                          ) : null}
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <p
                            className="type-sm tabular-nums"
                            style={{ color: statusAccentColor(project.status) }}
                          >
                            {formatRowTelemetry(project, locale)}
                          </p>
                          {isTwinFlagship ? (
                            <a
                              href="#flagships"
                              onClick={(event) => event.stopPropagation()}
                              className="interactive-transition inline-flex items-center gap-1 type-sm no-underline hover:!text-[var(--text-primary)]"
                              style={{ color: 'var(--accent-gold)', fontWeight: 500 }}
                            >
                              <span>
                                {locale === 'zh' ? '返回旗舰交互展厅 ↑' : 'Flagship Theater ↑'}
                              </span>
                            </a>
                          ) : null}
                        </div>
                      </div>

                      {/* Mobile (<768px) inline expand indicator */}
                      <span
                        aria-hidden="true"
                        className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center md:hidden"
                        style={{
                          color: isMobileExpanded
                            ? 'var(--accent-cyan)'
                            : 'var(--text-muted)',
                          transform: isMobileExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                          transitionProperty: 'transform, color',
                          transitionDuration: '180ms',
                          transitionTimingFunction: 'var(--ease-out-quart)',
                        }}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </span>
                    </div>

                    <p
                      className="type-body mt-3"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {pickText(project.summary, locale)}
                    </p>

                    <p
                      className="type-sm mt-3"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {project.techStack.join(' · ')}
                    </p>
                  </div>

                  {/* Mobile (<768px) Accessible Inline Architectural Preview */}
                  {isMobileExpanded ? (
                    <div
                      id={mobilePanelId}
                      className="pb-6 pl-4 pr-1 md:hidden"
                    >
                      <div
                        className="overflow-hidden rounded-xl"
                        style={{
                          backgroundColor: 'var(--bg-chamber)',
                          border: isTwinFlagship
                            ? '1px solid rgba(244, 201, 122, 0.34)'
                            : '1px solid var(--line-subtle)',
                        }}
                      >
                        <ProjectVisualPlate
                          project={project}
                          locale={locale}
                          active={isMobileExpanded}
                        />
                        <div className="p-4 sm:p-5">
                          <p
                            className="type-body"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {pickText(project.architectureHighlight, locale)}
                          </p>

                          {project.engineeringBullets.length > 0 ? (
                            <ul
                              className="mt-3 space-y-2 pl-4"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {project.engineeringBullets.map((bullet, bIdx) => (
                                <li key={bIdx} className="type-body list-disc">
                                  {pickText(bullet, locale)}
                                </li>
                              ))}
                            </ul>
                          ) : null}

                          <p
                            className="type-sm mt-4"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {pickText(project.factualBoundary, locale)}
                          </p>

                          {project.liveUrl && project.repoUrl ? (
                            <p
                              className="type-sm mt-2 break-all"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {locale === 'zh' ? '源码仓库：' : 'Source repo: '}
                              <a
                                href={project.repoUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="underline decoration-[rgba(147,168,196,0.45)] underline-offset-4 hover:text-[var(--text-primary)]"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                {project.repoUrl.replace('https://', '')}
                              </a>
                            </p>
                          ) : null}

                          {primaryAction ? (
                            <div className="mt-5 flex flex-wrap items-center gap-3">
                              <a
                                href={primaryAction.href}
                                target={primaryAction.external ? '_blank' : undefined}
                                rel={primaryAction.external ? 'noreferrer' : undefined}
                                className="interactive-transition inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2.5 type-sm no-underline"
                                style={{
                                  backgroundColor:
                                    project.status === 'in-rd'
                                      ? 'var(--accent-gold)'
                                      : 'var(--accent-cyan)',
                                  color: 'var(--bg-vacuum)',
                                  fontWeight: 600,
                                }}
                              >
                                <span>{primaryAction.label}</span>
                                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                              </a>
                              {isTwinFlagship ? (
                                <a
                                  href="#flagships"
                                  className="interactive-transition inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-4 py-2.5 type-sm no-underline hover:border-[var(--border-gold)]"
                                  style={{
                                    borderColor: 'rgba(244, 201, 122, 0.34)',
                                    backgroundColor: 'rgba(244, 201, 122, 0.08)',
                                    color: 'var(--accent-gold)',
                                    fontWeight: 500,
                                  }}
                                >
                                  <span>
                                    {locale === 'zh' ? '交互旗舰展厅 ↑' : 'Flagship Theater ↑'}
                                  </span>
                                </a>
                              ) : null}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>

          {/* Right 5 Columns (>=768px): Sticky 4-Layer Synchronized Depth Preview Stack */}
          <div className="hidden md:col-span-5 md:block md:sticky md:top-24">
            <div
              className="grid pr-5 pb-8"
              style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}
            >
              {filteredProjects.map((project, k) => {
                const n = filteredProjects.length;
                const offset = n > 0 ? (k - activeIndex + n) % n : 0;

                // M11 exact depth-role derivation: center (0), next (1), prev (n - 1), back (others)
                let transformValue = 'translate3d(0, 32px, 0) scale(0.86)';
                let opacityValue = 0;
                let zIndexValue = 1;
                const isCenter = offset === 0;

                if (offset === 0) {
                  transformValue = 'translate3d(0, 0, 0) scale(1)';
                  opacityValue = 1;
                  zIndexValue = 4;
                } else if (offset === 1) {
                  transformValue = 'translate3d(18px, 16px, 0) scale(0.94)';
                  opacityValue = 0.38;
                  zIndexValue = 3;
                } else if (n > 2 && offset === n - 1) {
                  transformValue = 'translate3d(-14px, 24px, 0) scale(0.90)';
                  opacityValue = 0.18;
                  zIndexValue = 2;
                }

                const primaryAction = resolvePrimaryAction(project, locale);
                const isTwinFlagship = isTwinFlagshipProject(project);

                return (
                  <div
                    key={project.id}
                    aria-hidden={!isCenter}
                    className="overflow-hidden rounded-2xl"
                    style={{
                      gridArea: '1 / 1',
                      alignSelf: 'start',
                      zIndex: zIndexValue,
                      opacity: opacityValue,
                      transform: transformValue,
                      pointerEvents: isCenter ? 'auto' : 'none',
                      visibility: opacityValue === 0 ? 'hidden' : 'visible',
                      background:
                        'linear-gradient(165deg, rgba(15, 27, 46, 0.98) 0%, rgba(9, 17, 30, 0.99) 100%)',
                      border: isCenter
                        ? isTwinFlagship
                          ? '1px solid rgba(244, 201, 122, 0.42)'
                          : '1px solid rgba(56, 232, 255, 0.28)'
                        : '1px solid var(--line-subtle)',
                      boxShadow: isCenter
                        ? '0 24px 56px rgba(2, 5, 11, 0.62), inset 0 1px 0 rgba(242, 246, 252, 0.12)'
                        : '0 14px 32px rgba(2, 5, 11, 0.40)',
                      transitionProperty: reducedMotion
                        ? 'none'
                        : 'transform, opacity, border-color, box-shadow, visibility',
                      transitionDuration: reducedMotion ? '0ms' : '220ms',
                      transitionTimingFunction: 'var(--ease-out-quart)',
                    }}
                  >
                    <ProjectVisualPlate
                      project={project}
                      locale={locale}
                      active={isCenter}
                    />

                    <div className="p-6 lg:p-7">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="type-subhead">
                          {pickText(project.title, locale)}
                        </h3>
                        {isTwinFlagship && typeof project.stars === 'number' ? (
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 type-sm tabular-nums"
                            style={{
                              backgroundColor: 'rgba(244, 201, 122, 0.14)',
                              border: '1px solid rgba(244, 201, 122, 0.38)',
                              color: 'var(--accent-gold)',
                              fontWeight: 600,
                            }}
                          >
                            <Star className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
                            <span>{project.stars.toLocaleString('en-US')}</span>
                          </span>
                        ) : null}
                      </div>
                      <p
                        className="type-sm tabular-nums mt-1.5"
                        style={{ color: statusAccentColor(project.status) }}
                      >
                        {pickText(project.subtitle, locale)}
                      </p>

                      {project.liveUrl && project.repoUrl ? (
                        <p
                          className="type-sm mt-2 break-all"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {locale === 'zh' ? '源码仓库：' : 'Source repo: '}
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            tabIndex={isCenter ? 0 : -1}
                            className="underline decoration-[rgba(147,168,196,0.45)] underline-offset-4 hover:text-[var(--text-primary)]"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {project.repoUrl.replace('https://', '')}
                          </a>
                        </p>
                      ) : null}

                      <p
                        className="type-body mt-4"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {pickText(project.architectureHighlight, locale)}
                      </p>

                      {project.engineeringBullets.length > 0 ? (
                        <ul
                          className="mt-4 space-y-2.5 pl-4"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {project.engineeringBullets.map((bullet, bIdx) => (
                            <li key={bIdx} className="type-body list-disc">
                              {pickText(bullet, locale)}
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      <div
                        className="mt-6 pt-5"
                        style={{ borderTop: '1px solid var(--line-subtle)' }}
                      >
                        <p
                          className="type-sm"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {pickText(project.factualBoundary, locale)}
                        </p>

                        {primaryAction ? (
                          <div className="mt-5 flex flex-wrap items-center gap-3">
                            <a
                              href={primaryAction.href}
                              target={primaryAction.external ? '_blank' : undefined}
                              rel={primaryAction.external ? 'noreferrer' : undefined}
                              tabIndex={isCenter ? 0 : -1}
                              className="interactive-transition inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 type-sm no-underline"
                              style={{
                                backgroundColor:
                                  project.status === 'in-rd'
                                    ? 'var(--accent-gold)'
                                    : 'var(--accent-cyan)',
                                color: 'var(--bg-vacuum)',
                                fontWeight: 600,
                              }}
                            >
                              <span>{primaryAction.label}</span>
                              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                            </a>
                            {isTwinFlagship ? (
                              <a
                                href="#flagships"
                                tabIndex={isCenter ? 0 : -1}
                                className="interactive-transition inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-4 py-2.5 type-sm no-underline hover:border-[var(--border-gold)]"
                                style={{
                                  borderColor: 'rgba(244, 201, 122, 0.34)',
                                  backgroundColor: 'rgba(244, 201, 122, 0.08)',
                                  color: 'var(--accent-gold)',
                                  fontWeight: 500,
                                }}
                              >
                                <span>
                                  {locale === 'zh' ? '旗舰交互展厅 ↑' : 'Flagship Theater ↑'}
                                </span>
                              </a>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Transparent Research Radar Footnote Distinguishing Studied Open-Source Forks */}
        <div
          className="mt-14 pt-6"
          style={{ borderTop: '1px solid var(--line-subtle)' }}
        >
          <p className="type-sm" style={{ color: 'var(--text-muted)' }}>
            {locale === 'zh'
              ? '开源研究参考说明（非个人原创仓库）：GitHub 主页中的 Fork 仓库仅用于前沿架构研读与视觉机制参考，不计入上方个人原创成果，包括 '
              : 'Open-source research radar note (studied upstream forks, never claimed as authored works): '}
            {RESEARCH_RADAR_FORKS.map((fork, idx) => (
              <span key={fork.upstreamRepo}>
                {idx > 0 ? ' · ' : ''}
                <a
                  href={fork.upstreamUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-[rgba(147,168,196,0.4)] underline-offset-4 hover:text-[var(--text-primary)]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {fork.upstreamRepo}
                </a>
                {` (${pickText(fork.researchFocus, locale)})`}
              </span>
            ))}
            .
          </p>
        </div>
      </div>
    </section>
  );
}
