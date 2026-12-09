import PostCard from "./components/post-card";
import Sidebar from "./components/sidebar";
import { classroom, currentUser, posts } from "./data/feed";

export default function Home() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar active="feed" />
      <main className="h-screen min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[760px] pt-[34px] px-10 pb-20">
          <div className="mb-6">
            <div className="mb-1 text-[12.5px] font-extrabold tracking-[.8px] text-accent">
              {classroom.eyebrow}
            </div>
            <h1 className="font-display text-[30px] font-semibold text-foreground">
              {classroom.greeting}
            </h1>
            <p className="mt-[5px] text-[14.5px] text-[#94887B]">
              {classroom.summary}
            </p>
          </div>

          <a className="mb-6 flex cursor-pointer items-center gap-[14px] rounded-[18px] border border-line bg-panel py-[14px] px-[18px] shadow-[0_4px_14px_-10px_rgba(120,90,60,.4)]">
            <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[#F2937A] font-display text-[16px] font-semibold text-white">
              {currentUser.initial}
            </div>
            <span className="flex-1 text-[15px] text-[#A89A8B]">
              Compartí un momento…
            </span>
            <span className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-[12px] bg-[#FBE3D8] text-[#E0654A]">
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </span>
          </a>

          <div className="mb-[14px] flex items-center gap-[14px]">
            <span className="text-[12.5px] font-extrabold tracking-[.8px] text-[#8A7C6D]">
              PUBLICADO HOY
            </span>
            <span className="h-px flex-1 bg-[#E7DAC8]" />
          </div>

          <div className="flex flex-col gap-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
