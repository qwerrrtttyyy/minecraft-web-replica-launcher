import {
  Download,
  FileJson,
  FolderOpen,
  Globe,
  HardDrive,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/feedback';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { assetKey, deleteAsset, putAsset } from '@/lib/storage';
import { DEFAULT_ONLINE_URL } from '@/lib/defaults';
import type { ConsoleEntry, Instance, ThemeMode } from '@/lib/types';
import { formatTime } from '@/lib/utils';
import type { LauncherApi } from '@/hooks/useLauncher';

interface SettingsViewProps {
  api: LauncherApi;
  activeInstance: Instance | null;
  logs: ConsoleEntry[];
}

/** 校验并规范化游戏地址：仅允许 http(s)，目录型地址补末尾斜杠 */
function validateGameUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const value = raw.trim();
  if (!value) return { ok: false, error: '游戏地址不能为空' };
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, error: '地址格式不正确，需以 http:// 或 https:// 开头' };
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { ok: false, error: '仅支持 http 或 https 协议' };
  }
  const lastSegment = url.pathname.split('/').pop() ?? '';
  if (!url.pathname.endsWith('/') && !lastSegment.includes('.')) {
    url.pathname = `${url.pathname}/`;
  }
  return { ok: true, url: url.href };
}

export function SettingsView({ api, activeInstance, logs }: SettingsViewProps) {
  const toast = useToast();
  const localFileRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const logScrollRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);

  const { config } = api.state;
  const [nickname, setNickname] = useState(config.account.nickname);
  const [onlineUrl, setOnlineUrl] = useState(config.gameSource.onlineUrl);
  const [urlError, setUrlError] = useState<string | null>(null);

  // 日志更新时，仅当用户当前贴底才自动跟随滚动；用户上翻查看历史时不强制跳底
  useEffect(() => {
    const el = logScrollRef.current;
    if (el && stickToBottomRef.current) el.scrollTop = el.scrollHeight;
  }, [logs]);

  const handleLogScroll = () => {
    const el = logScrollRef.current;
    if (!el) return;
    stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
  };

  const commitNickname = () => {
    const next = nickname.trim();
    const saved = config.account.nickname;
    if (!next) {
      setNickname(saved);
      toast.warning('昵称不能为空', '已恢复为原昵称');
      return;
    }
    if (next === saved) {
      setNickname(saved);
      return;
    }
    api.setNickname(next);
    setNickname(next);
    toast.success('昵称已保存', next);
  };

  const commitOnlineUrl = () => {
    const result = validateGameUrl(onlineUrl);
    if (!result.ok) {
      setUrlError(result.error);
      setOnlineUrl(config.gameSource.onlineUrl);
      toast.error('游戏地址无效', result.error);
      return;
    }
    setUrlError(null);
    if (result.url === config.gameSource.onlineUrl) {
      setOnlineUrl(result.url);
      return;
    }
    setOnlineUrl(result.url);
    api.updateConfig({ gameSource: { ...config.gameSource, onlineUrl: result.url } });
    toast.success('游戏地址已保存');
  };

  const resetOnlineUrl = () => {
    setOnlineUrl(DEFAULT_ONLINE_URL);
    setUrlError(null);
    api.updateConfig({ gameSource: { ...config.gameSource, onlineUrl: DEFAULT_ONLINE_URL } });
    toast.success('已恢复默认游戏地址');
  };

  const handleLocalFile = async (file: File) => {
    try {
      const text = await file.text();
      await putAsset(assetKey.localGame(), text);
      api.updateConfig({
        gameSource: { mode: 'local', onlineUrl: config.gameSource.onlineUrl, localFileName: file.name },
      });
      toast.success('本地游戏已导入', file.name);
    } catch (e) {
      toast.error('导入失败', e instanceof Error ? e.message : String(e));
    }
  };

  const handleImportSettings = async (file: File) => {
    if (!activeInstance) {
      toast.warning('请先选择一个实例');
      return;
    }
    try {
      const text = await file.text();
      api.updateInstance(activeInstance.id, { settingsSnapshot: text });
      toast.success('设置快照已保存', `将在启动「${activeInstance.name}」时自动应用`);
    } catch (e) {
      toast.error('读取设置文件失败', e instanceof Error ? e.message : String(e));
    }
  };

  const handleExportSettings = () => {
    if (!activeInstance?.settingsSnapshot) {
      toast.warning('该实例尚无设置快照');
      return;
    }
    try {
      const blob = new Blob([activeInstance.settingsSnapshot], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mc-launcher-settings-${activeInstance.name}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('设置快照已导出', a.download);
    } catch (e) {
      toast.error('导出失败', e instanceof Error ? e.message : String(e));
    }
  };

  const clearSnapshot = () => {
    if (!activeInstance) return;
    api.updateInstance(activeInstance.id, { settingsSnapshot: null });
    toast.success('已清除设置快照');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">设置</h1>
        <p className="mt-1 text-sm text-muted-foreground">启动器外观、游戏来源与实例设置管理。</p>
      </div>

      {/* 账户 */}
      <Card>
        <CardHeader className="flex-row items-center gap-3 space-y-0">
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white"
            style={{ backgroundColor: `hsl(${config.account.avatarHue}, 45%, 45%)` }}
          >
            {config.account.nickname.slice(0, 1).toUpperCase() || 'P'}
          </div>
          <div className="min-w-0 flex-1">
            <CardTitle className="text-base">本地账户</CardTitle>
            <CardDescription>无需登录，昵称仅在本机保存</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="max-w-xs space-y-2">
            <Label htmlFor="nickname">昵称</Label>
            <Input
              id="nickname"
              value={nickname}
              maxLength={16}
              autoComplete="off"
              onChange={(e) => setNickname(e.target.value)}
              onBlur={commitNickname}
              onKeyDown={(e) => {
                if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
              }}
            />
            <p className="text-xs text-muted-foreground">最多 16 个字符，失焦或按回车后保存。</p>
          </div>
        </CardContent>
      </Card>

      {/* 外观 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">外观</CardTitle>
          <CardDescription>主题模式</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-w-xs space-y-2">
            <Label>主题</Label>
            <Select value={config.theme} onValueChange={(v) => api.setTheme(v as ThemeMode)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="system"><span className="flex items-center gap-2"><HardDrive className="size-4" />跟随系统</span></SelectItem>
                <SelectItem value="light"><span className="flex items-center gap-2"><Sun className="size-4" />浅色</span></SelectItem>
                <SelectItem value="dark"><span className="flex items-center gap-2"><Moon className="size-4" />深色</span></SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* 游戏来源 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">游戏来源</CardTitle>
          <CardDescription>选择在线加载或本地 HTML 文件</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="max-w-xs space-y-2">
            <Label>来源模式</Label>
            <Select
              value={config.gameSource.mode}
              onValueChange={(v) => api.updateConfig({
                gameSource: { ...config.gameSource, mode: v as 'online' | 'local' },
              })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="online"><span className="flex items-center gap-2"><Globe className="size-4" />在线 URL</span></SelectItem>
                <SelectItem value="local"><span className="flex items-center gap-2"><FolderOpen className="size-4" />本地文件</span></SelectItem>
              </SelectContent>
            </Select>
          </div>

          {config.gameSource.mode === 'online' ? (
            <div className="space-y-2">
              <Label htmlFor="online-url">游戏地址</Label>
              <div className="flex gap-2">
                <Input
                  id="online-url"
                  inputMode="url"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  value={onlineUrl}
                  aria-invalid={Boolean(urlError)}
                  aria-describedby="online-url-help online-url-error"
                  className="min-w-0 flex-1"
                  onChange={(e) => {
                    setOnlineUrl(e.target.value);
                    if (urlError) setUrlError(null);
                  }}
                  onBlur={commitOnlineUrl}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  title="恢复默认地址"
                  aria-label="恢复默认地址"
                  className="shrink-0"
                  onClick={resetOnlineUrl}
                >
                  <RotateCcw className="size-4" />
                </Button>
              </div>
              {urlError ? (
                <p id="online-url-error" role="alert" className="text-xs font-medium text-destructive">{urlError}</p>
              ) : (
                <p id="online-url-help" className="text-xs leading-5 text-muted-foreground">
                  注入存档隔离需要跨域可读取该 HTML；若浏览器拦截，将自动降级为直接启动。
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <Label>本地游戏文件</Label>
              {config.gameSource.localFileName ? (
                <div className="flex items-center gap-2 rounded-lg border bg-muted/30 p-3">
                  <FileJson className="size-5 shrink-0 text-primary" />
                  <span className="min-w-0 flex-1 truncate text-sm">{config.gameSource.localFileName}</span>
                  <Badge variant="success" className="shrink-0">已加载</Badge>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">尚未导入本地 HTML 文件。</p>
              )}
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <Button variant="outline" className="w-full sm:w-auto" onClick={() => localFileRef.current?.click()}>
                  <Upload className="size-4" /> {config.gameSource.localFileName ? '更换文件' : '选择 HTML 文件'}
                </Button>
                {config.gameSource.localFileName && (
                  <Button
                    variant="outline"
                    className="w-full text-destructive hover:text-destructive sm:w-auto"
                    onClick={async () => {
                      await deleteAsset(assetKey.localGame()).catch(() => {});
                      api.updateConfig({
                        gameSource: { ...config.gameSource, localFileName: undefined },
                      });
                      toast.success('已清除本地游戏文件');
                    }}
                  >
                    <Trash2 className="size-4" /> 清除
                  </Button>
                )}
              </div>
              <input
                ref={localFileRef}
                type="file"
                accept=".html,.htm"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleLocalFile(f);
                  e.target.value = '';
                }}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* 设置快照 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">游戏设置快照</CardTitle>
          <CardDescription>
            当前实例：{activeInstance?.name ?? '无'}。启动时自动应用到游戏。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => importRef.current?.click()}
              disabled={!activeInstance}
            >
              <Upload className="size-4" /> 导入设置 JSON
            </Button>
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={handleExportSettings}
              disabled={!activeInstance?.settingsSnapshot}
            >
              <Download className="size-4" /> 导出设置
            </Button>
            <Button
              variant="outline"
              className="w-full text-destructive hover:text-destructive sm:w-auto"
              disabled={!activeInstance?.settingsSnapshot}
              onClick={clearSnapshot}
            >
              <Trash2 className="size-4" /> 清除快照
            </Button>
            <input
              ref={importRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleImportSettings(f);
                e.target.value = '';
              }}
            />
          </div>
          {activeInstance?.settingsSnapshot && (
            <p className="mt-3 text-xs text-muted-foreground">已保存快照（{activeInstance.settingsSnapshot.length} 字符）</p>
          )}
        </CardContent>
      </Card>

      {/* 诊断日志 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <CardTitle className="text-base">诊断日志</CardTitle>
              <CardDescription>来自游戏内 API 与启动器的运行信息</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-9 shrink-0 sm:h-8"
              onClick={api.clearLogs}
              disabled={logs.length === 0}
            >
              清空
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div
            ref={logScrollRef}
            onScroll={handleLogScroll}
            className="scroll-touch scrollbar-thin max-h-64 overflow-y-auto overscroll-contain rounded-lg bg-zinc-950 p-3 font-mono text-xs"
          >
            {logs.length === 0 ? (
              <p className="text-zinc-500">暂无日志。启动游戏后会显示运行状态。</p>
            ) : (
              logs.map((entry) => (
                <div key={entry.id} className="flex items-start gap-2 py-0.5">
                  <span className="shrink-0 select-none text-zinc-500">{formatTime(entry.time)}</span>
                  <span
                    className={
                      'min-w-0 flex-1 whitespace-pre-wrap break-words ' +
                      (entry.level === 'error' ? 'text-red-400'
                        : entry.level === 'warn' ? 'text-amber-400'
                          : entry.level === 'success' ? 'text-emerald-400'
                            : 'text-zinc-300')
                    }
                  >
                    [{entry.level.toUpperCase()}] {entry.message}
                  </span>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
