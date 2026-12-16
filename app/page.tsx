import NewPostModal from "./components/new-post-modal";
import PostCard from "./components/post-card";
import Sidebar from "./components/sidebar";
import { classroom, posts } from "./data/feed";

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

          <NewPostModal variant="composer" />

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
