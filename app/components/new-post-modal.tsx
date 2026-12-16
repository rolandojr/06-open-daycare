"use client";

import { useEffect, useState } from "react";
import { currentUser } from "../data/feed";
import { children } from "../data/children";

export type PostType =
  | "food"
  | "nap"
  | "activity"
  | "achievement"
  | "mood"
  | "photo"
  | "announcement";

interface NewPostFormState {
  childIds: number[];
  wholeClassroom: boolean;
  type: PostType | null;
  description: string;
}

type NewPostFormErrors = Partial<
  Record<"audience" | "type" | "description", string>
>;

interface NewPostModalProps {
  variant: "sidebar" | "composer";
}

const initialForm: NewPostFormState = {
  childIds: [],
  wholeClassroom: false,
  type: null,
  description: "",
};

const errorFields = ["audience", "type", "description"] as const;
const audienceErrorMessage = "Elegí al menos un destinatario.";
const typeErrorMessage = "Elegí un tipo de publicación.";
const descriptionErrorMessage = "Escribí una descripción.";

function hasAudience(form: NewPostFormState): boolean {
  return form.wholeClassroom || form.childIds.length > 0;
}

function validateField(
  field: (typeof errorFields)[number],
  form: NewPostFormState,
): string | undefined {
  if (field === "audience") {
    return hasAudience(form) ? undefined : audienceErrorMessage;
  }
  if (field === "type") {
    return form.type ? undefined : typeErrorMessage;
  }
  return form.description.trim() ? undefined : descriptionErrorMessage;
}

function validateForm(form: NewPostFormState): NewPostFormErrors {
  const errors: NewPostFormErrors = {};
  for (const field of errorFields) {
    const message = validateField(field, form);
    if (message) errors[field] = message;
  }
  return errors;
}

function recalculateErrors(
  form: NewPostFormState,
  current: NewPostFormErrors,
): NewPostFormErrors {
  if (Object.keys(current).length === 0) return current;
  const next: NewPostFormErrors = {};
  for (const field of errorFields) {
    if (!current[field]) continue;
    const message = validateField(field, form);
    if (message) next[field] = message;
  }
  return next;
}

const postTypes: { value: PostType; label: string; className: string }[] = [
  { value: "food", label: "Comida", className: "bg-[#9A7B1E] text-white" },
  { value: "nap", label: "Siesta", className: "bg-[#E7DCF6] text-[#7B5FC0]" },
  {
    value: "activity",
    label: "Actividad",
    className: "bg-[#2E89A6] text-white",
  },
  {
    value: "achievement",
    label: "Logro",
    className: "bg-[#CFEBD8] text-[#3E9B6C]",
  },
  { value: "mood", label: "Ánimo", className: "bg-[#F9D2DE] text-[#C56486]" },
  { value: "photo", label: "Foto", className: "bg-[#FBD8CC] text-[#D9684A]" },
  {
    value: "announcement",
    label: "Anuncio",
    className: "bg-[#CCD8F4] text-[#4E72C8]",
  },
];

const labelClass =
  "mb-[10px] block text-[12px] font-extrabold tracking-[.7px] text-[#94887B]";
const chipBaseClass =
  "flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] text-[14px] font-bold";
const chipSelectedClass = "border-[#3F362E] bg-[#3F362E] text-white";
const chipUnselectedClass = "border-line bg-[#FFFDF9] text-[#6E6359]";
const errorClass = "text-[12.5px] font-semibold text-accent";

