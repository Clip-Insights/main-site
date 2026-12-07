import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { Alert } from "@/components/ui/alert";

// The site's highlighted note: a muted panel with a full border, like the web app's notices.
// shadcn's Alert defaults to role="alert", which makes screen readers interrupt;
// most notices are static, so no role unless the caller passes one.
export function Notice({ className, role, ...props }: ComponentProps<typeof Alert>) {
  return <Alert role={role} className={cn("my-8 block rounded-lg border border-border bg-muted px-6 py-5 text-sm/[1.65] text-muted-foreground", className)} {...props}/>;
}
