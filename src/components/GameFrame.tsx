import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AlertTriangle, ExternalLink, Loader2, RotateCw } from 'lucide-react';
import { gameFrameRef, installBridge } from '@/lib/bridge';
import { buildSrcdoc, fallbackUrl, fetchOnlineHtml, resolveGameBaseHref } from '@/lib/launch';
import { assetKey, getAsset, getOnlineCache, setOnlineCache } from '@/lib/storage';
import type { GameSource, Instance } from '@/lib/types';
import { Button } from '@/components/ui/button';

interface GameFrameProps {
  instance: Instance;
  source: GameSource;
  /** 该实例启用的插件 id → 源码 映射 */
  pluginSources: Record<string, string>;
  onLog: (level: 'info' | 'warn' | 'error' | 'success', message: string, detail?: unknown) => void;
  onExit: () => void;
}

export interface GameFrameHandle {
  /** 用当前 srcdoc/外链在新标签页沉浸打开（iPhone Safari 元素全屏不可用时的兜底） */
  openStandalone: () => void;
  /** 重新准备并加载游戏 */
  reload: () => void;
}

interface LaunchResult {
  src?: string;
  srcdoc?: string;
}

/**
 * 游戏 iframe 容器。
 * 负责：按来源加载游戏 HTML → 注入 bootstrap → 挂 postMessage 监听 → 提供退出/重试/外置控制。
 */
