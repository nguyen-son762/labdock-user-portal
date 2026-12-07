import { cn } from "@/lib/class-names";

export function NewsCategoryBadge({
  category,
  categorySlug,
  compact = false,
}: {
  category: string;
  categorySlug?: string;
  compact?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-[#f5f1ff] font-medium text-[#8055ff]",
        categorySlug === "events" && "bg-[#fffbb7] text-[#9b6b10]",
        compact ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm",
      )}
    >
      {category}
    </span>
  );
}
