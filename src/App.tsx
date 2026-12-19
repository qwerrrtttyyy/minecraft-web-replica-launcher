import { ArrowLeft, Maximize2, Minimize2, Play, Square } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { GameFrame, type GameFrameHandle } from '@/components/GameFrame';
import { Sidebar, type ViewKey } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { DevView } from '@/components/views/DevView';
import { InstancesView } from '@/components/views/InstancesView';
import { LibraryView } from '@/components/views/LibraryView';
import { PluginsView } from '@/components/views/PluginsView';
import { SettingsView } from '@/components/views/SettingsView';
import { Button } from '@/components/ui/button';
import { useLauncher } from '@/hooks/useLauncher';
import { assetKey, getAsset } from '@/lib/storage';
import type { GameVersion, Instance } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function App() {
  const api = useLauncher();
  const [view, setView] = useState<ViewKey>('library');
  const [presetVersionId, setPresetVersionId] = useState<string | undefined>();
  const [runningInstance, setRunningInstance] = useState<Instance | null>(null);
  const [runPanel, setRunPanel] = useState<'game' | 'dev'>('game');
  const [pluginSources, setPluginSources] = useState<Record<string, string>>({});
  const [navOpen, setNavOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const surfaceRef = useRef<HTMLDivElement>(null);
  const frameHandleRef = useRef<GameFrameHandle>(null);
  const fullscreenSupported =
    typeof document !== 'undefined' && typeof document.documentElement.requestFullscreen === 'function';

  const { activeInstance } = api;

  // 预加载当前实例启用插件的源码
  useEffect(() => {
    if (!activeInstance || activeInstance.pluginIds.length === 0) {
      setPluginSources({});
      return;
    }
    let cancelled = false;
    void (async () => {
      const sources: Record<string, string> = {};
      for (const id of activeInstance.pluginIds) {
        const src = await getAsset(assetKey.plugin(id));
        if (src) sources[id] = src;
      }
      if (!cancelled) setPluginSources(sources);
    })();
    return () => {
      cancelled = true;
    };
  }, [activeInstance?.pluginIds]);

  // 同步原生全屏状态（Esc / 系统手势退出时图标能正确还原）
  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const handlePlay = (inst: Instance) => {
    api.setActiveInstance(inst.id);
    api.touchPlayed(inst.id);
    api.log('info', `启动实例「${inst.name}」…`);
    setRunPanel('game');
    setNavOpen(false);
    setRunningInstance(inst);
  };

  const handleUseVersion = (v: GameVersion) => {
    setPresetVersionId(v.id);
    setView('instances');
    setNavOpen(false);
  };

  const toggleFullscreen = useCallback(async () => {
    // 已在原生全屏：退出
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        /* 忽略退出异常 */
      }
      return;
    }
    setRunPanel('game');
    // 优先让“游戏画面容器”进入原生全屏（不含启动器顶栏）
    const el = surfaceRef.current;
    if (el && document.fullscreenEnabled) {
      try {
        await el.requestFullscreen();
        return;
      } catch {
        /* 落到新标签兜底 */
      }
    }
    // iPhone Safari 等不支持元素全屏：用 Blob 新标签沉浸打开
    frameHandleRef.current?.openStandalone();
  }, []);

  // 游戏运行中：全屏视图，可在「游戏 / 开发者」间切换（iframe 常驻保持游戏运行）
  if (runningInstance) {
    return (
      <div className="flex h-full w-full flex-col overflow-hidden bg-black">
        <div className="flex min-h-12 shrink-0 items-center justify-between gap-2 bg-zinc-900/95 pb-1.5 pl-[max(0.5rem,var(--safe-left))] pr-[max(0.5rem,var(--safe-right))] pt-[max(0.375rem,var(--safe-top))] text-white sm:pb-2 sm:pt-[max(0.5rem,var(--safe-top))]">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setRunningInstance(null)}
              aria-label="退出游戏并返回启动器"
              className="press-flat flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3"
            >
              <ArrowLeft className="size-5" />
              <span className="hidden min-[400px]:inline">退出</span>
            </button>
            <div className="flex rounded-lg bg-white/10 p-0.5" role="tablist" aria-label="运行面板">
              {(['game', 'dev'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={runPanel === k}
                  onClick={() => setRunPanel(k)}
                  className={cn(
                    'min-h-9 rounded-md px-3 text-xs font-medium transition-all duration-150 ease-out active:scale-95 sm:px-3.5',
                    runPanel === k ? 'bg-white/20 text-white shadow-sm' : 'text-white/60 hover:text-white',
                  )}
                >
                  {k === 'game' ? '游戏' : '开发者'}
                </button>
              ))}
            </div>
            <span className="ml-1 hidden min-w-0 flex-1 truncate text-xs text-white/55 md:inline">
              {runningInstance.name}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              title={isFullscreen ? '退出全屏' : fullscreenSupported ? '全屏游戏画面' : '新标签页沉浸打开'}
              aria-label={isFullscreen ? '退出全屏' : '全屏游戏画面'}
              className="press-flat flex size-10 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-9"
            >
              {isFullscreen ? <Minimize2 className="size-[18px]" /> : <Maximize2 className="size-[18px]" />}
            </button>
            <button
              type="button"
              onClick={() => setRunningInstance(null)}
              title="停止并返回"
              aria-label="停止游戏并返回"
              className="press-flat flex size-10 items-center justify-center rounded-lg text-red-400 transition-colors hover:bg-white/10 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-9"
            >
              <Square className="size-4" />
            </button>
          </div>
        </div>

        <div className="relative min-h-0 flex-1">
          {/* iframe 常驻挂载：切到开发者面板时游戏继续运行 */}
          <div
            ref={surfaceRef}
            className="game-surface relative h-full w-full min-h-0 overflow-hidden bg-black"
          >
            <div className={runPanel === 'game' ? 'h-full w-full' : 'h-0 w-0 overflow-hidden'}>
              <GameFrame
                ref={frameHandleRef}
                instance={runningInstance}
                source={api.state.config.gameSource}
                pluginSources={pluginSources}
                onLog={api.log}
                onExit={() => setRunningInstance(null)}
              />
            </div>
          </div>

          {runPanel === 'dev' && (
            <div className="scroll-touch absolute inset-0 z-10 overscroll-contain overflow-y-auto bg-background px-4 py-5 pb-[max(1.5rem,var(--safe-bottom))] sm:px-6">
              <DevView
                activeInstance={runningInstance}
                gameRunning
                logs={api.logs}
                onLog={api.log}
                onUpdateInstance={api.updateInstance}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  // 启动器主界面
  return (
    <div className="flex h-full w-full overflow-hidden bg-background">
      <Sidebar
        view={view}
        onViewChange={setView}
        mobileOpen={navOpen}
        onMobileClose={() => setNavOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          account={api.state.config.account}
          onOpenSettings={() => setView('settings')}
          onOpenNav={() => setNavOpen(true)}
        />
        <main className="scroll-touch min-h-0 flex-1 overscroll-contain overflow-y-auto">
          <div key={view} className="animate-view-in mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
            {view === 'library' && <LibraryView onUseVersion={handleUseVersion} />}
            {view === 'instances' && (
              <InstancesView
                api={api}
                onPlay={handlePlay}
                presetVersionId={presetVersionId}
                onPresetConsumed={() => setPresetVersionId(undefined)}
              />
            )}
            {view === 'plugins' && (
              <PluginsView
                api={api}
                activeInstance={activeInstance}
                gameRunning={false}
                onRegisterSource={(id, source) => setPluginSources((s) => ({ ...s, [id]: source }))}
              />
            )}
            {view === 'dev' && (
              <DevView
                activeInstance={activeInstance}
                gameRunning={false}
                logs={api.logs}
                onLog={api.log}
                onUpdateInstance={api.updateInstance}
              />
            )}
            {view === 'settings' && (
              <SettingsView api={api} activeInstance={activeInstance} logs={api.logs} />
            )}
          </div>
        </main>

        {/* 底部启动栏：safe-area 适配 Home 指示条与横屏刘海 */}
        <footer className="shrink-0 border-t border-border bg-card/90 pb-[max(0.625rem,var(--safe-bottom))] pl-[max(1rem,var(--safe-left))] pr-[max(1rem,var(--safe-right))] pt-2.5 backdrop-blur sm:pb-3 sm:pl-6 sm:pr-6 sm:pt-3">
          <div className="mx-auto flex max-w-6xl items-center gap-3 sm:gap-4">
            <div className="min-w-0 flex-1">
              {activeInstance ? (
                <>
                  <p className="truncate text-sm font-medium">{activeInstance.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {activeInstance.mode === 'survival' ? '生存' : '创造'} · {activeInstance.saveKey}
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">请先创建一个实例</p>
              )}
            </div>
            <Button
              variant="play"
              size="play"
              disabled={!activeInstance}
              onClick={() => activeInstance && handlePlay(activeInstance)}
              className="shrink-0"
            >
              <Play className="size-5 fill-current" /> 游玩
            </Button>
          </div>
        </footer>
      </div>
    </div>
  );
}
