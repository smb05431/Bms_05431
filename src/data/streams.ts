import {LivePlatform, LiveStream, NotificationItem} from '../types';

export const PLATFORM_FILTERS: Array<'Semua' | LivePlatform> = [
  'Semua',
  'YouTube',
  'TikTok',
];

export const POPULAR_GAMES: string[] = [
  'Mobile Legends',
  'PUBG Mobile',
  'Free Fire',
  'Valorant',
  'Genshin Impact',
  'Minecraft',
  'EA Sports FC',
];

export const INITIAL_STREAMS: LiveStream[] = [
  {
    id: 'yt-1',
    platform: 'YouTube',
    hostHandle: '@velox.id',
    hostName: 'Velox Arena',
    hostInitials: 'VA',
    title: 'Push Rank Mythical Glory & Mabar Subscriber!',
    gameTitle: 'Mobile Legends',
    viewers: 5920,
    likes: 21400,
    isFollowing: false,
    accentColor: '#dc2626',
    secondaryColor: '#2563eb',
    sceneType: 'moba',
    initialComments: [
      {
        user: '@reyhan99',
        text: 'Gas mabar bang, ID ML udah masuk di chat',
        platform: 'YouTube',
      },
      {
        user: '@fajar.gg',
        text: 'Spill build emblem Assassin terbaru dong!',
        platform: 'YouTube',
        isSuperChat: true,
      },
      {
        user: '@velox.id',
        text: 'Terima kasih Super Chat-nya Fajar! Habis match ini aku tunjukin emblemnya',
        platform: 'YouTube',
        isHost: true,
      },
    ],
  },
  {
    id: 'tt-1',
    platform: 'TikTok',
    hostHandle: '@kuro.fps',
    hostName: 'Kuro Aim',
    hostInitials: 'KA',
    title: 'Solo Queue Radiant & Review Setting Crosshair',
    gameTitle: 'Valorant',
    viewers: 3840,
    likes: 18450,
    isFollowing: true,
    accentColor: '#e11d48',
    secondaryColor: '#06b6d4',
    sceneType: 'fps',
    initialComments: [
      {
        user: '@sari.gg',
        text: 'GGWP clutch 1v4 barusan gila banget!',
        platform: 'TikTok',
      },
      {
        user: '@galih_m',
        text: 'Kode crosshair-nya ketik di komentar dong bang',
        platform: 'TikTok',
      },
      {
        user: '@kuro.fps',
        text: 'Oke bentar habis ronde ini aku copy kodenya ya!',
        platform: 'TikTok',
        isHost: true,
      },
    ],
  },
  {
    id: 'yt-2',
    platform: 'YouTube',
    hostHandle: '@zara.play',
    hostName: 'Zara Gaming',
    hostInitials: 'ZG',
    title: 'Spiral Abyss Floor 12 Full Star & Cek Akun Viewers',
    gameTitle: 'Genshin Impact',
    viewers: 2420,
    likes: 9320,
    isFollowing: false,
    accentColor: '#b91c1c',
    secondaryColor: '#f59e0b',
    sceneType: 'rpg',
    initialComments: [
      {
        user: '@bima_dev',
        text: 'Hadir dari YouTube Gaming! Review artefak Raiden dong kak',
        platform: 'YouTube',
      },
      {
        user: '@citra.play',
        text: 'UID aku udah antre ya kak Zara',
        platform: 'YouTube',
      },
      {
        user: '@zara.play',
        text: 'Siap Citra, urutan ketiga ya habis ini!',
        platform: 'YouTube',
        isHost: true,
      },
    ],
  },
  {
    id: 'tt-2',
    platform: 'TikTok',
    hostHandle: '@rafi.squad',
    hostName: 'Rafi Squad',
    hostInitials: 'RS',
    title: 'Scrim Malam Full Gyro — Open Slot Mabar Room',
    gameTitle: 'PUBG Mobile',
    viewers: 4160,
    likes: 15120,
    isFollowing: false,
    accentColor: '#0f172a',
    secondaryColor: '#f43f5e',
    sceneType: 'battleroyale',
    initialComments: [
      {
        user: '@rina.fps',
        text: 'Spill sensitivitas ADS sama gyro-nya bang!',
        platform: 'TikTok',
      },
      {
        user: '@maya_k',
        text: 'Turun Pochinki terus nih mantap!',
        platform: 'TikTok',
      },
      {
        user: '@rafi.squad',
        text: 'Next game kita open custom room buat followers ya!',
        platform: 'TikTok',
        isHost: true,
      },
    ],
  },
  {
    id: 'yt-3',
    platform: 'YouTube',
    hostHandle: '@dika.sim',
    hostName: 'Dika SimRacer',
    hostInitials: 'DS',
    title: 'Balap Simulasi Night Touge 60fps via Mode DeX',
    gameTitle: 'Assetto Corsa',
    viewers: 1290,
    likes: 4640,
    isFollowing: false,
    accentColor: '#991b1b',
    secondaryColor: '#0ea5e9',
    sceneType: 'racing',
    initialComments: [
      {
        user: '@teguh.s',
        text: 'Lancar banget main di Samsung DeX 60fps!',
        platform: 'YouTube',
      },
      {
        user: '@dina_play',
        text: 'Pakai controller atau steering wheel bang?',
        platform: 'YouTube',
      },
      {
        user: '@dika.sim',
        text: 'Pakai gamepad Bluetooth langsung colok di DeX!',
        platform: 'YouTube',
        isHost: true,
      },
    ],
  },
  {
    id: 'tt-3',
    platform: 'TikTok',
    hostHandle: '@nina.craft',
    hostName: 'Nina Craft',
    hostInitials: 'NC',
    title: 'Survival Hardcore Hari ke-50 Bangun Benteng Nether',
    gameTitle: 'Minecraft',
    viewers: 1890,
    likes: 8420,
    isFollowing: true,
    accentColor: '#be123c',
    secondaryColor: '#10b981',
    sceneType: 'sandbox',
    initialComments: [
      {
        user: '@arya_mc',
        text: 'Hati-hati ada Creeper di belakang kak!',
        platform: 'TikTok',
      },
      {
        user: '@putri.mc',
        text: 'Keren banget desain menaranya!',
        platform: 'TikTok',
      },
      {
        user: '@nina.craft',
        text: 'Makasih Putri! Bentar lagi atap utamanya selesai',
        platform: 'TikTok',
        isHost: true,
      },
    ],
  },
];

