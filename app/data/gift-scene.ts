export interface FlowerItem {
  id: number;
  src: string;
  top: number;
  left: number;
  rotation: number;
  targetScale: number;
  delay: number;
  fallY: number;
  driftX: number;
  fallTilt: number;
  // gerak kecil (sway) setelah bunga mekar
  swayX: number;
  swayY: number;
  swayRot: number;
  swayDuration: number;
}

export interface RoomItem {
  id: string;
  label: string;
  src: string;
  hitbox: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
  origin: string;
  subtitle: string;
  title: string;
  message: string;
  images?: string[];
  video?: string;
  audio?: string;
}

export interface FairyLight {
  id: number;
  top: string;
  left: string;
  sizeClass: string;
  baseOpacity: number;
  peakOpacity: number;
  lowOpacity: number;
  cycleDuration: number;
  initialDelay: number;
  hasMicroFlicker: boolean;
}

const FLOWER_IMAGES = [
  "/assets/flowers/flower-1.png",
  "/assets/flowers/flower-2.png",
  "/assets/flowers/flower-3.png",
  "/assets/flowers/flower-4.png",
];

const FAIRY_LIGHT_COORDS: Array<{ top: string; left: string }> = [
  // 1. Untaian kiri (9 bohlam)
  { top: "17.9%", left: "2.4%" },
  { top: "12.6%", left: "5.1%" },
  { top: "18.3%", left: "8.0%" },
  { top: "12.0%", left: "10.9%" },
  { top: "14.7%", left: "16.5%" },
  { top: "7.6%", left: "17.6%" },
  { top: "3.4%", left: "21.0%" },
  { top: "10.0%", left: "21.3%" },
  { top: "4.1%", left: "24.9%" },

  // 2. Untaian tengah (14 bohlam)
  { top: "4.6%", left: "33.3%" },
  { top: "9.6%", left: "37.0%" },
  { top: "6.3%", left: "40.6%" },
  { top: "13.0%", left: "41.9%" },
  { top: "9.0%", left: "45.3%" },
  { top: "14.9%", left: "46.8%" },
  { top: "9.9%", left: "49.6%" },
  { top: "15.0%", left: "52.3%" },
  { top: "8.7%", left: "55.2%" },
  { top: "13.3%", left: "57.5%" },
  { top: "6.6%", left: "58.8%" },
  { top: "9.1%", left: "62.0%" },
  { top: "2.9%", left: "62.2%" },
  { top: "4.2%", left: "65.8%" },

  // 3. Untaian kanan (9 bohlam)
  { top: "6.1%", left: "77.3%" },
  { top: "6.1%", left: "81.7%" },
  { top: "13.4%", left: "81.7%" },
  { top: "11.4%", left: "85.8%" },
  { top: "18.4%", left: "86.5%" },
  { top: "15.2%", left: "90.3%" },
  { top: "21.8%", left: "91.7%" },
  { top: "17.0%", left: "95.2%" },
  { top: "22.7%", left: "97.2%" },
];

const FAIRY_SIZE_CLASSES = [
  "h-6 w-6 sm:h-7 sm:w-7",
  "h-7 w-7 sm:h-9 sm:w-9",
] as const;

function createSeededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export const ROOM_ITEMS: RoomItem[] = [
  {
    id: "cake",
    label: "Kue Ulang Tahun",
    src: "/assets/room/items/cake.png",
    hitbox: { left: 61.72, top: 43.75, width: 14.43, height: 29.34 },
    origin: "68.9% 58.4%",
    subtitle: "Make a wish dulu sebelum lilinnya ditiup",
    title: "Happy Birthday, Sayanggg",
    message:
      "Di umur yang baru ini, semoga semua hal baik pelan-pelan datang menghampiri kamu. Jangan lupa berdoa dulu yaaa semoga langkahnyaa selalu dimudahkan, hatimu selalu tenang, dan kita masih bisa rayain banyak ulang tahun bareng ke depannyaaa. Love youuuu",
    video: "/assets/memories/cake.mp4",
  },
  {
    id: "dvd-player",
    label: "",
    src: "/assets/room/items/dvd-player.png",
    hitbox: { left: 40.04, top: 34.64, width: 19.92, height: 34.98 },
    origin: "50.0% 52.1%",
    subtitle: "VIDEO BARENG ",
    title: "COMING SOON",
    message:
      "Besok kita bikin video bareng yaaa vlog gitu pasti seruuu ",
  },
  {
    id: "cd-case",
    label: "Kepingan CD",
    src: "/assets/room/items/cd-case.png",
    hitbox: { left: 33.13, top: 72.18, width: 19.34, height: 15.28 },
    origin: "42.8% 79.8%",
    subtitle: "Kompilasi cerita spesial",
    title: "Album Hari-Hari Kita",
    message:
      "Setiap kepingan cerita yang kita punya rasanya kayak album favorit yang nggak pernah bosen diputar ulang. Semoga makin banyak lagi bab baru yang seru dan hangat buat kita simpan bareng setelah hari ini.",
  },
  {
    id: "camera",
    label: "Kamera",
    src: "/assets/room/items/camera.png",
    hitbox: { left: 26.95, top: 65.06, width: 7.81, height: 10.55 },
    origin: "30.9% 70.3%",
    subtitle: "Setiap klik adalah kenangan",
    title: "Potret Perjalanan Kita",
    message:
      "Dari foto yang niat sampai yang candid nggak jelas, semuanya punya tempat spesialnya masing-masing. Semoga ke depannya kita punya lebih banyak lagi momen yang layak diabadikan bareng-bareng.",
  },
  {
    id: "notebook",
    label: "Buku Catatan",
    src: "/assets/room/items/notebook .png",
    hitbox: { left: 14.11, top: 75.87, width: 15.97, height: 20.1 },
    origin: "22.1% 85.9%",
    subtitle: "Halaman yang masih panjang untuk ditulis",
    title: "Catatan Kecil Buat Kamu",
    message:
      "Terima kasih sudah bertahan sejauh ini, sudah tumbuh jadi versi dirimu yang hebat banget hari ini. Kalau nanti ada hari yang berat, ingat ya kamu nggak pernah sendirian—cerita aja kapan pun, aku selalu siap dengerin.",
    images: [
      "/assets/memories/notebook/Base-slide-1.png",
      "/assets/memories/notebook/Base-slide-2.png",
      "/assets/memories/notebook/Base-slide-3.png",
    ],
  },
  {
    id: "polaroid",
    label: "Foto Polaroid",
    src: "/assets/room/items/polaroid.png",
    hitbox: { left: 53.32, top: 72.74, width: 10.57, height: 13.41 },
    origin: "58.6% 79.4%",
    subtitle: "Potret kecil yang nyimpan banyak cerita",
    title: "Momen Sederhana yang Berarti",
    message:
      "Lucu ya, hal-hal sederhana yang dulu cuma kita anggap biasa ternyata pas diingat lagi malah jadi kenangan paling hangat. Yuk, bikin lebih banyak lagi foto dan cerita random baru setelah hari ini!",
  },
  {
    id: "photo-frame",
    label: "Bingkai Foto",
    src: "/assets/room/items/photo-frame.png",
    hitbox: { left: 83.47, top: 49.39, width: 12.21, height: 27.73 },
    origin: "89.6% 63.3%",
    subtitle: "When yahhh punya foto berduaaaa",
    title: "Yang ini Comingsoon jugaa dehh",
    message:
      "Semoga kita cepat ketemuu yaaaaa sayangkuuu",
  },
  {
  id: "cassette",
  label: "Kaset Musik",
  src: "/assets/room/items/cassette.png",
  hitbox: { left: 82.2, top: 82.77, width: 9.2, height: 10.42 },
  origin: "86.8% 88.0%",
  subtitle: "Soundtrack hari-hari kita",
  title: "Nada yang Selalu Mengingatkanmu",
  message:
    "Selalu ada lagu-lagu tertentu yang begitu diputar langsung bikin inget kamu. Semoga hari-harimu ke depan selalu ditemani irama yang tenang, ceria, dan penuh hal-hal yang kamu suka.",
  images: ["/assets/memories/music-tape.png"],
  audio: "/assets/memories/song.mp3",
},
];

