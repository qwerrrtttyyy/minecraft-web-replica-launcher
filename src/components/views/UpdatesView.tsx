import {
  AlertTriangle,
  ArrowRight,
  Backpack,
  CalendarDays,
  CheckCircle2,
  CircleDashed,
  FlaskConical,
  Globe2,
  HeartPulse,
  Layers,
  MousePointerClick,
  Save,
  Sparkles,
  Volume2,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  getFeaturedUpdate,
  getUpdateStats,
  STATUS_META,
  type UpdateItemStatus,
  type UpdateSection,
} from '@/lib/content-updates';
import { BUILTIN_VERSIONS } from '@/lib/defaults';
import type { GameVersion } from '@/lib/types';
import { cn } from '@/lib/utils';

interface UpdatesViewProps {
  onUseVersion: (v: GameVersion) => void;
}

const SECTION_ICONS: Record<UpdateSection['id'], LucideIcon> = {
  controls: MousePointerClick,
  survival: HeartPulse,
  inventory: Backpack,
  world: Globe2,
  feedback: Volume2,
  save: Save,
};

const STATUS_ICONS: Record<UpdateItemStatus, LucideIcon> = {
  done: CheckCircle2,
  beta: FlaskConical,
  planned: CircleDashed,
};

const STATUS_ICON_CLASS: Record<UpdateItemStatus, string> = {
  done: 'text-brand-600 dark:text-brand-400',
  beta: 'text-amber-500',
  planned: 'text-muted-foreground',
};

const FILTERS: { key: 'all' | UpdateItemStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'done', label: '已还原' },
  { key: 'beta', label: '测试中' },
  { key: 'planned', label: '计划中' },
];

export function UpdatesView({ onUseVersion }: UpdatesViewProps) {
  const update = getFeaturedUpdate();
  const stats = getUpdateStats(update);
  const version = BUILTIN_VERSIONS.find((v) => v.id === update.versionId);
  const [filter, setFilter] = useState<'all' | UpdateItemStatus>('all');

  const scrollToChecklist = () => {
    document.getElementById('restoration-checklist')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">内容更新</h1>
        <p className="mt-1 text-sm text-muted-foreground">查看版本更新内容、还原进度与升级说明。</p>
      </div>

      {/* 更新主视觉 */}
      <Card className="relative overflow-hidden border-brand-700/40 bg-gradient-to-br from-brand-900 via-brand-800 to-zinc-900 text-white shadow-xl">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-brand-400/25 blur-3xl" />
        <CardContent className="relative p-6 sm:p-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/90 px-2.5 py-0.5 text-xs font-semibold text-amber-950">
                  <Sparkles className="size-3" /> {update.kicker}
                </span>
                <Badge variant="secondary" className="border border-white/15 bg-white/10 text-white">
                  v{update.versionLabel}
                </Badge>
                <span className="flex items-center gap-1 text-xs text-white/60">
                  <CalendarDays className="size-3.5" /> {update.releasedAt}
                </span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{update.title}</h2>
              <p className="text-base text-white/80">{update.subtitle}</p>
              <p className="text-sm leading-relaxed text-white/60">{update.summary}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  className="bg-white text-brand-900 shadow-md hover:bg-white/90"
                  disabled={!version}
                  onClick={() => version && onUseVersion(version)}
                >
                  <Layers className="size-4" /> 用此版本创建实例
                </Button>
                <Button
                  variant="secondary"
                  className="border border-white/15 bg-white/10 text-white hover:bg-white/20"
                  onClick={scrollToChecklist}
                >
                  查看还原清单 <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>

            <div className="w-full shrink-0 rounded-xl border border-white/15 bg-black/25 p-5 backdrop-blur-sm lg:w-64">
              <p className="text-xs text-white/60">综合还原度</p>
              <p className="mt-1 text-4xl font-bold">{stats.progress}%</p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-300 to-emerald-300"
                  style={{ width: `${stats.progress}%` }}
                />
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div>
                  <dt className="text-[11px] text-white/50">已还原</dt>
                  <dd className="text-sm font-semibold">{stats.done}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-white/50">测试中</dt>
                  <dd className="text-sm font-semibold">{stats.beta}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-white/50">计划中</dt>
                  <dd className="text-sm font-semibold">{stats.planned}</dd>
                </div>
              </dl>
              <p className="mt-3 border-t border-white/10 pt-3 text-[11px] leading-relaxed text-white/50">
                共 {stats.total} 项 · {stats.sections} 大模块
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 更新亮点 */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="size-5 text-primary" />
          <h2 className="text-lg font-semibold">本次更新亮点</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {update.highlights.map((h, idx) => (
            <Card key={h.title}>
              <CardContent className="p-5">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/10 font-mono text-xs font-semibold text-primary">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 font-semibold">{h.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{h.detail}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 还原清单 */}
      <section id="restoration-checklist" className="scroll-mt-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">还原清单</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              逐项列出本次工程覆盖的基础体验，以及当前还原状态。
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => {
              const count = f.key === 'all' ? stats.total : stats[f.key];
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={cn(
                    'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground',
                  )}
                >
                  {f.label} {count}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          {update.sections.map((section) => {
            const Icon = SECTION_ICONS[section.id];
            const visibleItems = section.items.filter((i) => filter === 'all' || i.status === filter);
            if (visibleItems.length === 0) return null;
            const doneCount = section.items.filter((i) => i.status === 'done').length;
            return (
              <Card key={section.id}>
                <CardHeader className="flex-row items-start justify-between gap-4 space-y-0 pb-3">
                  <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{section.title}</CardTitle>
                      <CardDescription className="mt-1">{section.summary}</CardDescription>
                    </div>
                  </div>
                  <Badge variant="secondary" className="shrink-0">
                    {doneCount}/{section.items.length}
                  </Badge>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="divide-y divide-border overflow-hidden rounded-lg border bg-muted/20">
                    {visibleItems.map((item) => {
                      const StatusIcon = STATUS_ICONS[item.status];
                      const meta = STATUS_META[item.status];
                      return (
                        <li key={item.title} className="flex items-start gap-3 px-4 py-3">
                          <StatusIcon className={cn('mt-0.5 size-4 shrink-0', STATUS_ICON_CLASS[item.status])} />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-medium">{item.title}</p>
                              <Badge
                                variant={meta.badge}
                                className={item.status === 'planned' ? 'text-muted-foreground' : undefined}
                              >
                                {meta.label}
                              </Badge>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 已知问题与升级说明 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <AlertTriangle className="size-4 text-amber-500" /> 已知问题与后续计划
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ul className="space-y-2 text-sm text-muted-foreground">
            {update.knownIssues.map((issue) => (
              <li key={issue} className="flex gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-500" />
                <span>{issue}</span>
              </li>
            ))}
          </ul>
          <div className="rounded-lg border bg-muted/30 p-3 text-xs leading-relaxed text-muted-foreground">
            {update.upgradeNote}
          </div>
        </CardContent>
      </Card>

      {/* 底部行动号召 */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold">在 2.0.0 中体验还原后的基础世界</p>
            <p className="mt-1 text-sm text-muted-foreground">
              创建实例时会自动预选 2.0.0 版本，已有实例可随时在编辑中切换。
            </p>
          </div>
          <Button className="shrink-0" disabled={!version} onClick={() => version && onUseVersion(version)}>
            <Layers className="size-4" /> 用此版本创建实例
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
