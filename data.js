/* =========================================================================
   GRAIN DE1AY / ABHIMANYU SINGH — SINGLE DATA CONTROL PANEL
   Edit links, work clippings, or Vault DJ set URLs here without touching app.js
   ========================================================================= */

window.SITE_DATA = {
  // Optional: paste your Formspree endpoint URL to share SoundCloud comments across devices
  formspreeEndpoint: "",

  // Top Partner Verification Strip in My Work
  partners: [
    { label: "DANCÆ Berlin", url: "https://www.dancaeberlin.com/" },
    { label: "DANCÆ Program", url: "https://www.dancaeberlin.com/program" },
    { label: "ARTCLUB × ALÉYA × SOS", url: "https://artclub.wtf/events/artclub-x-aleya-x-sos" },
    { label: "ARTCLUB × ALÉYA Studio IIII", url: "https://artclub.wtf/events/artclub-x-aleya-after-the-show-studio-iiii" }
  ],

  // Selected Productions inside My Work (#win-work)
  workCases: [
    {
      num: "CASE 01 · JAN 2025 – PRESENT · BERLIN",
      title: "DANCÆ — Multi-Night Techno-Ballet & Art Productions",
      venue: "Monopol · Kant-Garagen · Berlin",
      tags: ["Stage & Lighting", "Fine Art Logistics", "Artist Advancing", "Ticketing Ops"],
      openByDefault: true,
      ownedLabel: "What I Owned",
      ownedText:
        "Managed end-to-end production for 6 multi-night events (220+ guests/night), coordinating sound & lighting rigs, fine art installations, ticketing (Universe.com & Ticket Tailor), and on-site artist care.",
      collabLabel: "Collaborators & Talent",
      collabText:
        "Art placement with Encor Studio, AUSGANG Studio, Dominic Kießling, BBA Gallery, Sven Marquardt & Florian Hetz. Advanced 15+ performers incl. Chlär, Norman Nodge, Marlon Ferry, Kasia Kucharska, and dancers from NDT, Stuttgart Ballet, Staatsballett Berlin, Semperoper Dresden & Deutsche Oper Berlin.",
      clipGroup: "dancae",
      clipBtnLabel: "▶ Launch DANCÆ Clippings (Floating)",
      links: [
        { label: "DANCÆ Website ↗", url: "https://www.dancaeberlin.com/" },
        { label: "DANCÆ Program Archive ↗", url: "https://www.dancaeberlin.com/program" }
      ]
    },
    {
      num: "CASE 02 · JUL 2025 – PRESENT · BERLIN",
      title: "ARTCLUB × ALÉYA — Cultural Activations, Galleries & Nightlife",
      venue: "Berlin Fashion Week · Berlin Art Week · Gallery & Club Formats",
      tags: ["Comms & Social Strategy", "Guestlist Architecture", "Collaborator Ops", "Floor Management"],
      openByDefault: false,
      ownedLabel: "What I Owned",
      ownedText:
        "Project-based Events & Production Coordinator leading social media & communications strategy for ALÉYA, directing artist/collaborator logistics, building promotional channels and curated guest lists.",
      collabLabel: "Execution Scope",
      collabText:
        "Bridged digital rollout with on-site floor operations across Berlin Fashion Week, Berlin Art Week, gallery exhibitions, and nightlife formats (incl. ~400-guest MARMORBAR & Studio IIII events).",
      clipGroup: "aleya",
      clipBtnLabel: "▶ Launch ALÉYA Clippings (Floating)",
      links: [
        { label: "ARTCLUB × ALÉYA × SOS ↗", url: "https://artclub.wtf/events/artclub-x-aleya-x-sos" },
        { label: "After the Show @ Studio IIII ↗", url: "https://artclub.wtf/events/artclub-x-aleya-after-the-show-studio-iiii" }
      ]
    },
    {
      num: "CASE 03 · 2024 – 2025 · BERLIN",
      title: "High-Volume Club & Hotel Operations — RSO · ELSE · Catalonia Hotels",
      venue: "Berlin Nightlife & Hospitality Operations",
      tags: ["Live Venue Ops", "HACCP F&B", "Peak-Pressure Logistics"],
      openByDefault: false,
      ownedLabel: "Venue Track Record",
      ownedText:
        "Hospitality & Event Operations Assistant Intern at Catalonia Hotels & Resorts (02/2024–09/2024), Bar Back at ELSE Event GmbH (03/2024–09/2025), and Bar Runner at RSO (09/2024–03/2025).",
      collabLabel: "Operational Value",
      collabText:
        "Ground-level fluency in how Berlin clubs and hotels actually run under peak capacity—crowd flow, back-of-house supply chains, HACCP compliance, and calm troubleshooting at 04:00 AM.",
      links: []
    },
    {
      num: "CASE 04 · SEP 2020 – JAN 2022 · DEHRADUN",
      title: "Mascot Model Management — Fashion Week & Multi-Day Music Festivals",
      venue: "Dehradun Fashion Week · 100+ Participants",
      tags: ["Stage & Backstage Flow", "Festival Scheduling", "Talent Coordination"],
      openByDefault: false,
      ownedLabel: "What I Owned",
      ownedText:
        "Full-time Junior Production Assistant coordinating Dehradun Fashion Week and multi-day music festivals for 100+ participants, managing stage cueing, schedules, and talent call sheets.",
      collabLabel: "Foundation",
      collabText:
        "Built early multi-day festival production discipline before relocating to Berlin for graduate studies in International Tourism, Hospitality & Event Management.",
      links: []
    }
  ],

  // 2-Channel Floating Media Clippings
  // - "artist": bounces across the desktop (Gig Clips)
  // - "dancae" & "aleya": edge-cascade draggable XP frames around My Work
  floatingClips: {
    artist: [
      { type: "video", title: "AVA Club - Berlin 2026", stamp: "14/11/98 · 02:40", sources: ["gig1.MP4", "gig1.mp4"] },
      { type: "video", title: "AVA Club - Berlin 2026", stamp: "14/11/98 · 03:05", sources: ["gig2.MP4", "gig2.mp4"] },
      { type: "video", title: "Sensorium Club - Berlin 2026", stamp: "15/11/98 · 03:20", sources: ["gig3.MOV", "gig3.mp4"] },
      { type: "video", title: "Sensorium Club - Berlin 2026", stamp: "15/11/98 · 03:35", sources: ["gig4.MOV", "gig4.mp4"] },
      { type: "video", title: "Berlin Gig - 2026", stamp: "26/12/26 · 03:10", sources: ["gig5.mp4"] },
      { type: "video", title: "Berlin Gig - 2026", stamp: "26/12/26 · 03:30", sources: ["gig6.mp4"] },
      { type: "video", title: "Berlin Gig - 2026", stamp: "26/12/26 · 03:50", sources: ["gig7.mp4"] }
    ],
    dancae: [
      {
        type: "video",
        title: "DANCÆ · Monopol",
        stamp: "MODALITIES OF ME · STAGE OPS",
        sources: ["dancae-clip1.mp4", "dancae-clip1.MOV"],
        fallbackNote: "Upload dancae-clip1.mp4 (720p loop) to repo root"
      },
      {
        type: "image",
        title: "DANCÆ · Kant-Garagen",
        stamp: "KÖRPERFABRIK · ART PLACEMENT",
        sources: ["dancae-clip2.jpg", "dancae-clip2.webp", "dancae-clip2.png"],
        fallbackNote: "Upload dancae-clip2.jpg / .webp to repo root"
      },
      {
        type: "video",
        title: "DANCÆ · Live Run",
        stamp: "ARTIST CARE · 220+ GUESTS",
        sources: ["dancae-clip3.mp4", "dancae-clip3.MOV"],
        fallbackNote: "Upload dancae-clip3.mp4 (720p loop) to repo root"
      }
    ],
    aleya: [
      {
        type: "video",
        title: "ARTCLUB × ALÉYA · Nightlife",
        stamp: "MARMORBAR · FLOOR & GUESTLIST",
        sources: ["aleya-clip1.mp4", "aleya-clip1.MOV"],
        fallbackNote: "Upload aleya-clip1.mp4 (720p loop) to repo root"
      },
      {
        type: "image",
        title: "ARTCLUB × ALÉYA · Studio IIII",
        stamp: "BERLIN ART / FASHION WEEK",
        sources: ["aleya-clip2.jpg", "aleya-clip2.webp", "aleya-clip2.png"],
        fallbackNote: "Upload aleya-clip2.jpg / .webp to repo root"
      },
      {
        type: "video",
        title: "ALÉYA · Comms & Promo",
        stamp: "SOCIAL ROLLOUT · CURATION",
        sources: ["aleya-clip3.mp4", "aleya-clip3.MOV"],
        fallbackNote: "Upload aleya-clip3.mp4 (720p loop) to repo root"
      }
    ]
  },

  // Winamp Deck Playlists
  // For "vault" (non-SoundCloud 1–2h DJ sets): paste direct .mp3/.m4a stream URLs
  // from Cloudflare R2 or Internet Archive (archive.org) in the "src" field.
  deckSets: {
    picks: [
      { title: "1. Grain De1ay — Wiesenstraße", src: "track.mp3", len: "04:12", cover: "kid-sticker.png", meta: "128 BPM · AIFF · BERLIN" },
      { title: "2. Quelza — Cloud Cream", src: "pick2.mp3", len: "05:40", cover: "cover-pick2.jpg", meta: "132 BPM · WAV · DEEP" },
      { title: "3. Claudio PRC — Ebony Feathers", src: "pick3.mp3", len: "06:18", cover: "cover-pick3.jpg", meta: "134 BPM · AIFF · HYPNOSIS" },
      { title: "4. Peryl — Specular Echoes", src: "pick4.mp3", len: "05:25", cover: "cover-pick4.jpg", meta: "135 BPM · WAV · PEAK" },
      { title: "5. Marcel Dettmann — Dawning", src: "pick5.mp3", len: "06:04", cover: "cover-pick5.jpg", meta: "136 BPM · AIFF · 03:30 AM" }
    ],
    scTracks: [
      { title: "SC Track 1 — Don't waste your saliva on the soupbowl", src: "track.mp3", len: "04:12", cover: "kid-sticker.png", meta: "SC · MASTER · AIFF" },
      { title: "SC Track 2 — Standing Eyes of the Stairs", src: "pick2.mp3", len: "05:40", cover: "cover-pick2.jpg", meta: "SC · ALBUM OPENER" }
    ],
    scSets: [
      { title: "SC Set 1 — 03:00–04:00 Peak-Time Test", src: "pick4.mp3", len: "58:00", cover: "cover-pick4.jpg", meta: "FIBONACCI PACING · CDJ-3000" }
    ],
    vault: [
      {
        title: "Vault 01 — AVA Club Unreleased (03:00–04:00)",
        src: "track.mp3",
        len: "60:00",
        cover: "gig-sticker.png",
        meta: "134–138 BPM · UNRELEASED CLUB REC",
        externalUrl: ""
      },
      {
        title: "Vault 02 — Sensorium Club Late Groove",
        src: "pick4.mp3",
        len: "72:00",
        cover: "gig-sticker.png",
        meta: "132–136 BPM · VINYL + CDJ · BERLIN",
        externalUrl: ""
      },
      {
        title: "Vault 03 — Wedding Studio Private Tape",
        src: "pick5.mp3",
        len: "54:00",
        cover: "kid-sticker.png",
        meta: "130–135 BPM · GOLDEN RATIO ARC",
        externalUrl: ""
      }
    ]
  },

  // SoundCloud Manifesto & Descriptions
  scDescriptions: {
    tracks: `This is to the sacred dance floor, where there is no past and we don’t plan our future all we have is now and to be in ‘now’ you have to lock in!!

To dissolve our boundaries until we are no longer a room full of individuals, but one living, breathing field of energy.

When you lock in you become one with the speakers and the collective bubble of energy. Opening a portal is a tough job and sometimes we are not enough do it with our energies. So we gather every weekend, when thumping of our foot makes a unison with some big ass speakers that ignite a certain frequency collectively.

Its a journey to go within deeper and more deeper, deeper and I repeat deeper!!! and when you go deeper you find there is nothingness and in that sea of nothingness you will find your real self, the real you without any filters.

Then you’ll ask yourself “am i happy with who i am ? am i happy with the people around me ? do i have a life or am i just living ?`,
    sets: "Deep, driving techno built on hypnotic rhythms, atmospheric depth, and intricate layering."
  },

  // EN / DE Interface Labels
  i18n: {
    en: {
      toggle: "EN | DE",
      audioOff: "AUDIO: OFF",
      audioOn: "AUDIO: ON",
      audioAbout: "AUDIO: ABOUT",
      download: "Download PDF",
      ready: "Ready",
      labels: {
        "win-main": "Grain_De1ay.exe",
        "win-sc-story": "SoundCloud_Stories.txt",
        "win-set": "YouTube Set",
        "win-work": "My Work",
        "win-clips": "Gig Clips",
        "win-about": "About Me",
        "win-contact": "XP Contact",
        "win-resume": "Resume.pdf"
      }
    },
    de: {
      toggle: "DE | EN",
      audioOff: "AUDIO: AUS",
      audioOn: "AUDIO: AN",
      audioAbout: "AUDIO: ÜBER",
      download: "PDF herunterladen",
      ready: "Bereit",
      labels: {
        "win-main": "Grain_De1ay.exe",
        "win-sc-story": "SoundCloud_Storys.txt",
        "win-set": "YouTube-Set",
        "win-work": "Meine Arbeit",
        "win-clips": "Gig-Clips",
        "win-about": "Über mich",
        "win-contact": "XP Kontakt",
        "win-resume": "Lebenslauf.pdf"
      }
    }
  }
};
