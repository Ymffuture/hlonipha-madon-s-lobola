import { CalendarDays, CalendarPlus, Clock, MapPin, Shirt, Phone, Navigation } from "lucide-react";
import { formatEventDate, isEventOver, mapsUrl, type EventSettings } from "@/lib/event";
import { downloadCalendarInvite } from "@/lib/calendar";
import { Countdown } from "./Countdown";
import { VoteDayBanner } from "./VoteDayBanner";
import { CountdownBackground } from "./CountdownBackground";
import { Floral, SectionTitle } from "./Ornament";
import { FadeIn, Typewriter } from "./Motion";

export function Details({ settings }: { settings: EventSettings }) {
  const { date, time } = formatEventDate(settings.event_datetime);
  const over = isEventOver(settings.event_datetime);
  const allItems = [
    { icon: CalendarDays, label: "Date", value: date },
    { icon: Clock, label: "Time", value: time },
    { icon: MapPin, label: "Venue", value: settings.venue },
    { icon: Shirt, label: "Dress code", value: settings.dress_code },
    { icon: Phone, label: "RSVP contact", value: settings.rsvp_contact, href: `tel:${settings.rsvp_contact.replace(/\s/g, "")}` },
  ];
  // Once it is over, RSVP contact is no longer needed.
  const items = over ? allItems.filter((i) => i.label !== "RSVP contact") : allItems;
  return (
    <>
      <section id="invitation" className="relative scroll-mt-4 px-6 py-24">
        <Floral className="absolute left-4 top-10 h-24 w-24 opacity-40 sm:h-32 sm:w-32" />
        <Floral className="absolute bottom-10 right-4 h-24 w-24 opacity-40 sm:h-32 sm:w-32" />
        <FadeIn className="mx-auto max-w-2xl text-center">
          <SectionTitle eyebrow="United by Love, Joined by Family" title="Love, Family & Tradition" />
          <Typewriter text={over ? `With grateful hearts, our families thank you for celebrating the union of ${settings.couple_names}. We honoured love, family and tradition with ululation and shared blessings as two families became one.` : settings.welcome_message} className="block whitespace-pre-line font-display text-xl leading-relaxed text-foreground/90 sm:text-2xl" />
          <p className="mt-8 font-script text-4xl text-gold">{settings.couple_names}</p>
        </FadeIn>
      </section>

      <CountdownBackground className="px-6 py-20">
        <div className="mx-auto max-w-3xl">
          <FadeIn>
            <SectionTitle eyebrow={over ? "What a day" : "Counting down"} title={over ? "We Celebrated" : "Until We Celebrate"} light />
          </FadeIn>
          <VoteDayBanner />
          <Countdown iso={settings.event_datetime} />
          <p className="mt-4 text-center text-xs text-ivory/80">{over ? `Celebrated on ${date}` : "South Africa Standard Time (Johannesburg)"}</p>
          {!over && <FadeIn delay={0.15} className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => downloadCalendarInvite(settings)}
              className="inline-flex items-center gap-2 rounded-full border border-ivory/60 px-7 py-3 text-xs uppercase tracking-[0.25em] text-ivory backdrop-blur-sm transition hover:bg-ivory/10"
            >
              <CalendarPlus className="h-4 w-4 text-gold" aria-hidden="true" />
              Download calendar invitation
            </button>
          </FadeIn>}
        </div>
      </CountdownBackground>

      <section className="px-6 py-24">
        <div className="mx-auto max-w-4xl">
          <FadeIn>
            <SectionTitle eyebrow={over ? "How it was" : "The details"} title={settings.event_name} />
          </FadeIn>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(({ icon: Icon, label, value, href }, i) => (
              <FadeIn key={label} delay={i * 0.08} className="h-full">
                <div className="h-full rounded-xl border border-border bg-card p-6 text-center shadow-card">
                  <Icon className="mx-auto h-6 w-6 text-gold" aria-hidden="true" />
                  <p className="mt-3 text-xs uppercase tracking-[0.25em] text-muted-foreground">{label}</p>
                  {href ? (
                    <a href={href} className="mt-2 block font-display text-xl text-foreground underline-offset-4 hover:underline">{value}</a>
                  ) : (
                    <p className="mt-2 font-display text-xl text-foreground">{value}</p>
                  )}
                </div>
              </FadeIn>
            ))}
            {!over && <FadeIn delay={items.length * 0.08} className="h-full">
              <a
                href={mapsUrl(settings.venue)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full flex-col items-center justify-center gap-2 rounded-xl bg-primary p-6 text-primary-foreground shadow-card transition hover:brightness-110"
              >
                <Navigation className="h-6 w-6 text-gold" aria-hidden="true" />
                <span className="text-sm uppercase tracking-[0.25em]">Get Directions</span>
              </a>
            </FadeIn>}
          </div>
        </div>
      </section>
    </>
  );
}
