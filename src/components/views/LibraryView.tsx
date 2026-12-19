import { ArrowRight, Box, Clock, Layers, Megaphone, Sparkles, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getFeaturedUpdate, getUpdateByVersionId, getUpdateStats } from '@/lib/content-updates';
import { BUILTIN_VERSIONS } from '@/lib/defaults';
import type { GameVersion } from '@/lib/types';
import { cn } from '@/lib/utils';

interface LibraryViewProps {
  onUseVersion: (v: GameVersion) => void;
  onOpenUpdates: () => void;
}

export function LibraryView({ onUseVersion, onOpenUpdates }: LibraryViewProps) {
  const update = getFeaturedUpdate();
  const updateStats = getUpdateStats(update);
  const updateVersion = BUILTIN_VERSIONS.find((v) => v.id === update.versionId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">游戏库</h1>
        <p className="mt-1 text-sm text-muted-foreground">选择一个版本，创建实例开始游玩。</p>
      </div>

      {/* 内容更新横幅 */}
      <Card className="relative overflow-hidden border-brand-700/40 bg-gradient-to-br from-brand-900 via-brand-800 to-zinc-900 text-white shadow-lg">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-brand-400/25 blur-3xl" />
        <CardContent className="relative flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/90 px-2.5 py-0.5 text-xs font-semibold text-amber-950">
                <Sparkles className="size-3" /> {update.kicker}
              </span>
              <Badge variant="secondary" className="border border-white/15 bg-white/10 text-white">
                v{update.versionLabel}
              </Badge>
              <span className="text-xs text-white/60">{update.releasedAt}</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{update.title}</h2>
            <p className="text-sm leading-relaxed text-white/75">{update.subtitle}</p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-white/70">
              <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5">
                {updateStats.total} 项还原
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5">
                {updateStats.sections} 大模块
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5">
                还原度 {updateStats.progress}%
              </span>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button
              className="bg-white text-brand-900 shadow-md hover:bg-white/90"
              onClick={onOpenUpdates}
            >
              查看更新内容 <ArrowRight className="size-4" />
            </Button>
            <Button
              variant="secondary"
              className="border border-white/15 bg-white/10 text-white hover:bg-white/20"
              disabled={!updateVersion}
              onClick={() => updateVersion && onUseVersion(updateVersion)}
            >
              <Layers className="size-4" /> 用此版本创建实例
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {BUILTIN_VERSIONS.map((v) => {
          const linkedUpdate = getUpdateByVersionId(v.id);
          return (
            <Card
              key={v.id}
              className={cn(
                'group relative flex flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lg',
                linkedUpdate && 'ring-1 ring-primary/40',
              )}
            >
              <div className={`h-1.5 w-full ${v.channel === 'release' ? 'bg-brand-500' : 'bg-amber-500'}`} />
              <CardContent className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      {linkedUpdate ? <Sparkles className="size-5" /> : v.channel === 'release' ? <Box className="size-5" /> : <Sparkles className="size-5" />}
                    </div>
                    <div>
                      <h3 className="font-semibold">{v.label}</h3>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3" /> {v.releasedAt}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <Badge variant={v.channel === 'release' ? 'success' : 'warning'}>
                      {v.channel === 'release' ? '正式版' : '快照'}
                    </Badge>
                    {linkedUpdate && (
                      <Badge variant="default" className="gap-1">
                        <Megaphone className="size-3" /> 内容更新
                      </Badge>
                    )}
                  </div>
                </div>

                <p className="mt-4 min-h-10 text-sm text-muted-foreground">{v.description}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {v.tags.map((t) => (
                    <Badge key={t} variant="outline" className="gap-1">
                      <Tag className="size-3" /> {t}
                    </Badge>
                  ))}
                </div>

                <div className="mt-auto space-y-2 pt-5">
                  <Button className="w-full" onClick={() => onUseVersion(v)}>
                    <Layers className="size-4" /> 用此版本创建实例
                  </Button>
                  {linkedUpdate && (
                    <Button variant="outline" className="w-full" onClick={onOpenUpdates}>
                      <Megaphone className="size-4" /> 查看更新内容
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-dashed">
        <CardContent className="flex items-center gap-3 p-5 text-sm text-muted-foreground">
          <Sparkles className="size-5 shrink-0 text-primary" />
          <span>更多版本可通过 GitHub Releases 拉取（计划中）。当前内置版本对应在线试玩地址。</span>
        </CardContent>
      </Card>
    </div>
  );
}
