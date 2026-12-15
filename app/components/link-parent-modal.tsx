"use client";

import { useEffect, useState } from "react";

type ParentRole = "Mamá" | "Papá" | "Tutor/a";

interface LinkParentFormState {
  parentName: string;
  email: string;
  role: ParentRole;
}

type LinkParentFormErrors = Partial<Record<"parentName" | "email", string>>;

interface LinkParentModalProps {
  childFirstName: string;
  childLastName: string;
}

const initialForm: LinkParentFormState = {
  parentName: "",
  email: "",
  role: "Mamá",
};

const roles: ParentRole[] = ["Mamá", "Papá", "Tutor/a"];

const errorFields = ["parentName", "email"] as const;
const parentNameErrorMessage = "Ingresá el nombre del padre o madre.";
const emailErrorMessage = "Ingresá un email válido.";

const labelClass =
  "mb-2 block text-[12px] font-extrabold tracking-[.7px] text-[#94887B]";
const fieldClass =
  "w-full rounded-[14px] border-[1.5px] bg-white px-4 py-[13px] text-[15px] text-foreground placeholder:text-[#B6A99B] focus:outline-none";
const errorClass = "mt-[6px] text-[12.5px] font-semibold text-accent";

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateField(
  field: "parentName" | "email",
  value: string,
): string | undefined {
  if (field === "parentName") {
    return value.trim() ? undefined : parentNameErrorMessage;
  }
  return isValidEmail(value) ? undefined : emailErrorMessage;
}

function validateForm(form: LinkParentFormState): LinkParentFormErrors {
  const errors: LinkParentFormErrors = {};
  for (const field of errorFields) {
    const message = validateField(field, form[field]);
    if (message) errors[field] = message;
  }
  return errors;
}

export default function LinkParentModal({
  childFirstName,
  childLastName,
}: LinkParentModalProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<LinkParentFormState>(initialForm);
  const [errors, setErrors] = useState<LinkParentFormErrors>({});

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  function handleOpen() {
    setForm(initialForm);
    setErrors({});
    setOpen(true);
  }

  function updateField<K extends keyof LinkParentFormState>(
    field: K,
    value: LinkParentFormState[K],
  ) {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    setErrors((current) => {
      if (Object.keys(current).length === 0) return current;
      const next: LinkParentFormErrors = {};
      for (const errorField of errorFields) {
        if (!current[errorField]) continue;
        const message = validateField(errorField, nextForm[errorField]);
        if (message) next[errorField] = message;
      }
      return next;
    });
  }

  function handleSend() {
    const nextErrors = validateForm(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="flex cursor-pointer items-center gap-3 pt-2"
      >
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
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(63,54,46,.5)] p-6"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Vincular padre"
            className="w-full max-w-[480px] overflow-hidden rounded-[24px] border border-line bg-[#FBF4EC] shadow-[0_20px_50px_-24px_rgba(63,54,46,.35)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line px-[26px] py-5">
              <div>
                <div className="font-display text-[18px] font-semibold text-foreground">
                  Vincular padre
                </div>
                <div className="text-[13px] text-[#A89A8B]">
                  a {childFirstName} {childLastName}
                </div>
              </div>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setOpen(false)}
                className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-[10px] bg-[#F0E6D8] text-[#94887B]"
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
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="px-[26px] py-[22px]">
              <div className="mb-5 flex gap-[11px] rounded-[14px] bg-[#E3ECFB] px-4 py-[13px]">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#4E72C8"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mt-[1px] flex-none"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4M12 8h.01" />
                </svg>
                <span className="text-[13.5px] leading-[1.45] text-[#3F5694]">
                  Le enviaremos un correo con un código para que active su
                  cuenta. Solo verá el feed de {childFirstName}.
                </span>
              </div>

              <div className="mb-[18px]">
                <label htmlFor="link-parent-name" className={labelClass}>
                  NOMBRE DEL PADRE/MADRE
                </label>
                <input
                  id="link-parent-name"
                  value={form.parentName}
                  onChange={(event) =>
                    updateField("parentName", event.target.value)
                  }
                  placeholder="Ej. Diego Fernández"
                  autoFocus
                  className={`${fieldClass} ${
                    errors.parentName ? "border-accent" : "border-[#EADFD0]"
                  }`}
                />
                {errors.parentName && (
                  <p className={errorClass}>{errors.parentName}</p>
                )}
              </div>

              <div className="mb-[18px]">
                <label htmlFor="link-parent-email" className={labelClass}>
                  EMAIL
                </label>
                <input
                  id="link-parent-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder="correo@ejemplo.com"
                  className={`${fieldClass} ${
                    errors.email ? "border-accent" : "border-[#EADFD0]"
                  }`}
                />
                {errors.email && (
                  <p className={errorClass}>{errors.email}</p>
                )}
              </div>

              <label className="mb-[10px] block text-[12px] font-extrabold tracking-[.7px] text-[#94887B]">
                PARENTESCO
              </label>
              <div className="mb-5 flex gap-[9px]">
                {roles.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => updateField("role", role)}
                    className={`flex-1 cursor-pointer rounded-full border-[1.5px] py-[11px] text-[14px] font-extrabold ${
                      form.role === role
                        ? "border-[#9FB8EC] bg-[#CCD8F4] text-[#4E72C8]"
                        : "border-line bg-[#FFFDF9] text-[#6E6359]"
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>

              <div className="mb-5 rounded-[16px] border-[1.5px] border-dashed border-[#E6D08A] bg-[#FBF1D6] p-[18px] text-center">
                <div className="mb-2 text-[12px] font-extrabold tracking-[.7px] text-[#A88526]">
                  CÓDIGO DE INVITACIÓN
                </div>
                <div className="font-display text-[34px] font-semibold tracking-[7px] text-[#8A7234]">
                  7K4P9
                </div>
                <div className="mt-[6px] text-[13px] text-[#A88526]">
                  Vence en 7 días
                </div>
              </div>

              <button
                type="button"
                onClick={handleSend}
                className="flex w-full cursor-pointer items-center justify-center gap-[9px] rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] py-[14px] text-[15.5px] font-extrabold text-white shadow-[0_10px_22px_-8px_rgba(238,129,100,.7)]"
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m22 2-7 20-4-9-9-4z" />
                  <path d="M22 2 11 13" />
                </svg>
                Enviar invitación
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
