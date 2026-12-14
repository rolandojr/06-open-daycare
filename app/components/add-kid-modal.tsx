"use client";

import { useEffect, useState } from "react";

interface AddKidFormState {
  fullName: string;
  birthDate: string;
  classroom: string;
  allergies: string;
  notes: string;
}

type AddKidFormErrors = Partial<Record<"fullName" | "birthDate", string>>;

const initialForm: AddKidFormState = {
  fullName: "",
  birthDate: "",
  classroom: "Soles",
  allergies: "",
  notes: "",
};

const errorFields = ["fullName", "birthDate"] as const;
const fullNameErrorMessage = "Ingresá el nombre completo.";
const birthDateErrorMessage = "Ingresá una fecha válida (dd/mm/aaaa).";

const labelClass =
  "mb-2 block text-[12px] font-extrabold tracking-[.7px] text-[#94887B]";
const fieldClass =
  "w-full rounded-[14px] border-[1.5px] bg-white px-4 py-[13px] text-[15px] text-foreground placeholder:text-[#B6A99B] focus:outline-none";
const errorClass = "mt-[6px] text-[12.5px] font-semibold text-accent";

function isValidDate(value: string): boolean {
  const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return false;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function validateField(
  field: "fullName" | "birthDate",
  value: string,
): string | undefined {
  if (field === "fullName") {
    return value.trim() ? undefined : fullNameErrorMessage;
  }
  return isValidDate(value) ? undefined : birthDateErrorMessage;
}

function validateForm(form: AddKidFormState): AddKidFormErrors {
  const errors: AddKidFormErrors = {};
  for (const field of errorFields) {
    const message = validateField(field, form[field]);
    if (message) errors[field] = message;
  }
  return errors;
}

export default function AddKidModal() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<AddKidFormState>(initialForm);
  const [errors, setErrors] = useState<AddKidFormErrors>({});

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

  function updateField<K extends keyof AddKidFormState>(
    field: K,
    value: AddKidFormState[K],
  ) {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    setErrors((current) => {
      if (Object.keys(current).length === 0) return current;
      const next: AddKidFormErrors = {};
      for (const errorField of errorFields) {
        if (!current[errorField]) continue;
        const message = validateField(errorField, nextForm[errorField]);
        if (message) next[errorField] = message;
      }
      return next;
    });
  }

  function handleSave() {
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
        className="flex cursor-pointer items-center gap-2 rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-[18px] py-[11px] text-[14.5px] font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(238,129,100,.7)]"
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#fff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        Agregar niño
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(63,54,46,.5)] p-6"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-[520px] overflow-hidden rounded-[24px] border border-line bg-[#FBF4EC] shadow-[0_20px_50px_-24px_rgba(63,54,46,.35)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line px-[26px] py-5">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="cursor-pointer text-[15px] font-bold text-[#94887B]"
              >
                Cancelar
              </button>
              <span className="font-display text-[18px] font-semibold text-foreground">
                Agregar niño
              </span>
              <button
                type="button"
                onClick={handleSave}
                className="cursor-pointer text-[15px] font-extrabold text-accent"
              >
                Guardar
              </button>
            </div>

            <div className="px-[26px] py-6">
              <div className="mb-[18px]">
                <label htmlFor="add-kid-full-name" className={labelClass}>
                  NOMBRE COMPLETO
                </label>
                <input
                  id="add-kid-full-name"
                  value={form.fullName}
                  onChange={(event) => updateField("fullName", event.target.value)}
                  placeholder="Ej. Martina López"
                  autoFocus
                  className={`${fieldClass} ${
                    errors.fullName ? "border-accent" : "border-[#EADFD0]"
                  }`}
                />
                {errors.fullName && (
                  <p className={errorClass}>{errors.fullName}</p>
                )}
              </div>

              <div className="mb-[18px] flex gap-[14px]">
                <div className="flex-1">
                  <label htmlFor="add-kid-birth-date" className={labelClass}>
                    FECHA DE NACIMIENTO
                  </label>
                  <input
                    id="add-kid-birth-date"
                    value={form.birthDate}
                    onChange={(event) =>
                      updateField("birthDate", event.target.value)
                    }
                    placeholder="dd/mm/aaaa"
                    className={`${fieldClass} ${
                      errors.birthDate ? "border-accent" : "border-[#EADFD0]"
                    }`}
                  />
                  {errors.birthDate && (
                    <p className={errorClass}>{errors.birthDate}</p>
                  )}
                </div>
                <div className="flex-1">
                  <label htmlFor="add-kid-classroom" className={labelClass}>
                    SALA
                  </label>
                  <div className="relative">
                    <select
                      id="add-kid-classroom"
                      value={form.classroom}
                      onChange={(event) =>
                        updateField("classroom", event.target.value)
                      }
                      className={`${fieldClass} appearance-none border-[#EADFD0] pr-[40px] font-bold`}
                    >
                      <option value="Soles">Soles</option>
                    </select>
                    <svg
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#B0A290"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </div>
                </div>
              </div>

              <label htmlFor="add-kid-allergies" className={labelClass}>
                ALERGIAS (ETIQUETAS)
              </label>
              <input
                id="add-kid-allergies"
                value={form.allergies}
                onChange={(event) => updateField("allergies", event.target.value)}
                placeholder="Ej. Maní, Lactosa"
                className={`${fieldClass} border-[#EADFD0] mb-[18px]`}
              />

              <label htmlFor="add-kid-notes" className={labelClass}>
                NOTAS MÉDICAS
              </label>
              <textarea
                id="add-kid-notes"
                value={form.notes}
                onChange={(event) => updateField("notes", event.target.value)}
                placeholder="Indicaciones, medicación, contactos…"
                className={`${fieldClass} border-[#EADFD0] min-h-[90px] resize-y leading-[1.5]`}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
