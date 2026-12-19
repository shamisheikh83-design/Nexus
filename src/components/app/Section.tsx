import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown } from "@/lib/icons";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

const KEY = "nx.sections.";
/** A card whose body folds away. The open/closed state is remembered on this device. */
export function CollapsibleSection({
  id,
  title,
  hint,
  defaultOpen = true,
  actions,
  children,
  className,
}: {
  id: string;
  title: string;
  hint?: string;
  defaultOpen?: boolean;
  /** shown in the header, to the left of the arrow */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  useEffect(() => {
    const v = window.localStorage.getItem(KEY + id);
    if (v === "1" || v === "0") setOpen(v === "1");
  }, [id]);
  const change = (o: boolean) => {
    setOpen(o);
    try {
      window.localStorage.setItem(KEY + id, o ? "1" : "0");
    } catch {
      /* private mode */
    }
  };
  return (
    <Collapsible
      open={open}
      onOpenChange={change}
      data-section={id}
      className={cn("card-surface overflow-hidden", className)}
    >
      <div className="flex items-center gap-2 pr-3">
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="flex min-h-12 flex-1 items-center gap-3 px-4 py-3 text-left hover:bg-light-grey/50"
          >
            <ChevronDown
              className={cn(
                "size-4 shrink-0 text-slate transition-transform",
                !open && "-rotate-90",
              )}
            />
            <span className="min-w-0">
              <span className="section-title block">{title}</span>
              {hint && <span className="meta block">{hint}</span>}
            </span>
          </button>
        </CollapsibleTrigger>
        {actions}
      </div>
      <CollapsibleContent>
        <div className="border-t p-4">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}
