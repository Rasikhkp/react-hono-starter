import { useAtom } from "jotai";
import { GalleryHorizontal } from "lucide-react";
import { expandLayoutAtom } from "@/shared/atoms/expandLayoutAtom";
import { Button } from "./button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

export function ExpandLayoutToggle() {
  const [expandLayout, setExpandLayout] = useAtom(expandLayoutAtom);

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            onClick={() =>
              setExpandLayout(expandLayout === "true" ? "false" : "true")
            }
            variant="outline"
            size="icon"
            className="rounded-full"
          >
            <GalleryHorizontal />
            <span className="sr-only">Toggle layout width</span>
          </Button>
        }
      />
      <TooltipContent side="bottom">Toggle layout width</TooltipContent>
    </Tooltip>
  );
}