export const SIMULATED_YOUTUBE_COMMENTS: Array<{user: string; text: string}> = [
  {user: '@alvin_gg', text: 'Hadir dari YouTube Gaming! Gas terus bang'},
  {user: '@lisa.play', text: '1080p 60fps-nya mulus banget no frame drop'},
  {user: '@farhan_08', text: 'Sudah like & subscribe, gantian mabar dong'},
  {user: '@nabila.id', text: 'GGWP combo barusan rapi banget!'},
  {user: '@reza_pro', text: 'Spill setting grafik biar adem dong bang'},
];

export const SIMULATED_TIKTOK_COMMENTS: Array<{user: string; text: string}> = [
  {user: '@tasya_m', text: 'Lewat di FYP langsung gas nonton!'},
  {user: '@ilham.k', text: 'Bantu tap-tap layar biar tembus target suka!'},
  {user: '@mona_gg', text: 'Kirim mawar buat host biar tambah semangat'},
  {user: '@dimas_f', text: 'Ajak mabar dong bang, rank Epic nih'},
  {user: '@kiki.live', text: 'Mekaniknya gila banget malam ini!'},
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    platform: 'TikTok',
    title: '@kuro.fps sedang LIVE Valorant di TikTok',
    detail: 'Solo Queue Radiant & Review Setting Crosshair',
    time: 'Baru saja',
    unread: true,
    streamId: 'tt-1',
  },
  {
    id: 'notif-2',
    platform: 'YouTube',
    title: '@velox.id memulai YouTube Gaming Live',
    detail: 'Push Rank Mythical Glory & Mabar Subscriber!',
    time: '4 mnt lalu',
    unread: true,
    streamId: 'yt-1',
  },
  {
    id: 'notif-3',
    title: 'Mode Tangkapan Layar Game siap digunakan',
    detail: 'Siarkan game langsung ke YouTube & TikTok dari layar Host',
    time: '1 jam lalu',
    unread: false,
  },
];