export const GameFrame = forwardRef<GameFrameHandle, GameFrameProps>(function GameFrame(
  { instance, source, pluginSources, onLog, onExit },
  ref,
) {
  const [result, setResult] = useState<LaunchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const resultRef = useRef<LaunchResult | null>(null);
  const onLogRef = useRef(onLog);
  onLogRef.current = onLog;
  resultRef.current = result;

  // 在线来源：游戏资源目录的绝对 URL，修正 srcdoc 下相对路径错位（白屏根因）
  const baseHref = useMemo(
    () => (source.mode === 'online' ? resolveGameBaseHref(source.onlineUrl) : undefined),
    [source.mode, source.onlineUrl],
  );

  const prepare = useCallback(async () => {
    setError(null);
    setResult(null);
    setLoaded(false);
    setSlow(false);
    try {
      let html: string | null = null;
      if (source.mode === 'local') {
        html = await getAsset(assetKey.localGame());
        if (!html) {
          setError('本地游戏 HTML 未找到，请在设置中重新导入');
          return;
        }
      } else {
        // 在线模式：优先用缓存秒开，后台静默刷新
        const cached = await getOnlineCache(source.onlineUrl).catch(() => null);
        const fresh = cached && Date.now() - cached.cachedAt < 24 * 60 * 60 * 1000;
        if (fresh) {
          html = cached.html;
          onLogRef.current('info', '使用已缓存的游戏（后台检查更新）');
          // 后台刷新，不阻塞启动
          void fetchOnlineHtml(source.onlineUrl)
            .then((text) => setOnlineCache(source.onlineUrl, text))
            .catch(() => {});
        } else {
          try {
            html = await fetchOnlineHtml(source.onlineUrl);
            await setOnlineCache(source.onlineUrl, html).catch(() => {});
          } catch (e) {
            if (cached) {
              // 网络失败但有旧缓存：仍用缓存启动
              html = cached.html;
              onLogRef.current('warn', '网络不可用，使用离线缓存启动');
            } else {
              // 无缓存：降级为直接外链（无存档隔离）
              onLogRef.current('warn', `在线注入失败，降级为直接启动：${e instanceof Error ? e.message : e}`);
              setResult({ src: fallbackUrl(source, instance) });
              return;
            }
          }
        }
      }

      // 把插件源码挂到 iframe 全局，供 bootstrap 注入时读取
      const withPlugins = injectPluginSources(html, pluginSources);
      setResult({ srcdoc: buildSrcdoc(withPlugins, instance, baseHref) });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [source, instance, pluginSources, baseHref]);

  useEffect(() => {
    void prepare();
  }, [prepare]);

  // 安装命令桥（双向通信）
  useEffect(() => {
    return installBridge();
  }, []);

  // 慢加载提示：结果已就绪但 iframe 文档迟迟未 load
  useEffect(() => {
    if (!result) return;
    const timer = window.setTimeout(() => setSlow(true), 9000);
    return () => window.clearTimeout(timer);
  }, [result]);

  const openStandalone = useCallback(() => {
    const current = resultRef.current;
    try {
      if (current?.srcdoc) {
        const blob = new Blob([current.srcdoc], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const win = window.open(url, '_blank', 'noopener');
        // 新标签加载后再延迟回收，避免提前撤销
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
        if (!win) onLogRef.current('warn', '浏览器拦截了新标签页，请允许弹出窗口');
      } else if (current?.src) {
        window.open(current.src, '_blank', 'noopener');
      } else {
        onLogRef.current('warn', '游戏尚未准备好，请稍候再试');
      }
    } catch (e) {
      onLogRef.current('error', `无法在新标签页打开：${e instanceof Error ? e.message : e}`);
    }
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      openStandalone,
      reload: () => void prepare(),
    }),
    [openStandalone, prepare],
  );

  if (error) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-5 bg-zinc-950 p-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-destructive/15 text-destructive">
          <AlertTriangle className="size-7" />
        </span>
        <div className="max-w-md space-y-1.5">
          <p className="text-base font-semibold text-white">游戏启动失败</p>
          <p className="max-h-40 select-text overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-white/5 p-3 font-mono text-xs leading-5 text-red-300 scroll-touch">
            {error}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Button onClick={() => void prepare()}>
            <RotateCw className="size-4" /> 重试
          </Button>
          <Button
            variant="outline"
            className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
            onClick={openStandalone}
          >
            <ExternalLink className="size-4" /> 新标签页打开
          </Button>
          <button
            onClick={onExit}
            className="ml-1 text-sm text-white/70 underline underline-offset-4 transition-colors hover:text-white"
          >
            返回启动器
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full bg-black">
      <iframe
        ref={(el) => {
          iframeRef.current = el;
          gameFrameRef.current = el;
        }}
        title="Minecraft Web"
        src={result?.src}
        srcDoc={result?.srcdoc}
        onLoad={() => setLoaded(true)}
        className="h-full w-full border-0 bg-black"
        allow="fullscreen; gamepad; autoplay; clipboard-write"
        allowFullScreen
        sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-downloads allow-modals"
      />
      {(!result || !loaded) && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-zinc-950/95 px-6 text-center text-white">
          <Loader2 className="size-9 animate-spin text-primary" />
          <div className="space-y-1">
            <p className="text-sm font-medium">正在准备游戏…</p>
            <p className="text-xs text-white/55">首次加载需下载并解析游戏资源，请稍候</p>
          </div>
          {slow && result && (
            <div className="animate-fade-in flex flex-col items-center gap-2.5">
              <p className="text-xs text-amber-300/90">加载时间较长，可能是网络较慢或资源被拦截</p>
              <Button
                variant="outline"
                size="sm"
                className="h-9 border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white sm:h-8"
                onClick={openStandalone}
              >
                <ExternalLink className="size-4" /> 在新标签页打开
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

/**
 * 把插件源码以 window.__launcherPluginSource 形式注入到 HTML 头部，
 * bootstrap 的插件加载逻辑会读取它。
 */
function injectPluginSources(html: string, sources: Record<string, string>): string {
  const entries = Object.entries(sources);
  if (entries.length === 0) return html;
  const script = `<script>window.__launcherPluginSource=${JSON.stringify(sources)};<\/script>`;
  const headMatch = html.match(/<head[^>]*>/i);
  if (headMatch) {
    const idx = headMatch.index! + headMatch[0].length;
    return html.slice(0, idx) + '\n' + script + '\n' + html.slice(idx);
  }
  return script + '\n' + html;
}
