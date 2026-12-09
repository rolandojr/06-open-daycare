export type PostKind = "achievement" | "activity" | "announcement";

export interface FeedPost {
  id: string;
  kind: PostKind;
  title: string; // "Mateo" | "Anuncio general"
  time: string; // "14:20"
  byline: string; // "publicado por vos"
  audience: string; // "Para: familia de Mateo" | "Para: toda la sala"
  body: string;
  photoLabel?: string; // solo "activity": "Foto · pintando con témperas"
  hearts: number;
  comments: number;
}

export const currentUser = {
  initial: "C",
  name: "Caro Giménez",
  role: "Maestra · Soles",
};

export const classroom = {
  eyebrow: "GUARDERÍA · SALA SOLES",
  greeting: "Buenas, Caro",
  summary: "12 niños · martes 17 jun",
};

export const posts: FeedPost[] = [
  {
    id: "mateo-achievement",
    kind: "achievement",
    title: "Mateo",
    time: "14:20",
    byline: "publicado por vos",
    audience: "Para: familia de Mateo",
    body: "¡Usó el orinal solito por primera vez! Estaba feliz de contárselo a todos. Un gran paso.",
    hearts: 3,
    comments: 1,
  },
  {
    id: "mateo-activity",
    kind: "activity",
    title: "Mateo",
    time: "09:40",
    byline: "publicado por vos",
    audience: "Para: familia de Mateo",
    body: "Pintamos con témperas esta mañana. Mateo eligió el azul para todo y se concentró un montón mezclando colores.",
    photoLabel: "Foto · pintando con témperas",
    hearts: 5,
    comments: 2,
  },
  {
    id: "general-announcement",
    kind: "announcement",
    title: "Anuncio general",
    time: "07:50",
    byline: "publicado por vos",
    audience: "Para: toda la sala",
    body: "El viernes salimos al parque por la mañana. Recuerden mandar gorra y una botellita de agua.",
    hearts: 8,
    comments: 0,
  },
];
