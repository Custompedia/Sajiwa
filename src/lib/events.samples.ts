import type { EventCopy, EventEntry } from "./events";

/*
 * Development-only sample events, so the many-card layout can be judged before
 * real announcements exist. Loaded only by getEvents() when NODE_ENV is
 * "development"; production code never imports this file. Every one is
 * badged "Sample" on screen and has an obviously made-up title.
 */

const venue = { name: "SAJIWA", address: "Jalan Puri Arga Golf, BSB City, Semarang", city: "BSB City, Semarang", mapsUrl: "https://www.google.com/maps/search/?api=1&query=Sajiwa+Gallery+BSB+City+Semarang" };
const hosts = [{ name: "SAJIWA", instagram: "https://www.instagram.com/bysajiwa/" }];
const about = (en: string, id: string) => ({ en: [en, "This is a sample event for layout review. It is not real."], id: [id, "Ini acara contoh untuk meninjau tata letak. Bukan acara sungguhan."] });

/** Made-up "About" sections, long enough to judge a full description. */
const SECTIONS = {
  en: [
    { title: "What to expect", text: ["A made-up programme in the showroom: a short welcome, time with the pieces on display, and an open conversation at the end. Nothing here is real; it only fills the layout."] },
    { title: "Who it's for", list: ["Architects and interior designers (pretend)", "Homeowners planning a build (pretend)", "Anyone curious about materials (pretend)"] },
    { title: "Practical info", list: ["Arrive ten minutes early (sample text).", "Parking in front of the building (sample text).", "Registration closes a day before (sample text)."] },
  ],
  id: [
    { title: "Yang akan Anda temui", text: ["Program karangan di showroom: sambutan singkat, waktu bersama karya yang dipajang, dan obrolan terbuka di akhir. Tidak ada yang sungguhan; hanya untuk mengisi tata letak."] },
    { title: "Untuk siapa", list: ["Arsitek dan desainer interior (pura-pura)", "Pemilik rumah yang sedang membangun (pura-pura)", "Siapa saja yang penasaran soal material (pura-pura)"] },
    { title: "Info praktis", list: ["Datang sepuluh menit lebih awal (teks contoh).", "Parkir di depan bangunan (teks contoh).", "Pendaftaran ditutup sehari sebelumnya (teks contoh)."] },
  ],
};

function copy(en: string, id: string, summaryEn: string, summaryId: string, body: { en: string[]; id: string[] }): Record<"en" | "id", EventCopy> {
  return {
    en: { title: en, summary: summaryEn, about: body.en, sections: SECTIONS.en, posterAlt: "Sample poster photo of the SAJIWA showroom" },
    id: { title: id, summary: summaryId, about: body.id, sections: SECTIONS.id, posterAlt: "Foto poster contoh dari showroom SAJIWA" },
  };
}

