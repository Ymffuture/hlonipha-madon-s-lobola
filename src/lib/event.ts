import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type EventSettings = Database["public"]["Tables"]["event_settings"]["Row"];
export type Rsvp = Database["public"]["Tables"]["rsvps"]["Row"];
export type Attendance = Database["public"]["Enums"]["attendance_status"];

export const ATTENDANCE_LABELS: Record<Attendance, string> = {
  attending: "Attending",
  not_attending: "Not attending",
  undecided: "Undecided",
};

export const ARRIVAL_OPTIONS = ["early", "on_time", "late"] as const;
export type Arrival = (typeof ARRIVAL_OPTIONS)[number];

export const ARRIVAL_LABELS: Record<Arrival, string> = {
  early: "Earlier than the start time",
  on_time: "On time",
  late: "A bit late (up to 1 hour)",
};

export const arrivalLabel = (v: string | null | undefined) => (v ? (ARRIVAL_LABELS[v as Arrival] ?? v) : "");

export const eventSettingsQuery = () =>
  queryOptions({
    queryKey: ["event-settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("event_settings").select("*").eq("id", 1).single();
      if (error) throw error;
      return data as EventSettings;
    },
    staleTime: 60_000,
  });

export const TIMEZONE = "Africa/Johannesburg";

export function formatEventDate(iso: string) {
  const d = new Date(iso);
  return {
    date: new Intl.DateTimeFormat("en-ZA", { timeZone: TIMEZONE, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d),
    time: new Intl.DateTimeFormat("en-ZA", { timeZone: TIMEZONE, hour: "numeric", minute: "2-digit", hour12: true }).format(d),
  };
}

/** Convert a UTC ISO string to a "YYYY-MM-DDTHH:mm" value in Johannesburg time (UTC+2, no DST). */
export function toJhbLocalInput(iso: string) {
  const d = new Date(new Date(iso).getTime() + 2 * 3600_000);
  return d.toISOString().slice(0, 16);
}
export function fromJhbLocalInput(v: string) {
  return new Date(`${v}:00+02:00`).toISOString();
}

export function applyTheme(s: Pick<EventSettings, "color_ivory" | "color_brown" | "color_gold" | "color_beige">) {
  if (typeof document === "undefined") return;
  const r = document.documentElement.style;
  const hex = /^#[0-9a-fA-F]{6}$/;
  if (hex.test(s.color_ivory)) r.setProperty("--ivory", s.color_ivory);
  if (hex.test(s.color_brown)) r.setProperty("--brown", s.color_brown);
  if (hex.test(s.color_gold)) r.setProperty("--gold", s.color_gold);
  if (hex.test(s.color_beige)) r.setProperty("--beige", s.color_beige);
}

export function mapsUrl(venue: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`;
}

/** Mask a phone number for the smart RSVP hint, e.g. 0723456789 -> 07******89. */
export function maskPhone(v: string) {
  const d = v.replace(/\D/g, "");
  if (d.length < 6) return "";
  return `${d.slice(0, 2)}${"*".repeat(Math.max(d.length - 4, 5))}${d.slice(-2)}`;
}

export const RSVP_ERRORS: Record<string, string> = {
  DUPLICATE_RSVP: "An RSVP with this phone number has already been received. Please contact us if you need to change it.",
  INVALID_NAME: "Please enter your full name.",
  INVALID_PHONE: "Please enter a valid phone number.",
  INVALID_EMAIL: "Please enter a valid email address.",
  INVALID_GUEST_COUNT: "Please choose a valid number of guests.",
  INVALID_ARRIVAL: "Please choose when you plan to arrive.",
};

export function rsvpErrorMessage(msg: string | undefined) {
  if (!msg) return "Something went wrong. Please try again.";
  const key = Object.keys(RSVP_ERRORS).find((k) => msg.includes(k));
  return key ? (RSVP_ERRORS[key] ?? "") : "We couldn't save your RSVP. Please check your connection and try again.";
}

/** Split "Tsakani, Rhulani" into trimmed, non-empty names (names are separated by commas). */
export const parseGuestNames = (text: string) =>
  text
    .split(",")
    .map((n) => n.trim())
    .filter(Boolean);

/** guest_count includes the person filling in the form, so they list guest_count - 1 other people. */
export const expectedGuestNames = (guestCount: number) => Math.max(0, guestCount - 1);

export type GuestNamesState = "complete" | "incomplete" | "too_many";

/** How many names are expected vs typed, and whether the list is complete. */
export function guestNamesStatus(guestCount: number, text: string) {
  const expected = expectedGuestNames(guestCount);
  const got = parseGuestNames(text).length;
  const state: GuestNamesState = got < expected ? "incomplete" : got > expected ? "too_many" : "complete";
  return { expected, got, state };
}

export const makeRsvpSchema = (max: number) =>
  z
    .object({
      full_name: z.string().trim().min(2, "Please enter your full name").max(120),
      phone: z
        .string()
        .trim()
        .regex(/^[+\d][\d\s()-]{6,19}$/, "Please enter a valid phone number")
        .refine((v) => v.replace(/\D/g, "").length >= 9, "Please enter a valid phone number"),
      email: z.string().trim().min(1, "Please enter your email address").email("Please enter a valid email").max(255),
      attendance: z.enum(["attending", "not_attending", "undecided"], { message: "Please choose your attendance" }),
      guest_count: z.number().int(),
      additional_guests: z.string().max(1000),
      dietary: z.string().max(500),
      accessibility: z.string().max(500),
      message: z.string().trim().min(2, "Please write a short message to the couple").max(1000),
      arrival_time: z.enum(["", ...ARRIVAL_OPTIONS]),
    })
    .refine((d) => d.attendance === "not_attending" || (d.guest_count >= 1 && d.guest_count <= max), {
      path: ["guest_count"],
      message: `Choose between 1 and ${max} guests`,
    })
    .superRefine((d, ctx) => {
      if (d.attendance === "not_attending" || d.guest_count <= 1) return;
      const { expected, got, state } = guestNamesStatus(d.guest_count, d.additional_guests);
      if (state === "complete") return;
      const message =
        got === 0
          ? "Additional guest names are required when bringing more than 1 guest"
          : state === "incomplete"
            ? `Incomplete: ${got} of ${expected} names. Add ${expected - got} more, separated by commas.`
            : `You listed ${got} names but chose ${d.guest_count} guests (including you). Remove a name or raise the guest count.`;
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["additional_guests"], message });
    })
    .refine((d) => d.attendance !== "attending" || d.arrival_time !== "", {
      path: ["arrival_time"],
      message: "Please tell us when you plan to arrive",
    });

const csvCell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

export function rsvpsToCsv(rows: Rsvp[]) {
  const headers = ["Full name", "Phone", "Email", "Attendance", "Arrival", "Guests", "Additional guests", "Dietary", "Accessibility", "Message", "Submitted", "Updated"];
  const lines = rows.map((r) =>
    [r.full_name, r.phone, r.email, ATTENDANCE_LABELS[r.attendance], arrivalLabel(r.arrival_time), r.guest_count, r.additional_guests, r.dietary, r.accessibility, r.message, r.created_at, r.updated_at]
      .map(csvCell)
      .join(","),
  );
  return [headers.map(csvCell).join(","), ...lines].join("\r\n");
}

export function computeStats(rows: Rsvp[]) {
  const attending = rows.filter((r) => r.attendance === "attending");
  return {
    responses: rows.length,
    attendingResponses: attending.length,
    expected: attending.reduce((n, r) => n + r.guest_count, 0),
    declines: rows.filter((r) => r.attendance === "not_attending").length,
    undecided: rows.filter((r) => r.attendance === "undecided").length,
  };
}

export const EVENT_DATE_ISO = "2026-12-22T10:30:00+02:00";

/** True once the event's calendar day (Johannesburg) has ended. */
export function isEventOver(iso: string = EVENT_DATE_ISO, now: number = Date.now()) {
  const day = (v: number | string) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(v));
  return day(now) > day(iso);
}
