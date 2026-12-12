import { Location } from "iconsax-reactjs";

export function ArticleLocation({ location }: { location?: string | null }) {
  if (!location?.trim()) return null;

  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-white px-2 py-0.5 text-sm text-[#73798f]">
      <Location variant="Bold" className="size-3 shrink-0 text-[#1f5fa8]" aria-hidden="true" />
      <span className="min-w-0 break-words">{location}</span>
    </span>
  );
}