export const SAMPLE_EVENTS: EventEntry[] = [
  {
    slug: "sample-stone-evening",
    type: "talk",
    startsAt: "2026-12-12T16:00:00+07:00",
    endsAt: "2026-12-12T18:00:00+07:00",
    timezone: "Asia/Jakarta",
    venue,
    poster: "/home/showroom/stone-slabs.webp",
    sessions: [
      { name: "Gallery walk", startsAt: "2026-12-12T16:00:00+07:00", endsAt: "2026-12-12T16:45:00+07:00", format: "offline" },
      { name: "Talk", startsAt: "2026-12-12T17:00:00+07:00", endsAt: "2026-12-12T18:00:00+07:00", format: "hybrid", speakers: ["Sample Speaker A", "Sample Speaker B"] },
    ],
    hosts,
    lumaUrl: "https://luma.com",
    registration: "open",
    sample: true,
    copy: copy(
      "Sample Talk: An Evening of Imaginary Stone",
      "Contoh Talk: Malam Batu Khayalan",
      "A made-up talk to preview an upcoming card with sessions and a registration link.",
      "Talk karangan untuk melihat kartu acara mendatang dengan sesi dan tautan pendaftaran.",
      about("A made-up evening talk about stone.", "Talk malam karangan tentang batu."),
    ),
  },
  {
    slug: "sample-terrazzo-workshop",
    type: "workshop",
    startsAt: "2027-01-16T10:00:00+07:00",
    endsAt: "2027-01-16T13:00:00+07:00",
    timezone: "Asia/Jakarta",
    venue,
    poster: "/home/intro/terrazzo-floor.webp",
    speakers: ["Sample Maker"],
    hosts,
    registration: "full",
    sample: true,
    copy: copy(
      "Sample Workshop: Pretend Terrazzo",
      "Contoh Workshop: Terrazzo Pura-pura",
      "A made-up workshop that is full, to preview that state.",
      "Workshop karangan yang sudah penuh, untuk melihat keadaan itu.",
      about("A made-up hands-on workshop.", "Workshop praktik karangan."),
    ),
  },
  {
    slug: "sample-timber-exhibition",
    type: "exhibition",
    startsAt: "2027-02-06T10:00:00+07:00",
    endsAt: "2027-02-20T17:00:00+07:00",
    timezone: "Asia/Jakarta",
    venue,
    poster: "/home/showroom/wood-doors.webp",
    hosts,
    registration: "open",
    sample: true,
    copy: copy(
      "Sample Exhibition: Timber That Never Was",
      "Contoh Pameran: Kayu yang Tak Pernah Ada",
      "A made-up two-week exhibition, registered through WhatsApp.",
      "Pameran dua minggu karangan, pendaftaran lewat WhatsApp.",
      about("A made-up exhibition of timber pieces.", "Pameran karangan berisi karya kayu."),
    ),
  },
  {
    slug: "sample-material-morning",
    type: "talk",
    startsAt: "2027-03-06T09:30:00+07:00",
    endsAt: "2027-03-06T11:30:00+07:00",
    timezone: "Asia/Jakarta",
    venue,
    poster: "/home/showroom/lounge-table.webp",
    speakers: ["Sample Host"],
    hosts,
    registration: "closed",
    sample: true,
    copy: copy(
      "Sample Talk: A Fictional Material Morning",
      "Contoh Talk: Pagi Material Fiktif",
      "A made-up talk whose registration is closed.",
      "Talk karangan yang pendaftarannya sudah ditutup.",
      about("A made-up morning talk.", "Talk pagi karangan."),
    ),
  },
  {
    slug: "sample-atrium-tour",
    type: "tour",
    startsAt: "2027-03-20T15:00:00+07:00",
    endsAt: "2027-03-20T16:30:00+07:00",
    timezone: "Asia/Jakarta",
    venue,
    poster: "/home/showroom/atrium-tree.webp",
    hosts,
    registration: "open",
    sample: true,
    copy: copy(
      "Sample Tour: The Make-Believe Atrium",
      "Contoh Tur: Atrium Khayalan",
      "A made-up guided tour.",
      "Tur berpemandu karangan.",
      about("A made-up guided tour of the atrium.", "Tur berpemandu karangan di atrium."),
    ),
  },
  {
    slug: "sample-past-workshop",
    type: "workshop",
    startsAt: "2026-09-12T10:00:00+07:00",
    endsAt: "2026-09-12T12:00:00+07:00",
    timezone: "Asia/Jakarta",
    venue,
    poster: "/home/showroom/consult-corner.webp",
    hosts,
    registration: "closed",
    sample: true,
    copy: copy(
      "Sample Workshop: A Past That Never Happened",
      "Contoh Workshop: Masa Lalu yang Tak Pernah Terjadi",
      "A made-up past workshop, to fill the Past tab.",
      "Workshop lampau karangan, untuk mengisi tab Lampau.",
      about("A made-up past workshop.", "Workshop lampau karangan."),
    ),
  },
];
