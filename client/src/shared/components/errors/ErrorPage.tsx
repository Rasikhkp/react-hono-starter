import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { FileQuestion, ShieldX } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

type ErrorCode = "403" | "404";

const icons: Record<ErrorCode, LucideIcon> = {
  "403": ShieldX,
  "404": FileQuestion,
};

type ErrorPageProps = {
  code: ErrorCode;
  title: string;
  description: string;
};

export function ErrorPage({ code, title, description }: ErrorPageProps) {
  const Icon = icons[code];

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 p-8 text-center">
      <div className="flex size-20 items-center justify-center rounded-full bg-muted">
        <Icon aria-hidden className="size-10 text-muted-foreground" />
      </div>
      <div className="space-y-2">
        <div className="text-sm font-semibold text-muted-foreground">
          {code}
        </div>
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        <p className="mx-auto max-w-md text-sm text-muted-foreground">
          {description}
        </p>
      </div>
      <Link to="/admin">
        <Button variant="outline">Back to home</Button>
      </Link>
    </div>
  );
}