export const FAIRY_LIGHTS: FairyLight[] = (() => {
  const rand = createSeededRandom(20261215);
  return FAIRY_LIGHT_COORDS.map((coord, index) => {
    const baseOpacity = Number((0.68 + rand() * 0.18).toFixed(2));
    const peakOpacity = Number(
      Math.min(1, baseOpacity + 0.22 + rand() * 0.1).toFixed(2),
    );
    const lowOpacity = Number(
      Math.max(0.45, baseOpacity - 0.18 - rand() * 0.08).toFixed(2),
    );

    return {
      id: index,
      top: coord.top,
      left: coord.left,
      sizeClass: FAIRY_SIZE_CLASSES[index % FAIRY_SIZE_CLASSES.length],
      baseOpacity,
      peakOpacity,
      lowOpacity,
      cycleDuration: Number((1.6 + rand() * 1.9).toFixed(2)),
      initialDelay: Number((rand() * 2.8).toFixed(2)),
      hasMicroFlicker: rand() > 0.55,
    };
  });
})();

export const FLOWERS: FlowerItem[] = (() => {
  const rand = createSeededRandom(20261214);
  const cols = 16;
  const rows = 12;
  const halfStep = 28;
  const rawItems: Array<Omit<FlowerItem, "delay"> & { spiralTime: number }> =
    [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const baseX = (c / (cols - 1)) * 104 - 2;
      const baseY = (r / (rows - 1)) * 104 - 2;
      const left = baseX + (rand() - 0.5) * 4;
      const top = baseY + (rand() - 0.5) * 4;
      const imgIdx =
        (r * cols + c + Math.floor(rand() * 4)) % FLOWER_IMAGES.length;

      const baseScale = imgIdx === 2 ? 1.85 : 1.38;
      const targetScale = baseScale + rand() * 0.4;
      const rotation = rand() * 360;
      const fallY = 220 + rand() * 240;
      const driftX = (rand() - 0.5) * 90;
      const fallTilt = (rand() - 0.5) * 50;

      // parameter gerak kecil (sway)
      const swayX = 4 + rand() * 8;
      const swayY = 4 + rand() * 8;
      const swayRot = 3 + rand() * 6;
      const swayDuration = 1.8 + rand() * 1.6;

      const dx = left - 50;
      const dy = top - 50;
      const dist = Math.hypot(dx, dy);
      const cwFromArm1 =
        ((Math.atan2(dy, dx) + Math.PI * 0.36 + 2 * Math.PI) % (2 * Math.PI)) /
        (2 * Math.PI);
      const armPhase = (cwFromArm1 * 2) % 1;
      const turn = Math.max(0, Math.round(dist / halfStep - armPhase));
      const spiralTime = dist < 10 ? dist / halfStep : turn + armPhase;

      rawItems.push({
        id: r * cols + c,
        src: FLOWER_IMAGES[imgIdx],
        top,
        left,
        rotation,
        targetScale,
        fallY,
        driftX,
        fallTilt,
        swayX,
        swayY,
        swayRot,
        swayDuration,
        spiralTime,
      });
    }
  }

  const maxTime = Math.max(...rawItems.map((item) => item.spiralTime)) || 1;

  return rawItems
    .map(({ spiralTime, ...rest }) => ({
      ...rest,
      delay: (spiralTime / maxTime) * 1.7,
    }))
    .sort((a, b) => a.delay - b.delay);
})();