export default function NewPostModal({ variant }: NewPostModalProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<NewPostFormState>(initialForm);
  const [errors, setErrors] = useState<NewPostFormErrors>({});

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

  function toggleChild(childId: number) {
    const nextForm: NewPostFormState = {
      ...form,
      wholeClassroom: false,
      childIds: form.childIds.includes(childId)
        ? form.childIds.filter((id) => id !== childId)
        : [...form.childIds, childId],
    };
    setForm(nextForm);
    setErrors((current) => recalculateErrors(nextForm, current));
  }

  function toggleWholeClassroom() {
    const nextForm: NewPostFormState = {
      ...form,
      wholeClassroom: !form.wholeClassroom,
      childIds: [],
    };
    setForm(nextForm);
    setErrors((current) => recalculateErrors(nextForm, current));
  }

  function selectType(type: PostType) {
    const nextForm: NewPostFormState = {
      ...form,
      type: form.type === type ? null : type,
    };
    setForm(nextForm);
    setErrors((current) => recalculateErrors(nextForm, current));
  }

  function updateDescription(value: string) {
    const nextForm: NewPostFormState = { ...form, description: value };
    setForm(nextForm);
    setErrors((current) => recalculateErrors(nextForm, current));
  }

  function handlePublish() {
    const nextErrors = validateForm(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setOpen(false);
  }

  return (
    <>
      {variant === "sidebar" ? (
        <button
          type="button"
          onClick={handleOpen}
          className="mb-[18px] flex w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] p-3 text-[14.5px] font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(238,129,100,.75)]"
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
          Nueva publicación
        </button>
      ) : (
        <button
          type="button"
          onClick={handleOpen}
          className="mb-6 flex w-full cursor-pointer items-center gap-[14px] rounded-[18px] border border-line bg-panel py-[14px] px-[18px] shadow-[0_4px_14px_-10px_rgba(120,90,60,.4)]"
        >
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
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(63,54,46,.5)] p-6"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Nueva publicación"
            className="w-full max-w-[580px] overflow-hidden rounded-[24px] border border-line bg-[#FBF4EC] shadow-[0_20px_50px_-24px_rgba(63,54,46,.35)]"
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
                Nueva publicación
              </span>
              <button
                type="button"
                onClick={handlePublish}
                className="cursor-pointer text-[15px] font-extrabold text-accent"
              >
                Publicar
              </button>
            </div>

            <div className="px-[26px] py-6">
              <div className={labelClass}>PARA</div>
              <div
                className={`flex flex-wrap gap-[9px] ${
                  errors.audience ? "mb-[6px]" : "mb-[22px]"
                }`}
              >
                {children.map((child, index) => {
                  const selected = form.childIds.includes(child.id);
                  return (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() => toggleChild(child.id)}
                      autoFocus={index === 0}
                      className={`${chipBaseClass} py-[6px] pr-[14px] pl-[6px] ${
                        selected ? chipSelectedClass : chipUnselectedClass
                      }`}
                    >
                      <span
                        className="flex h-[26px] w-[26px] items-center justify-center rounded-full font-display text-[13px] font-semibold"
                        style={{
                          backgroundColor: child.avatarBg,
                          color: child.avatarColor,
                        }}
                      >
                        {child.initial}
                      </span>
                      {child.firstName}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={toggleWholeClassroom}
                  className={`${chipBaseClass} px-4 py-[6px] ${
                    form.wholeClassroom
                      ? chipSelectedClass
                      : chipUnselectedClass
                  }`}
                >
                  Toda la sala
                </button>
              </div>
              {errors.audience && (
                <p className={`mb-[22px] ${errorClass}`}>{errors.audience}</p>
              )}

              <div className={labelClass}>TIPO</div>
              <div
                className={`flex flex-wrap gap-[9px] ${
                  errors.type ? "mb-[6px]" : "mb-[22px]"
                }`}
              >
                {postTypes.map((postType) => {
                  const selected = form.type === postType.value;
                  return (
                    <button
                      key={postType.value}
                      type="button"
                      onClick={() => selectType(postType.value)}
                      className={`cursor-pointer rounded-full px-4 py-2 text-[13.5px] font-extrabold ${
                        postType.className
                      } ${selected ? "ring-[2.5px] ring-[#3F362E]" : ""}`}
                    >
                      {postType.label}
                    </button>
                  );
                })}
              </div>
              {errors.type && (
                <p className={`mb-[22px] ${errorClass}`}>{errors.type}</p>
              )}

              <label htmlFor="new-post-description" className={labelClass}>
                DESCRIPCIÓN
              </label>
              <textarea
                id="new-post-description"
                value={form.description}
                onChange={(event) => updateDescription(event.target.value)}
                placeholder="Contá cómo le fue hoy…"
                className={`min-h-[120px] w-full resize-y rounded-[14px] border-[1.5px] bg-white px-4 py-[14px] text-[15px] leading-[1.5] text-foreground placeholder:text-[#B6A99B] focus:outline-none ${
                  errors.description
                    ? "border-accent"
                    : "mb-[22px] border-[#EADFD0]"
                }`}
              />
              {errors.description && (
                <p className={`mb-[22px] mt-[6px] ${errorClass}`}>
                  {errors.description}
                </p>
              )}

              <div className={labelClass}>FOTOS</div>
              <div className="flex gap-3">
                <div className="flex h-24 w-24 flex-none items-center justify-center rounded-[14px] border border-line bg-[#F4ECE1] text-[#CBB89F]">
                  <svg
                    width="26"
                    height="26"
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
                </div>
                <div className="flex h-24 w-24 flex-none cursor-pointer flex-col items-center justify-center gap-[6px] rounded-[14px] border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] text-[#B0A290]">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#C5503A"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  <span className="text-[12px]">Agregar</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
