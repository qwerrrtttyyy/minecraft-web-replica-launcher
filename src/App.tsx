import { ArrowLeft, ExternalLink, Maximize2, Minimize2, Play, Square } from 'lucide-react';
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

export default function App() {
  const api = useLauncher();
  const [view, setView] = useState<ViewKey>('library');
  const [navOpen, setNavOpen] = useState(false);
  const [presetVersionId, setPresetVersionId] = useState<string | undefined>();
  const [runningInstance, setRunningInstance] = useState<Instance | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [runPanel, setRunPanel] = useState<'game' | 'dev'>('game');
  const [pluginSources, setPluginSources] = useState<Record<string, string>>({});
  const stageRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const gameFrameRef = useRef<GameFrameHandle>(null);

  const { activeInstance } = api;
  // iPhone Safari 不支持任意元素 Fullscreen API：此时全屏按钮直接退化为新标签页沉浸式打开
  const fullscreenSupported = typeof document !== 'undefined' && document.fullscreenEnabled;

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
    return () => { cancelled = true; };
  }, [activeInstance?.pluginIds]);

  // 同步浏览器原生全屏状态（Esc / 系统手势退出时图标也要复位）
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
    setRunningInstance(inst);
  };

  const handleUseVersion = (v: GameVersion) => {
    setPresetVersionId(v.id);
    setView('instances');
  };

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      // 全屏只作用于游戏画面容器：隐藏启动器顶栏，让游戏（尤其手机横屏矮视口）占满整屏
      setRunPanel('game');
      const target = surfaceRef.current ?? stageRef.current;
      if (target?.requestFullscreen) {
        await target.requestFullscreen();
      } else {
        // iPhone Safari 不支持任意元素全屏：退化为新标签页沉浸式打开
        gameFrameRef.current?.openStandalone();
      }
    } catch {
      // 全屏请求被拒绝（如权限限制）时，退化为新标签页打开
      gameFrameRef.current?.openStandalone();
    }
  }, []);

  // 游戏运行中：全屏视图，可在「游戏 / 开发者」间切换（iframe 常驻保持游戏运行）
  if (runningInstance) {
    return (
      <div ref={stageRef} className="flex h-full w-full flex-col bg-black">
        <div className="flex min-h-12 shrink-0 items-center justify-between gap-1.5 bg-zinc-900 pb-1.5 pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.375rem,env(safe-area-inset-right))] pt-[max(0.375rem,env(safe-area-inset-top))] text-white sm:gap-2 sm:px-3 sm:py-0 sm:pt-0">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-9 px-2.5 text-white hover:bg-white/10 hover:text-white sm:h-8 sm:px-3"
              onClick={() => setRunningInstance(null)}
            >
              <ArrowLeft className="size-4" />
              <span className="max-[360px]:hidden">退出</span>
            </Button>
            <div className="flex rounded-lg bg-white/10 p-0.5">
              {(['game', 'dev'] as const).map((k) => (
                <button
                  key={k}
                  onClick={() => setRunPanel(k)}
                  aria-pressed={runPanel === k}
                  className={`min-h-8 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    runPanel === k ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {k === 'game' ? '游戏' : '开发者'}
                </button>
              ))}
            </div>
            <span className="hidden truncate text-white/60 md:inline">{runningInstance.name}</span>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            {fullscreenSupported ? (
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/10 hover:text-white"
                title={isFullscreen ? '退出全屏' : '全屏'}
                aria-label={isFullscreen ? '退出全屏' : '全屏'}
                onClick={() => void toggleFullscreen()}
              >
                {isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/10 hover:text-white"
                title="在新标签页打开（沉浸式）"
                aria-label="在新标签页打开（沉浸式）"
                onClick={() => gameFrameRef.current?.openStandalone()}
              >
                <ExternalLink className="size-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="hidden text-white hover:bg-white/10 hover:text-white sm:inline-flex"
              title="在新标签页打开"
              aria-label="在新标签页打开"
              onClick={() => gameFrameRef.current?.openStandalone()}
            >
              <ExternalLink className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-red-400 hover:bg-white/10 hover:text-red-300"
              title="停止并返回"
              aria-label="停止并返回"
              onClick={() => setRunningInstance(null)}
            >
              <Square className="size-4" />
            </Button>
          </div>
        </div>
        <div ref={surfaceRef} className="game-surface relative min-h-0 flex-1 overflow-hidden bg-black">
          {/* iframe 常驻挂载：切到开发者面板时游戏继续运行 */}
          <div className={runPanel === 'game' ? 'h-full w-full' : 'h-0 w-0 overflow-hidden'}>
            <GameFrame
              ref={gameFrameRef}
              instance={runningInstance}
              source={api.state.config.gameSource}
              pluginSources={pluginSources}
              onLog={api.log}
              onExit={() => setRunningInstance(null)}
            />
          </div>
          {runPanel === 'dev' && (
            <div className="h-full overflow-y-auto overscroll-contain bg-background px-4 py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-6">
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
        <main className={`flex-1 overflow-y-auto overscroll-contain ${navOpen ? 'overflow-hidden' : ''}`}>
          <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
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

        {/* 底部启动栏：移动端紧凑化并避让 Home 指示条 */}
        <footer className="flex shrink-0 items-center gap-3 border-t border-border bg-card/90 px-3 pb-safe-min pt-2.5 backdrop-blur sm:gap-4 sm:px-6 sm:py-3">
          <div className="min-w-0 flex-1">
            {activeInstance ? (
              <>
                <p className="truncate text-sm font-medium leading-tight">{activeInstance.name}</p>
                <p className="mt-0.5 truncate text-[11px] leading-tight text-muted-foreground sm:text-xs">
                  {activeInstance.mode === 'survival' ? '生存' : '创造'} · {activeInstance.saveKey}
                </p>
              </>
            ) : (
              <p className="truncate text-sm text-muted-foreground">请先创建一个实例</p>
            )}
          </div>
          <Button
            variant="play"
            size="lg"
            disabled={!activeInstance}
            onClick={() => activeInstance && handlePlay(activeInstance)}
            className="shrink-0 px-7 sm:h-12 sm:px-10"
          >
            <Play className="size-5 fill-current" /> 游玩
          </Button>
        </footer>
      </div>
    </div>
  );
}
