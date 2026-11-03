import { type ReactNode, useCallback, useState } from "react";
import { Button } from "@/shared/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/shared/components/ui/popover";

type Props = {
  icon: ReactNode;
  triggerLabel: ReactNode;
  ariaLabel: string;
  contentClassName?: string;
  triggerClassName?: string;
  headerTitle?: string;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode | ((close: () => void) => ReactNode);
};

export function FilterPopover({
  icon,
  triggerLabel,
  ariaLabel,
  contentClassName,
  triggerClassName,
  headerTitle,
  onOpenChange,
  children,
}: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        onOpenChange?.(next);
      }}
    >
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            aria-label={ariaLabel}
            className={triggerClassName}
          />
        }
      >
        {icon}
        {triggerLabel}
      </PopoverTrigger>

      <PopoverContent align="end" className={contentClassName}>
        {headerTitle ? (
          <PopoverHeader>
            <PopoverTitle>{headerTitle}</PopoverTitle>
          </PopoverHeader>
        ) : null}

        {typeof children === "function" ? children(close) : children}
      </PopoverContent>
    </Popover>
  );
}
