import type { FeedPost, PostKind } from "../data/feed";

interface PostCardProps {
  post: FeedPost;
}

const badgeByKind: Record<PostKind, { label: string; className: string }> = {
  achievement: { label: "LOGRO", className: "bg-[#CFEBD8] text-[#3E9B6C]" },
  activity: { label: "ACTIVIDAD", className: "bg-[#C7E7F1] text-[#2E89A6]" },
  announcement: { label: "ANUNCIO", className: "bg-[#CCD8F4] text-[#4E72C8]" },
};

export default function PostCard({ post }: PostCardProps) {
  const badge = badgeByKind[post.kind];

  return (
    <article className="rounded-[20px] border border-line bg-panel py-5 px-[22px] shadow-[0_4px_16px_-12px_rgba(120,90,60,.5)]">
      <header className="mb-[14px] flex items-center gap-3">
        {post.kind === "announcement" ? (
          <div className="flex h-[44px] w-[44px] flex-none items-center justify-center rounded-full bg-[#CCD8F4] text-[#4E72C8]">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6" />
            </svg>
          </div>
        ) : (
          <div className="flex h-[44px] w-[44px] flex-none items-center justify-center rounded-full bg-[#A9D9E8] font-display text-[17px] font-semibold text-[#1F7A93]">
            {post.title.charAt(0)}
          </div>
        )}
        <div className="flex-1">
          <div className="font-display text-[16.5px] font-semibold text-foreground">
            {post.title}
          </div>
          <div className="text-[12.5px] text-[#A89A8B]">
            {post.time} · {post.byline}
          </div>
        </div>
        <div
          className={`flex items-center gap-[7px] rounded-full py-[6px] px-3 ${badge.className}`}
        >
          <span className="h-2 w-2 rounded-full bg-current" />
          <span className="text-[12px] font-extrabold tracking-[.5px]">
            {badge.label}
          </span>
        </div>
      </header>

      <div className="mb-[10px] text-[12.5px] text-[#A89A8B]">{post.audience}</div>
      <p className="text-[15.5px] leading-[1.55] text-[#4A4038]">{post.body}</p>

      {post.photoLabel ? (
        <a className="mt-[14px] flex h-[200px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[16px] border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] text-[#B0A290]">
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.6-3.6a2 2 0 0 0-2.8 0L6 21" />
          </svg>
          <span className="text-[13.5px]">{post.photoLabel}</span>
        </a>
      ) : null}

      <footer className="mt-4 flex items-center gap-[18px] border-t border-[#F0E6D8] pt-[14px]">
        <span className="flex items-center gap-[7px] text-[14px] font-bold text-[#E0654A]">
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="#E0654A"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z" />
          </svg>
          {post.hearts}
        </span>
        <a className="flex cursor-pointer items-center gap-[7px] text-[14px] font-bold text-[#94887B]">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
          </svg>
          {post.comments}
        </a>
        <span className="flex-1" />
        <a className="cursor-pointer text-[14px] font-extrabold text-[#C5503A]">Editar</a>
      </footer>
    </article>
  );
}
