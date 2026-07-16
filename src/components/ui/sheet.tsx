import {
  createContext,
  useContext,
  useState,
  ReactNode,
  HTMLAttributes,
  forwardRef,
} from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SheetCtx {
  open: boolean;
  setOpen: (v: boolean) => void;
}

const Ctx = createContext<SheetCtx>({ open: false, setOpen: () => {} });

interface SheetProps {
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
  children: ReactNode;
}

export function Sheet({ open: controlledOpen, onOpenChange, children }: SheetProps) {
  const [uncontrolled, setUncontrolled] = useState(false);
  const open = controlledOpen ?? uncontrolled;
  const setOpen = (v: boolean) => {
    setUncontrolled(v);
    onOpenChange?.(v);
  };
  return <Ctx.Provider value={{ open, setOpen }}>{children}</Ctx.Provider>;
}

export function SheetTrigger({ asChild, children, ...props }: { asChild?: boolean; children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  const { setOpen } = useContext(Ctx);
  if (asChild && children) {
    return (
      <div style={{ display: 'contents' }} onClick={() => setOpen(true)}>
        {children}
      </div>
    );
  }
  return (
    <div onClick={() => setOpen(true)} {...props}>
      {children}
    </div>
  );
}

interface SheetContentProps extends HTMLAttributes<HTMLDivElement> {
  side?: 'left' | 'right' | 'top' | 'bottom';
  children: ReactNode;
}

export const SheetContent = forwardRef<HTMLDivElement, SheetContentProps>(
  ({ side = 'right', className, children, ...props }, ref) => {
    const { open, setOpen } = useContext(Ctx);

    if (!open) return null;

    const sideClasses = {
      right: 'top-0 right-0 h-full w-full max-w-sm translate-x-0',
      left: 'top-0 left-0 h-full w-full max-w-sm',
      top: 'top-0 left-0 right-0 w-full',
      bottom: 'bottom-0 left-0 right-0 w-full',
    };

    return (
      <>
        {/* Backdrop */}
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
        {/* Panel */}
        <div
          ref={ref}
          className={cn(
            'fixed z-50 flex flex-col gap-4 border-l border-white/10 bg-gray-950 p-6 shadow-xl transition ease-in-out',
            sideClasses[side],
            className
          )}
          {...props}
        >
          <button
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 rounded-sm opacity-50 hover:opacity-100 transition-opacity text-white"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </button>
          {children}
        </div>
      </>
    );
  }
);
SheetContent.displayName = 'SheetContent';

export function SheetHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)} {...props} />
  );
}

export function SheetTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2 className={cn('text-lg font-semibold text-white', className)} {...props} />
  );
}
