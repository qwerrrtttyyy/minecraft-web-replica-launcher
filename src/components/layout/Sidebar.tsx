import { Boxes, Folder, Info, Layers, Puzzle, Settings, Wrench, X } from 'lucide-react';
import { useEffect } from 'react';
import { cn } from '@/lib/utils';

export type ViewKey = 'library' | 'instances' | 'plugins' | 'dev' | 'settings';

interface SidebarProps {
  view: ViewKey;
  onViewChange: (v: ViewKey) => void;
  /** 移动端抽屉是否展开（lg 以上忽略，始终常驻） */
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const NAV: { key: ViewKey; label: string; icon: typeof Layers }[] = [
  { key: 'library', label: '游戏库', icon: Layers },
  { key: 'instances', label: '实例', icon: Folder },
  { key: 'plugins', label: '插件', icon: Puzzle },
  { key: 'dev', label: '开发者', icon: Wrench },
  { key: 'settings', label: '设置', icon: Settings },
];

function Brand() {
  return (
    <div className="flex min-w-0 items-center gap-2.5 px-1">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-white shadow-md">
        <Boxes className="size-5" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold leading-tight">MC Web</p>
        <p className="truncate text-[10px] leading-tight text-muted-foreground">启动器 v0.1</p>
      </div>
    </div>
  );
}

function NavList({
  view,
  onViewChange,
  onNavigate,
}: {
  view: ViewKey;
  onViewChange: (v: ViewKey) => void;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-1 flex-col gap-1">
      {NAV.map((item) => {
        const Icon = item.icon;
        const active = view === item.key;
        return (
          <button
            key={item.key}
            onClick={() => {
              onViewChange(item.key);
              onNavigate?.();
            }}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors lg:min-h-0 lg:py-2.5',
              active
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground active:bg-accent',
            )}
          >
            <Icon className="size-5 shrink-0" />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function SideFooterNote() {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
      <Info className="size-4 shrink-0" />
      <span>非官方复刻启动器</span>
    </div>
  );
}

export function Sidebar({ view, onViewChange, mobileOpen, onMobileClose }: SidebarProps) {
  // 抽屉打开时：Esc 关闭 + 锁定背景滚动
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onMobileClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen, onMobileClose]);

  return (
    <>
      {/* 桌面 / 平板横屏：lg 及以上常驻完整导航；手机端改为抽屉，把宽度还给内容 */}
      <aside className="hidden w-60 shrink-0 flex-col gap-2 border-r border-sidebar-border bg-sidebar px-3 py-4 lg:flex">
        <div className="mb-4">
          <Brand />
        </div>
        <NavList view={view} onViewChange={onViewChange} />
        <SideFooterNote />
      </aside>

      {/* 移动端抽屉 */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="mc-overlay absolute inset-0 bg-black/60 backdrop-blur-sm"
            data-state="open"
            onClick={onMobileClose}
            aria-hidden
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="主导航"
            data-state="open"
            className="mc-drawer pl-safe pr-safe absolute inset-y-0 left-0 flex w-[min(82vw,19rem)] flex-col gap-2 border-r border-sidebar-border bg-sidebar pb-safe pt-[max(0.75rem,env(safe-area-inset-top))] shadow-2xl"
          >
            <div className="mb-2 flex items-center justify-between gap-2 px-1">
              <Brand />
              <button
                type="button"
                onClick={onMobileClose}
                aria-label="关闭导航"
                className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-5" />
              </button>
            </div>
            <NavList view={view} onViewChange={onViewChange} onNavigate={onMobileClose} />
            <SideFooterNote />
          </aside>
        </div>
      )}
    </>
  );
}
