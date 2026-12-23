import { Link } from "@tanstack/react-router";
import { isEventOver, type EventSettings } from "@/lib/event";
import { VideoBackground } from "./VideoBackgroundfooter";
import { VisitorCounter } from "./VisitorCounter";
import { StatsMarquee } from "./StatsMarquee";

export function Footer({ settings }: { settings?: EventSettings | undefined }) {
  return (
    <footer className="relative overflow-hidden text-ivory">
      <VideoBackground pauseOffscreen />
      <div className="footer-overlay absolute inset-0" />
      <div className="pattern-band relative" />
      <div className="relative mx-auto max-w-3xl px-6 py-28 text-center">
        <p className="font-script text-6xl text-gold-gradient">{settings?.monogram ?? "H & M"}</p>
        <p className="mt-4 font-display text-2xl italic">{isEventOver(settings?.event_datetime) ? "Two families became one. Inkomu!" : "Two families, one heart."}</p>
        <p className="mt-6 text-xs uppercase tracking-[0.35em] text-beige">22 · 12 · 2026 · Tzaneen</p>
        {settings && !isEventOver(settings.event_datetime) && (
          <a href={`tel:${settings.rsvp_contact.replace(/\s/g, "")}`} className="mt-6 inline-block text-sm text-beige underline-offset-4 hover:underline">
            RSVP enquiries: {settings.rsvp_contact}
          </a>
        )}
        {/*  <VisitorCounter className="mt-10" />*/} 
        <div className="mt-6">
          <Link to="/admin" className="text-[11px] uppercase tracking-[0.3em] text-beige/60 hover:text-beige">Admin</Link>
        </div>
      </div>
      <StatsMarquee className="relative" />
    </footer>
  );
}
