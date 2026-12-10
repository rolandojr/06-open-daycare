export type ParentStatus = "active" | "pending";

export interface Parent {
  id: string;
  name: string;
  role: string; // "Mamá" | "Papá"
  detail: string; // "activa" | "invitación enviada"
  status: ParentStatus;
  initial: string;
  avatarBg: string;
  statusLabel: string; // "ACTIVA" | "PENDIENTE"
  statusBadgeBg: string;
  statusBadgeColor: string;
}

export type BadgeType = "allergy" | "action";

export interface ChildBadge {
  type: BadgeType;
  label: string; // "MANÍ" | "LACTOSA" | "VINCULAR"
  bg: string;
  color: string;
}

export interface Child {
  id: number; // identificador numérico (1..8)
  firstName: string;
  lastName: string;
  age: number;
  classroom: string;
  birthDate: string;
  enrollmentDate: string;
  initial: string;
  avatarBg: string;
  avatarColor: string;
  parentCount: number; // conteo según el mockup; la BD lo derivará de la relación
  allergies?: string;
  notes?: string;
  linkedParents: Parent[];
  badges: ChildBadge[];
}

export const children: Child[] = [
  {
    id: 1,
    firstName: "Mateo",
    lastName: "Fernández",
    age: 3,
    classroom: "Soles",
    birthDate: "12 mar 2022",
    enrollmentDate: "feb 2025",
    initial: "M",
    avatarBg: "#A9D9E8",
    avatarColor: "#1F7A93",
    parentCount: 2,
    allergies: "Alergia al maní. Evitar frutos secos.",
    notes: "Lleva inhalador en la mochila.",
    linkedParents: [
      {
        id: "lucia-fernandez",
        name: "Lucía Fernández",
        role: "Mamá",
        detail: "activa",
        status: "active",
        initial: "L",
        avatarBg: "#C9B6E8",
        statusLabel: "ACTIVA",
        statusBadgeBg: "#CFEBD8",
        statusBadgeColor: "#3E9B6C",
      },
      {
        id: "diego-fernandez",
        name: "Diego Fernández",
        role: "Papá",
        detail: "invitación enviada",
        status: "pending",
        initial: "D",
        avatarBg: "#A9C7E8",
        statusLabel: "PENDIENTE",
        statusBadgeBg: "#F7E7A6",
        statusBadgeColor: "#9A7B1E",
      },
    ],
    badges: [{ type: "allergy", label: "MANÍ", bg: "#FBD8CC", color: "#D9684A" }],
  },
  {
    id: 2,
    firstName: "Sofía",
    lastName: "Méndez",
    age: 2,
    classroom: "Soles",
    birthDate: "22 ene 2024",
    enrollmentDate: "mar 2025",
    initial: "S",
    avatarBg: "#F4B8CC",
    avatarColor: "#C44A7A",
    parentCount: 1,
    linkedParents: [],
    badges: [],
  },
  {
    id: 3,
    firstName: "Benjamín",
    lastName: "Ruiz",
    age: 3,
    classroom: "Soles",
    birthDate: "5 jul 2023",
    enrollmentDate: "sep 2024",
    initial: "B",
    avatarBg: "#B9DEC4",
    avatarColor: "#3E8B62",
    parentCount: 2,
    linkedParents: [],
    badges: [],
  },
  {
    id: 4,
    firstName: "Valentina",
    lastName: "Soto",
    age: 2,
    classroom: "Soles",
    birthDate: "14 sep 2024",
    enrollmentDate: "feb 2025",
    initial: "V",
    avatarBg: "#F4DC8E",
    avatarColor: "#9A7B1E",
    parentCount: 0,
    linkedParents: [],
    badges: [{ type: "action", label: "VINCULAR", bg: "#F9D2DE", color: "#C56486" }],
  },
  {
    id: 5,
    firstName: "Tomás",
    lastName: "Díaz",
    age: 3,
    classroom: "Soles",
    birthDate: "30 nov 2023",
    enrollmentDate: "ene 2025",
    initial: "T",
    avatarBg: "#C9B6E8",
    avatarColor: "#7B5FC0",
    parentCount: 1,
    linkedParents: [],
    badges: [{ type: "allergy", label: "LACTOSA", bg: "#FBD8CC", color: "#D9684A" }],
  },
  {
    id: 6,
    firstName: "Emma",
    lastName: "Castro",
    age: 2,
    classroom: "Soles",
    birthDate: "9 may 2024",
    enrollmentDate: "abr 2025",
    initial: "E",
    avatarBg: "#F4B8CC",
    avatarColor: "#C44A7A",
    parentCount: 1,
    linkedParents: [],
    badges: [],
  },
  {
    id: 7,
    firstName: "Lucas",
    lastName: "Romero",
    age: 3,
    classroom: "Soles",
    birthDate: "17 feb 2023",
    enrollmentDate: "ago 2024",
    initial: "L",
    avatarBg: "#A9D9E8",
    avatarColor: "#1F7A93",
    parentCount: 1,
    linkedParents: [],
    badges: [],
  },
  {
    id: 8,
    firstName: "Olivia",
    lastName: "Vega",
    age: 2,
    classroom: "Soles",
    birthDate: "26 jun 2024",
    enrollmentDate: "may 2025",
    initial: "O",
    avatarBg: "#B9DEC4",
    avatarColor: "#3E8B62",
    parentCount: 1,
    linkedParents: [],
    badges: [],
  },
];
