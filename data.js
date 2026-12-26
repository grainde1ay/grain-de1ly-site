const STICKERS_DIR = "stickers/";
const GIGS_DIR = "gigs/";
const SETS_DIR = "dj-sets/";

const sticker = (name) => `${STICKERS_DIR}${name}`;
const gig = (name) => `${GIGS_DIR}${name}`;
const setAsset = (name) =>
  /^https?:\/\//i.test(name) || name === "track.mp3" ? name : `${SETS_DIR}${name}`;

window.SITE_DATA = {
  formspreeEndpoint: "",

  partners: [
    { label: "DANCÆ", url: "https://www.dancaeberlin.com/" },
    { label: "DANCÆ Program", url: "https://www.dancaeberlin.com/program" },
    { label: "ARTCLUB × ALÉYA", url: "https://artclub.wtf/events/artclub-x-aleya-x-sos" },
    { label: "Studio IIII", url: "https://artclub.wtf/events/artclub-x-aleya-after-the-show-studio-iiii" }
  ],

  workCases: [
    {
      num: "01 · 2025– · BERLIN",
      title: "DANCÆ — Techno-Ballet & Art Productions",
      venue: "Monopol · Kant-Garagen",
      tags: ["Stage & Lighting", "Art Logistics", "Advancing", "Ticketing"],
      openByDefault: true,
      ownedLabel: "Owned",
      ownedText: "6 multi-night runs (220+ guests/night): rigs, art install, Universe/Ticket Tailor, artist care.",
      collabLabel: "Talent & Studios",
      collabText: "Encor, AUSGANG, Dominic Kießling, BBA, Sven Marquardt, Florian Hetz; Chlär, Norman Nodge, NDT & Berlin ballet.",
      clipGroup: "dancae",
      clipBtnLabel: "▶ DANCÆ Clips",
      links: [
        { label: "Site ↗", url: "https://www.dancaeberlin.com/" },
        { label: "Program ↗", url: "https://www.dancaeberlin.com/program" }
      ]
    },
    {
      num: "02 · 2025– · BERLIN",
      title: "ARTCLUB × ALÉYA — Activations & Nightlife",
      venue: "Fashion Week · Art Week · Galleries",
      tags: ["Comms", "Guestlist", "Ops"],
      ownedLabel: "Owned",
      ownedText: "Social/comms lead, collaborator logistics, guestlists, and floor ops (~400-guest formats).",
      collabLabel: "Scope",
      collabText: "Digital rollout to on-site door/floor execution across galleries and clubs.",
      clipGroup: "aleya",
      clipBtnLabel: "▶ ALÉYA Clips",
      links: [
        { label: "SOS ↗", url: "https://artclub.wtf/events/artclub-x-aleya-x-sos" },
        { label: "Studio IIII ↗", url: "https://artclub.wtf/events/artclub-x-aleya-after-the-show-studio-iiii" }
      ]
    },
    {
      num: "03 · 2024–2025 · BERLIN",
      title: "RSO · ELSE · Catalonia Hotels",
      venue: "Club & Hotel Ops",
      tags: ["Venue Ops", "HACCP", "Logistics"],
      ownedLabel: "Track Record",
      ownedText: "Catalonia intern (2024), ELSE bar back (2024–25), RSO bar runner (2024–25).",
      collabLabel: "Value",
      collabText: "Peak-capacity flow, BOH supply, HACCP, 04:00 troubleshooting."
    },
    {
      num: "04 · 2020–2022 · DEHRADUN",
      title: "Mascot Model Management",
      venue: "Fashion Week & Festivals (100+)",
      tags: ["Stage Flow", "Scheduling"],
      ownedLabel: "Owned",
      ownedText: "Junior Production Assistant: cueing, schedules, talent call sheets.",
      collabLabel: "Base",
      collabText: "Multi-day festival discipline prior to Berlin M.A."
    }
  ],

  floatingClips: {
    artist: [
      { type: "video", title: "Sensorium", stamp: "15/11/98 · 03:20", sources: [gig("gig3.mp4"), gig("gig3.MOV")] },
      { type: "video", title: "Sensorium", stamp: "15/11/98 · 03:35", sources: [gig("gig4.mp4"), gig("gig4.MOV")] },
      { type: "video", title: "Berlin Gig", stamp: "26/12/26 · 03:10", sources: [gig("gig5.mp4")] },
      { type: "video", title: "Berlin Gig", stamp: "26/12/26 · 03:30", sources: [gig("gig6.mp4")] },
      { type: "video", title: "Berlin Gig", stamp: "26/12/26 · 03:50", sources: [gig("gig7.mp4")] }
    ],
    dancae: [
      { type: "video", title: "DANCÆ · Monopol", stamp: "STAGE OPS", sources: ["dancae-clip1.mp4", "dancae-clip1.MOV"] },
      { type: "image", title: "DANCÆ · Kant-Garagen", stamp: "ART PLACEMENT", sources: ["dancae-clip2.jpg", "dancae-clip2.webp"] },
      { type: "video", title: "DANCÆ · Live Run", stamp: "220+ GUESTS", sources: ["dancae-clip3.mp4", "dancae-clip3.MOV"] }
    ],
    aleya: [
      { type: "video", title: "ALÉYA · Nightlife", stamp: "FLOOR & LIST", sources: ["aleya-clip1.mp4", "aleya-clip1.MOV"] },
      { type: "image", title: "ALÉYA · Studio IIII", stamp: "ART/FASHION WEEK", sources: ["aleya-clip2.jpg", "aleya-clip2.webp"] },
      { type: "video", title: "ALÉYA · Comms", stamp: "CURATION", sources: ["aleya-clip3.mp4", "aleya-clip3.MOV"] }
    ]
  },

  deckSets: {
    picks: [
      { title: "1. Grain De1ay — Wiesenstraße", src: setAsset("track.mp3"), len: "04:12", cover: sticker("kid-sticker.png"), meta: "128 BPM · AIFF" },
      { title: "2. Quelza — Cloud Cream", src: setAsset("pick2.mp3"), len: "05:40", cover: setAsset("cover-pick2.jpg"), meta: "132 BPM · WAV" },
      { title: "3. Claudio PRC — Ebony Feathers", src: setAsset("pick3.mp3"), len: "06:18", cover: setAsset("cover-pick3.jpg"), meta: "134 BPM · AIFF" },
      { title: "4. Peryl — Specular Echoes", src: setAsset("pick4.mp3"), len: "05:25", cover: setAsset("cover-pick4.jpg"), meta: "135 BPM · WAV" },
      { title: "5. Marcel Dettmann — Dawning", src: setAsset("pick5.mp3"), len: "06:04", cover: setAsset("cover-pick5.jpg"), meta: "136 BPM · AIFF" }
    ],
    scTracks: [
      { title: "SC 1 — Soupbowl", src: setAsset("track.mp3"), len: "04:12", cover: sticker("kid-sticker.png"), meta: "SC · AIFF" },
      { title: "SC 2 — Standing Eyes of the Stairs", src: setAsset("pick2.mp3"), len: "05:40", cover: setAsset("cover-pick2.jpg"), meta: "SC · OPENER" }
    ],
    scSets: [
      { title: "SC Set — 03:00–04:00 Peak", src: setAsset("pick4.mp3"), len: "58:00", cover: setAsset("cover-pick4.jpg"), meta: "CDJ-3000" }
    ],
    vault: [
      { title: "Vault 01 — AVA Unreleased", src: setAsset("track.mp3"), len: "60:00", cover: sticker("gig-sticker.png"), meta: "134–138 BPM" },
      { title: "Vault 02 — Sensorium Late", src: setAsset("pick4.mp3"), len: "72:00", cover: sticker("gig-sticker.png"), meta: "132–136 BPM" },
      { title: "Vault 03 — Wedding Tape", src: setAsset("pick5.mp3"), len: "54:00", cover: sticker("kid-sticker.png"), meta: "GOLDEN RATIO" }
    ]
  },

  scDescriptions: {
    tracks: `This is to the sacred dance floor, where there is no past and we don’t plan our future all we have is now and to be in ‘now’ you have to lock in!!

To dissolve our boundaries until we are no longer a room full of individuals, but one living, breathing field of energy.

When you lock in you become one with the speakers and the collective bubble of energy. Opening a portal is a tough job and sometimes we are not enough do it with our energies. So we gather every weekend, when thumping of our foot makes a unison with some big ass speakers that ignite a certain frequency collectively.

Its a journey to go within deeper and more deeper, deeper and I repeat deeper!!! and when you go deeper you find there is nothingness and in that sea of nothingness you will find your real self, the real you without any filters.

Then you’ll ask yourself “am i happy with who i am ? am i happy with the people around me ? do i have a life or am i just living ?`,
    sets: "Deep, driving techno built on hypnotic rhythms, atmospheric depth, and intricate layering."
  },

  i18n: {
    en: {
      toggle: "EN | DE", audioOff: "AUDIO: OFF", audioOn: "AUDIO: ON", audioAbout: "AUDIO: ABOUT",
      download: "Download PDF", ready: "Ready",
      labels: {
        "win-main": "Grain_De1ay.exe", "win-sc-story": "SoundCloud_Stories.txt", "win-set": "YouTube Set",
        "win-work": "My Work", "win-clips": "Gig Clips", "win-about": "About Me",
        "win-contact": "XP Contact", "win-resume": "Resume.pdf"
      }
    },
    de: {
      toggle: "DE | EN", audioOff: "AUDIO: AUS", audioOn: "AUDIO: AN", audioAbout: "AUDIO: ÜBER",
      download: "PDF herunterladen", ready: "Bereit",
      labels: {
        "win-main": "Grain_De1ay.exe", "win-sc-story": "SoundCloud_Storys.txt", "win-set": "YouTube-Set",
        "win-work": "Meine Arbeit", "win-clips": "Gig-Clips", "win-about": "Über mich",
        "win-contact": "XP Kontakt", "win-resume": "Lebenslauf.pdf"
      }
    }
  }
};
