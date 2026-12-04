import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useAtom, useAtomValue } from "jotai";
import { safeInternalRedirect } from "@/features/auth/lib/safeRedirect";
import type { User } from "@/features/user/types";
import { authAtom } from "@/shared/atoms/authAtom";
import { expandLayoutAtom } from "@/shared/atoms/expandLayoutAtom";
import { sidebarOpenAtom } from "@/shared/atoms/sidebarAtom";
import { AppSidebar } from "@/shared/components/AppSidebar";
import { NotFoundPage } from "@/shared/components/errors/ErrorPage";
import {
  AnimatedSidebarInset,
  AnimatedSidebarProvider,
} from "@/shared/components/motion/animated-sidebar";
import { NavBar } from "@/shared/components/NavBar";
import { api } from "@/shared/lib/api";
import { safeFetch } from "@/shared/lib/safeFetch";
import { store } from "@/shared/lib/store";
import { cn } from "@/shared/lib/utils";

export const Route = createFileRoute("/admin")({
  beforeLoad: async ({ location }) => {
    const user = store.get(authAtom);

    if (!user) {
      const { data, error } = await safeFetch(
        api.get("me", { credentials: "include" }).json<{ data: User }>(),
      );

      if (error || !data?.data) {
        throw redirect({
          to: "/sign-in",
          search: {
            redirect: safeInternalRedirect(location.href),
          },
        });
      }

      store.set(authAtom, data.data);
    }
  },
  component: RouteComponent,
  notFoundComponent: NotFoundPage,
});

function RouteComponent() {
  const [open, setOpen] = useAtom(sidebarOpenAtom);
  const expandLayout = useAtomValue(expandLayoutAtom);

  return (
    <AnimatedSidebarProvider open={open} onOpenChange={setOpen}>
      <AppSidebar />
      <AnimatedSidebarInset>
        <NavBar />
        <div className="px-4 pt-4 pb-10 min-h-[calc(100vh-var(--navbar-height))] relative isolate">
          {/* Grid background */}
          <div
            className="absolute inset-0 opacity-[0.03] pointer-events-none -z-10"
            style={{
              backgroundImage: `linear-gradient(var(--grid-color) 1px, transparent 1px), 
                        linear-gradient(90deg, var(--grid-color) 1px, transparent 1px)`,
              backgroundSize: "60px 60px",
            }}
          />

          {/* Fade overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background pointer-events-none -z-10" />

          {/* Content */}
          <div
            className={cn(
              "relative z-10 transition-all mx-auto",
              expandLayout === "true" ? "max-w-full" : "max-w-7xl",
            )}
          >
            <Outlet />
          </div>

          {/* Footer */}
          <div className="w-full text-center left-0 bottom-0 absolute text-xs py-2">
            © 2026 Bintan Resorts. All rights reserved.
          </div>
        </div>
      </AnimatedSidebarInset>
    </AnimatedSidebarProvider>
  );
}
