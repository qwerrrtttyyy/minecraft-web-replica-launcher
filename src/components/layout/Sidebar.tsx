import { Boxes, Folder, Info, Layers, Puzzle, Settings, Wrench, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export type ViewKey = 'library' | 'instances' | 'plugins' | 'dev' | 'settings';

interface SidebarProps {
  view: ViewKey;
  onViewChange: (v: ViewKey) => void;
  /** 移动端抽屉是否打开（lg 以上始终常驻侧栏，不受此状态影响） */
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
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-white shadow-md shadow-brand-900/20">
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
  onNavigate,
}: {
  view: ViewKey;
  onNavigate: (key: ViewKey) => void;
}) {
  return (
    <nav className="flex flex-1 flex-col gap-1" aria-label="主导航">
      {NAV.map((item) => {
        const Icon = item.icon;
        const active = view === item.key;
        return (
          <button
            key={item.key}
            type="button"
            title={item.label}
            aria-current={active ? 'page' : undefined}
            onClick={() => onNavigate(item.key)}
            className={cn(
              'press-flat flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium lg:min-h-0 lg:py-2.5',
              active
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground',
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

function SidebarFootnote() {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
      <Info className="size-4 shrink-0" />
      <span className="leading-4">非官方复刻启动器</span>
    </div>
  );
}

export function Sidebar({ view, onViewChange, mobileOpen, onMobileClose }: SidebarProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  // 抽屉打开时：Esc 关闭、锁定背景滚动、焦点移入并在关闭后归还
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onMobileClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const prevActive = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 80);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      prevActive?.focus?.();
    };
  }, [mobileOpen, onMobileClose]);

  return (
    <>
      {/* 桌面 / 大屏：常驻完整侧栏 */}
      <aside className="hidden w-60 shrink-0 flex-col gap-2 border-r border-sidebar-border bg-sidebar px-3 py-5 lg:flex">
        <div className="mb-4 px-1">
          <Brand />
        </div>
        <NavList view={view} onNavigate={onViewChange} />
        <SidebarFootnote />
      </aside>

      {/* 移动端 / 平板：左侧抽屉 */}
      {mobileOpen && (
        <div className="lg:hidden">
          <div
            className="mc-overlay animate-fade-in fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px]"
            onClick={onMobileClose}
            aria-hidden
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="导航菜单"
            className="mc-drawer fixed inset-y-0 left-0 z-50 flex w-[min(82vw,19rem)] flex-col gap-2 border-r border-sidebar-border bg-sidebar pb-[max(1rem,var(--safe-bottom))] pl-[max(0.75rem,var(--safe-left))] pr-3 pt-[max(0.75rem,var(--safe-top))] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2 py-1 pr-1">
              <Brand />
              <button
                ref={closeRef}
                type="button"
                onClick={onMobileClose}
                aria-label="关闭导航菜单"
                className="flex size-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-5" />
              </button>
            </div>
            <NavList
              view={view}
              onNavigate={(key) => {
                onViewChange(key);
                onMobileClose();
              }}
            />
            <SidebarFootnote />
          </div>
        </div>
      )}
    </>
  );
}
