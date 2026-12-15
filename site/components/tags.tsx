import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** The real technical terms behind a plain-English line, as small tags. */
export function Tags({ items, className }: { items?: string[]; className?: string }) {
  if (!items?.length) return null;
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)} aria-label="Technical terms">
      {items.map((tag) => (
        <li key={tag}>
          <Badge variant="outline" className="font-mono text-[11px] font-normal text-muted-foreground">
            {tag}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
