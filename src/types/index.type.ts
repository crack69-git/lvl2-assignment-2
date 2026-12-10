export type Role = "organizer"|"attandee"
export const Users = {
    attandee:"attandee",
    organizer:"organizer"
} as const

export type EventParams = {
    id: string;
};

export type UpdateEventPayload = {
    title?: string;
    description?: string;
    category?: string;
    date?: string;
    location?: string;
    total_seats?: number;
    available_seats?: number;
    price?: number;
};
