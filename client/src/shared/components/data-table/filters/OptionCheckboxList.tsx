import { Checkbox } from "@/shared/components/ui/checkbox";
import { Label } from "@/shared/components/ui/label";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { cn } from "@/shared/lib/utils";

type Option = { label: string; value: string | number };

type Props = {
  colId: string;
  options: Option[];
  selected: string[];
  onToggle: (value: string, checked: boolean) => void;
  className?: string;
};

export function OptionCheckboxList({
  colId,
  options,
  selected,
  onToggle,
  className,
}: Props) {
  return (
    <ScrollArea>
      <div className={cn("flex flex-col gap-2", className)}>
        {options.map((opt) => {
          const value = String(opt.value);

          return (
            <div key={value} className="flex w-fit items-center gap-2">
              <Checkbox
                id={`filter-${colId}-${value}`}
                checked={selected.includes(value)}
                onCheckedChange={(checked) => onToggle(value, !!checked)}
              />

              <Label
                htmlFor={`filter-${colId}-${value}`}
                className="cursor-pointer font-normal"
              >
                {opt.label}
              </Label>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
