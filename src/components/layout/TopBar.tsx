import * as DropdownMenu from '@/components/ui/dropdown-menu';
import { ChevronDown, LogOut, Menu, Settings, UserRound } from 'lucide-react';
import type { LocalAccount } from '@/lib/types';
import { hueFromString } from '@/lib/utils';

interface TopBarProps {
  account: LocalAccount;
  onOpenSettings: () => void;
  onOpenNav: () => void;
}

export function TopBar({ account, onOpenSettings, onOpenNav }: TopBarProps) {
  return (
    <header className="flex min-h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-card/80 pl-2 pr-3 pt-[env(safe-area-inset-top)] backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-1">
        <button
          type="button"
          onClick={onOpenNav}
          aria-label="打开导航菜单"
          className="-ml-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <Menu className="size-5" />
        </button>
        <span className="truncate text-sm font-bold tracking-tight lg:hidden">MC Web 启动器</span>
        <span className="hidden text-sm font-medium text-muted-foreground lg:inline">Minecraft Web Replica</span>
      </div>

      <DropdownMenu.DropdownMenu>
        <DropdownMenu.DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex min-h-10 items-center gap-1.5 rounded-lg px-1.5 py-1.5 text-sm transition-colors hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-2 sm:px-2"
          >
            <span
              className="flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: `hsl(${account.avatarHue || hueFromString(account.nickname)}, 45%, 45%)` }}
            >
              {account.nickname.slice(0, 1).toUpperCase() || 'P'}
            </span>
            <span className="max-w-20 truncate sm:max-w-32">{account.nickname}</span>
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
