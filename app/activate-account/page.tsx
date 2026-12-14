import Link from "next/link";
import { invitation } from "../data/auth";

export default function ActivateAccountPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF4EC] p-10">
      <div className="w-full max-w-[440px]">
        <div className="mb-[22px] flex h-[58px] w-[58px] items-center justify-center rounded-[18px] bg-[linear-gradient(155deg,#F8C3A8,#F2937A)] shadow-[0_12px_26px_-10px_rgba(238,129,100,.65)]">
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
        </div>

        <h1 className="mb-[8px] font-display text-[32px] leading-[1.15] font-semibold text-foreground">
          Bienvenida a OpenDayCare
        </h1>
        <p className="mb-[26px] text-[15.5px] leading-[1.55] text-[#94887B]">
          Te invitaron a seguir el día de tu hijo. Creá tu contraseña para
          activar la cuenta.
        </p>

        <div className="mb-[22px] flex items-center gap-[14px] rounded-[16px] border-[1.5px] border-[#EADFD0] bg-white py-[14px] px-4">
          <div
            className="flex h-[44px] w-[44px] flex-none items-center justify-center rounded-full font-display text-[19px] font-semibold"
            style={{
              background: invitation.avatarBg,
              color: invitation.avatarColor,
            }}
          >
            {invitation.initial}
          </div>
          <div>
            <div className="text-[13px] text-[#94887B]">
              Te invitaron a seguir a
            </div>
            <div className="font-display text-[17px] font-semibold text-foreground">
              {invitation.childName} · {invitation.classroom}
            </div>
          </div>
        </div>

        <div className="mb-[8px] text-[12px] font-bold tracking-[.7px] text-[#94887B]">
          CÓDIGO DE INVITACIÓN
        </div>
        <input
          defaultValue={invitation.invitationCode}
          className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] font-display text-[18px] font-bold tracking-[3px] text-foreground focus:outline-none"
        />
        <div className="mb-[8px] text-[12px] font-bold tracking-[.7px] text-[#94887B]">
          EMAIL
        </div>
        <input
          type="email"
          defaultValue={invitation.email}
          className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#EADFD0] bg-white px-4 py-[14px] text-[15px] text-foreground focus:outline-none"
        />
        <div className="mb-[8px] text-[12px] font-bold tracking-[.7px] text-[#94887B]">
          CREAR CONTRASEÑA
        </div>
        <input
          type="password"
          defaultValue="contraseña"
          className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-[#F2A78E] bg-white px-4 py-[14px] text-[15px] text-foreground focus:outline-none"
        />

        <label className="mb-[24px] flex items-start gap-[12px] rounded-[14px] bg-[#FBF1D6] py-[14px] px-4 cursor-pointer">
          <span className="mt-[1px] flex h-[24px] w-[24px] flex-none items-center justify-center rounded-[8px] bg-[#5FB97E]">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          <span className="text-[14px] leading-[1.45] text-[#8A7234]">
            Autorizo a la guardería a tomar y compartir fotos de mi hijo dentro
            de la app.
          </span>
        </label>

        <a className="block w-full cursor-pointer rounded-[15px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] p-[15px] text-center text-[16px] font-extrabold shadow-[0_10px_22px_-8px_rgba(238,129,100,.7)]">
          <span className="text-white">Activar mi cuenta</span>
        </a>

        <p className="mt-[22px] text-center text-[14.5px] text-[#94887B]">
          ¿Ya tenés cuenta?{" "}
          <Link href="/login">
            <span className="font-extrabold text-[#C5503A]">
              Iniciar sesión
            </span>
          </Link>
        </p>
      </div>
    </div>
  );
}
