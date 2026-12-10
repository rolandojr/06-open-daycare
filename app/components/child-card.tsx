import Link from "next/link";
import type { Child } from "../data/children";

interface ChildCardProps {
  child: Child;
}

function parentLabel(parentCount: number) {
  if (parentCount === 0) return "sin padres vinculados";
  return parentCount === 1 ? "1 padre vinculado" : `${parentCount} padres vinculados`;
}

export default function ChildCard({ child }: ChildCardProps) {
  const badge = child.badges[0];

  return (
    <Link
      href={`/kids/${child.id}`}
      className="flex min-w-0 items-center gap-3.5 rounded-[18px] border border-line bg-panel p-4 shadow-[0_4px_14px_-12px_rgba(120,90,60,.5)] transition duration-150 hover:-translate-y-[2px] hover:border-[#F2A78E]"
    >
      <div
        className="flex h-12 w-12 flex-none items-center justify-center rounded-full font-display text-[19px] font-semibold"
        style={{ backgroundColor: child.avatarBg, color: child.avatarColor }}
      >
        {child.initial}
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-display text-[16px] font-semibold text-foreground">
          {child.firstName} {child.lastName}
        </div>
        <div className="text-[13px] text-[#A89A8B]">
          {child.age} años · {parentLabel(child.parentCount)}
        </div>
      </div>
      {badge ? (
        <span
          className="flex-none rounded-full px-[9px] py-[5px] text-[11px] font-extrabold"
          style={{ backgroundColor: badge.bg, color: badge.color }}
        >
          {badge.label}
        </span>
      ) : (
        <svg
          className="flex-none"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#CBB89F"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      )}
    </Link>
  );
}
