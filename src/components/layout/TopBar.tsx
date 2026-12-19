import * as DropdownMenu from '@/components/ui/dropdown-menu';
import { Boxes, ChevronDown, LogOut, Menu, Settings, UserRound } from 'lucide-react';
import type { LocalAccount } from '@/lib/types';
import { cn, hueFromString } from '@/lib/utils';

interface TopBarProps {
  account: LocalAccount;
  onOpenSettings: () => void;
  onOpenNav: () => void;
}

export function TopBar({ account, onOpenSettings, onOpenNav }: TopBarProps) {
  return (
    <header className="flex min-h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-card/80 pb-2 pl-[max(0.75rem,var(--safe-left))] pr-[max(0.75rem,var(--safe-right))] pt-[max(0.5rem,var(--safe-top))] backdrop-blur sm:min-h-16 sm:pb-0 sm:pl-6 sm:pr-6 sm:pt-0">
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onOpenNav}
          aria-label="打开导航菜单"
          className="press-flat -ml-1 flex size-10 shrink-0 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <Menu className="size-5" />
        </button>
        <div className="flex min-w-0 items-center gap-2 lg:hidden">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-700 text-white shadow-sm">
            <Boxes className="size-4" />
          </div>
          <span className="truncate text-sm font-bold tracking-tight">MC Web</span>
        </div>
        <span className="hidden text-sm font-medium text-muted-foreground lg:inline">
          Minecraft Web Replica
        </span>
      </div>

      <DropdownMenu.DropdownMenu>
        <DropdownMenu.DropdownMenuTrigger asChild>
          <button
            type="button"
            className={cn(
              'press-flat flex min-h-10 items-center gap-2 rounded-lg px-1.5 py-1 text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-2',
            )}
          >
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white sm:size-7"
              style={{ backgroundColor: `hsl(${account.avatarHue || hueFromString(account.nickname)}, 45%, 45%)` }}
            >
              {account.nickname.slice(0, 1).toUpperCase() || 'P'}
            </span>
            <span className="max-w-[6.5rem] truncate font-medium sm:max-w-32">{account.nickname}</span>
            <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
          </button>
        </DropdownMenu.DropdownMenuTrigger>
        <DropdownMenu.DropdownMenuContent align="end">
          <DropdownMenu.DropdownMenuLabel>本地账户</DropdownMenu.DropdownMenuLabel>
          <DropdownMenu.DropdownMenuSeparator />
          <DropdownMenu.DropdownMenuItem onSelect={onOpenSettings}>
            <UserRound /> 账户设置
          </DropdownMenu.DropdownMenuItem>
          <DropdownMenu.DropdownMenuItem onSelect={onOpenSettings}>
            <Settings /> 启动器设置
          </DropdownMenu.DropdownMenuItem>
          <DropdownMenu.DropdownMenuSeparator />
          <DropdownMenu.DropdownMenuItem disabled>
            <LogOut /> 退出（无需登录）
          </DropdownMenu.DropdownMenuItem>
        </DropdownMenu.DropdownMenuContent>
      </DropdownMenu.DropdownMenu>
    </header>
  );
}
