import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type * as React from 'react';
import { cn } from '@/lib/utils';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="mc-overlay fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px]" />
      <DialogPrimitive.Content
        className={cn(
          // 移动端：贴底 action-sheet，最高 94dvh，内部由 Header/Body/Footer 分区滚动
          'mc-dialog-surface fixed inset-x-0 bottom-0 top-auto z-50 m-0 flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-b-0 bg-card text-card-foreground shadow-2xl outline-none',
          // sm 及以上：用 inset-0 + margin:auto 居中（避免与进出场 transform 冲突）
          'sm:inset-0 sm:m-auto sm:h-fit sm:max-h-[88vh] sm:w-[calc(100%-2rem)] sm:max-w-lg sm:rounded-xl sm:border-b',
          className,
        )}
        {...props}
      >
        <div
          aria-hidden
          className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-muted-foreground/25 sm:hidden"
        />
        {children}
        <DialogPrimitive.Close
          type="button"
          aria-label="关闭对话框"
          className="absolute right-2.5 top-2.5 z-10 flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:right-4 sm:top-4 sm:size-8"
        >
          <X className="size-5 sm:size-4" aria-hidden />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'shrink-0 px-5 pb-2 pt-3 pr-12 text-left sm:px-6 sm:pb-3 sm:pt-6 sm:pr-10',
        className,
      )}
      {...props}
    />
  );
}

/** 弹窗中部可滚动区域：iOS 惯性滚动 + 滚动链隔离 */
export function DialogBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('scroll-touch min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-2 sm:px-6', className)}
      {...props}
    />
  );
}

export function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex shrink-0 flex-col gap-2 border-t border-border bg-card px-5 pb-[max(0.75rem,var(--safe-bottom))] pt-3 sm:flex-row sm:justify-end sm:gap-2 sm:px-6 sm:py-4',
        className,
      )}
      {...props}
    />
  );
}

export function DialogTitle({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className={cn('text-lg font-semibold', className)} {...props} />;
}

export function DialogDescription({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description className={cn('text-sm text-muted-foreground', className)} {...props} />;
}
