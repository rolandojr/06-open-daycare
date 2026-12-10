import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Sidebar from "../../components/sidebar";
import { children } from "../../data/children";

interface ChildParams {
  params: Promise<{ id: string }>;
}

async function ChildProfile({ params }: ChildParams) {
  const { id } = await params;
  const child = children.find((c) => c.id === Number(id));
  if (!child) {
    notFound();
  }

  return (
    <div className="flex flex-wrap items-start gap-[26px]">
      <div className="flex min-w-[300px] flex-1 flex-col gap-[18px]">
        <div className="flex items-center gap-[18px]">
          <div
            className="flex h-[84px] w-[84px] flex-none items-center justify-center rounded-full font-display text-[34px] font-semibold"
            style={{
              backgroundColor: child.avatarBg,
              color: child.avatarColor,
            }}
          >
            {child.initial}
          </div>
          <div className="flex-1">
            <h1 className="font-display text-[28px] font-semibold text-foreground">
              {child.firstName} {child.lastName}
            </h1>
            <p className="mt-[3px] text-[15px] text-[#94887B]">
              {child.age} años · Sala {child.classroom}
            </p>
          </div>
          <a className="cursor-pointer rounded-[12px] border-[1.5px] border-line bg-panel px-4 py-[9px] text-[14px] font-bold text-[#6E6359]">
            Editar
          </a>
        </div>

        {child.allergies || child.notes ? (
          <div className="flex gap-3.5 rounded-[16px] bg-[#FBDAD6] px-[18px] py-4">
            <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[11px] bg-[#F4A8A0]">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9v4M12 17h.01" />
              </svg>
            </div>
            <div>
              <div className="mb-[2px] text-[15px] font-extrabold text-[#C5413A]">
                Alergias y notas
              </div>
              <div className="text-[14.5px] leading-[1.5] text-[#B25249]">
                {[child.allergies, child.notes].filter(Boolean).join(" ")}
              </div>
            </div>
          </div>
        ) : null}

        <div className="overflow-hidden rounded-[16px] border border-line bg-panel">
          <div className="flex justify-between border-b border-[#F0E6D8] px-[18px] py-[15px]">
            <span className="text-[14.5px] text-[#94887B]">
              Fecha de nacimiento
            </span>
            <span className="text-[14.5px] font-extrabold text-foreground">
              {child.birthDate}
            </span>
          </div>
          <div className="flex justify-between border-b border-[#F0E6D8] px-[18px] py-[15px]">
            <span className="text-[14.5px] text-[#94887B]">Sala</span>
            <span className="text-[14.5px] font-extrabold text-foreground">
              {child.classroom}
            </span>
          </div>
          <div className="flex justify-between px-[18px] py-[15px]">
            <span className="text-[14.5px] text-[#94887B]">Ingreso</span>
            <span className="text-[14.5px] font-extrabold text-foreground">
              {child.enrollmentDate}
            </span>
          </div>
        </div>
      </div>

      <div className="flex w-[300px] flex-none flex-col gap-3.5">
        <a className="flex w-full cursor-pointer items-center justify-center gap-[9px] rounded-[14px] bg-foreground px-3 py-[13px] text-[15px] font-extrabold text-white">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
          Resumen del día
        </a>

        <div className="rounded-[16px] border border-line bg-panel px-[18px] py-4">
          <div className="mb-[14px] text-[12.5px] font-extrabold tracking-[.8px] text-[#8A7C6D]">
            PADRES VINCULADOS
          </div>
          <div className="flex flex-col gap-3.5">
            {child.linkedParents.map((parent) => (
              <div key={parent.id} className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 flex-none items-center justify-center rounded-full font-display text-[16px] font-semibold text-white"
                  style={{ backgroundColor: parent.avatarBg }}
                >
                  {parent.initial}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[14.5px] font-extrabold text-foreground">
                    {parent.name}
                  </div>
                  <div className="text-[12.5px] text-[#A89A8B]">
                    {parent.role} · {parent.detail}
                  </div>
                </div>
                <span
                  className="flex-none rounded-full px-[9px] py-[4px] text-[10.5px] font-extrabold"
                  style={{
                    backgroundColor: parent.statusBadgeBg,
                    color: parent.statusBadgeColor,
                  }}
                >
                  {parent.statusLabel}
                </span>
              </div>
            ))}

            <a className="flex cursor-pointer items-center gap-3 pt-2">
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full border-[1.5px] border-dashed border-[#D8CBBA] text-[#B0A290]">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
              <span className="text-[14.5px] font-extrabold text-[#C5503A]">
                Vincular otro padre
              </span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChildPage({ params }: ChildParams) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar active="kids" />
      <main className="h-screen min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[820px] pt-[34px] px-10 pb-20">
          <Link
            href="/kids"
            className="mb-5 flex items-center gap-[7px] text-[14px] font-bold text-[#94887B]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
            Volver a Niños
          </Link>
          <Suspense fallback={null}>
            <ChildProfile params={params} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
