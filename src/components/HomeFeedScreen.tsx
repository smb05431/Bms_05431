import {useState} from 'react';
import {
  Bell,
  ChevronRight,
  Gamepad2,
  Home,
  Plus,
  Search,
  User,
  X,
} from 'lucide-react';
import {PLATFORM_FILTERS} from '../data/streams';
import {
  BroadcastSummary,
  LayoutMode,
  LivePlatform,
  LiveStream,
  MainTab,
  NotificationItem,
  ThemeMode,
} from '../types';
import {LiveSceneCanvas} from './LiveSceneCanvas';
import {PlatformIcon} from './PlatformIcon';

interface HomeFeedScreenProps {
  themeMode: ThemeMode;
  layoutMode: LayoutMode;
  activeTab: MainTab;
  onSwitchTab: (tab: MainTab) => void;
  streams: LiveStream[];
  selectedPlatform: 'Semua' | LivePlatform;
  onSelectPlatform: (platform: 'Semua' | LivePlatform) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenStream: (streamId: string) => void;
  onOpenHost: () => void;
  notifications: NotificationItem[];
  onReadNotification: (notifId: string) => void;
  watchHistory: LiveStream[];
  broadcastHistory: BroadcastSummary[];
  ytConnected: boolean;
  ttConnected: boolean;
  onTogglePlatformConnection: (platform: LivePlatform) => void;
  onShowToast: (msg: string) => void;
}

type ProfileSheetType = 'settings' | 'history' | 'stats' | 'notifications' | null;

export function formatCompactCount(num: number): string {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(num);
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatTargetLabel(target: BroadcastSummary['target']): string {
  if (target === 'Both') return 'YouTube + TikTok';
  return target;
}

export function HomeFeedScreen({
  themeMode,
  layoutMode,
  activeTab,
  onSwitchTab,
  streams,
  selectedPlatform,
  onSelectPlatform,
  searchQuery,
  onSearchChange,
  onOpenStream,
  onOpenHost,
  notifications,
  onReadNotification,
  watchHistory,
  broadcastHistory,
  ytConnected,
  ttConnected,
  onTogglePlatformConnection,
  onShowToast,
}: HomeFeedScreenProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeSheet, setActiveSheet] = useState<ProfileSheetType>(null);

  const [hdStream, setHdStream] = useState(true);
  const [gameAudioMix, setGameAudioMix] = useState(true);

  const isWireframe = themeMode === 'wireframe';
  const isAdaptive = layoutMode === 'adaptive';

  const followingCount = streams.filter((s) => s.isFollowing).length;
  const followerCount =
    128 + broadcastHistory.reduce((acc, item) => acc + item.newFollowers, 0);
  const unreadCount = notifications.filter((n) => n.unread).length;

  const filteredStreams = streams.filter((stream) => {
    const matchesPlatform =
      selectedPlatform === 'Semua' || stream.platform === selectedPlatform;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      stream.title.toLowerCase().includes(q) ||
      stream.hostHandle.toLowerCase().includes(q) ||
      stream.hostName.toLowerCase().includes(q) ||
      stream.platform.toLowerCase().includes(q) ||
      stream.gameTitle.toLowerCase().includes(q);
    return matchesPlatform && matchesSearch;
  });

  const handleToggleSearch = () => {
    if (searchOpen) {
      onSearchChange('');
    }
    setSearchOpen((prev) => !prev);
  };

  return (
    <div
      className={`relative flex-1 min-h-0 flex flex-col overflow-hidden ${
        isWireframe ? 'bg-slate-100 wireframe-grid' : 'bg-slate-50'
      }`}>
      {/* Top Bar */}
      <header
        className={`px-4 py-2.5 shrink-0 border-b transition-colors ${
          isWireframe
            ? 'bg-slate-100 border-dashed border-slate-300'
            : 'bg-white border-slate-200/80'
        }`}>
        <div
          className={`flex items-center justify-between gap-3 ${
            isAdaptive ? 'max-w-7xl mx-auto' : ''
          }`}>
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-[10px] ${
                isWireframe
                  ? 'bg-white text-slate-700 border border-dashed border-slate-400'
                  : 'bg-slate-900 text-white'
              }`}>
              <Gamepad2 className="w-4 h-4" />
            </div>
            <h1 className="font-bold text-base tracking-tight text-slate-900 whitespace-nowrap">
              StreamApp Gaming
            </h1>
          </div>

          {isAdaptive && (
            <div className="hidden md:flex flex-1 max-w-md relative items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari game, @streamer, atau YouTube/TikTok..."
                className={`w-full text-xs rounded-xl pl-9 pr-8 py-2 focus:outline-none focus:ring-2 focus:ring-slate-900 ${
                  isWireframe
                    ? 'bg-white border border-dashed border-slate-400 text-slate-800'
                    : 'bg-slate-100 text-slate-800 placeholder-slate-400'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleSearch}
              aria-label="Cari siaran game"
              className={`min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center transition ${
                isAdaptive ? 'md:hidden' : ''
              } ${
                searchOpen
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}>
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setActiveSheet('notifications')}
              aria-label="Notifikasi"
              className="relative min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 transition">
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>

            {isAdaptive && (
              <button
                type="button"
                onClick={onOpenHost}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap transition">
                <Plus className="w-4 h-4" />
                <span>Live Game</span>
              </button>
            )}
          </div>
        </div>

        {searchOpen && (
          <div className={`mt-2.5 ${isAdaptive ? 'md:hidden' : ''}`}>
            <div className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari game (ML, Valorant) atau @streamer..."
                autoFocus
                className={`w-full text-xs rounded-xl pl-3.5 pr-9 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-900 ${
                  isWireframe
                    ? 'bg-white border border-dashed border-slate-400 text-slate-800'
                    : 'bg-slate-100 text-slate-800 placeholder-slate-400'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Tab Beranda */}
      {activeTab === 'home' ? (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div
            className={`px-4 py-2.5 shrink-0 border-b ${
              isWireframe
                ? 'bg-slate-100 border-dashed border-slate-300'
                : 'bg-white border-slate-200/70'
            }`}>
            <div
              className={`flex items-center justify-between gap-4 ${
                isAdaptive ? 'max-w-7xl mx-auto' : ''
              }`}>
              <div
                className={`grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl ${
                  isAdaptive ? 'w-full md:w-80' : 'w-full'
                }`}>
                {PLATFORM_FILTERS.map((platform) => {
                  const isActive = selectedPlatform === platform;
                  return (
                    <button
                      key={platform}
                      type="button"
                      onClick={() => onSelectPlatform(platform)}
                      className={`min-h-[34px] py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition ${
                        isWireframe
                          ? isActive
                            ? 'bg-slate-800 text-white border border-slate-800'
                            : 'bg-white text-slate-600 border border-dashed border-slate-400'
                          : isActive
                            ? platform === 'YouTube'
                              ? 'bg-red-600 text-white shadow-xs'
                              : platform === 'TikTok'
                                ? 'bg-slate-900 text-white shadow-xs'
                                : 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                      }`}>
                      {platform !== 'Semua' && (
                        <PlatformIcon
                          platform={platform}
                          className="w-3.5 h-3.5"
                        />
                      )}
                      <span>{platform}</span>
                    </button>
                  );
                })}
              </div>

              {isAdaptive && (
                <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 font-medium">
                  <span>{filteredStreams.length} live gaming aktif</span>
                </div>
              )}
            </div>
          </div>

          <div
            className={`flex-1 min-h-0 overflow-y-auto p-3.5 md:p-5 ${
              isAdaptive ? 'dex-scrollbar' : 'no-scrollbar'
            }`}>
            <div className={isAdaptive ? 'max-w-7xl mx-auto' : ''}>
              {filteredStreams.length > 0 ? (
                <div
                  className={`grid gap-3 md:gap-4 ${
                    isAdaptive
                      ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5'
                      : 'grid-cols-2'
                  }`}>
                  {filteredStreams.map((stream) => (
                    <button
                      key={stream.id}
                      type="button"
                      onClick={() => onOpenStream(stream.id)}
                      className={`group relative aspect-[9/16] rounded-2xl overflow-hidden text-left transition active:scale-[0.98] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                        isWireframe
                          ? 'border-2 border-dashed border-slate-400 bg-slate-200'
                          : 'bg-slate-900 shadow-sm hover:shadow-md'
                      }`}>
                      <LiveSceneCanvas
                        sceneType={stream.sceneType}
                        themeMode={themeMode}
                        accentColor={stream.accentColor}
                        secondaryColor={stream.secondaryColor}
                        isCardThumbnail
                        gameTitle={stream.gameTitle}
                      />

                      <div
                        className={`absolute inset-0 pointer-events-none ${
                          isWireframe
                            ? 'bg-gradient-to-t from-slate-900/75 via-transparent to-slate-900/35'
                            : 'bg-gradient-to-t from-black/85 via-black/15 to-black/45'
                        }`}
                      />

                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-semibold text-white">
                        <span className="inline-flex items-center gap-1.5">
                          <PlatformIcon
                            platform={stream.platform}
                            className={`w-3.5 h-3.5 ${
                              isWireframe
                                ? 'text-white'
                                : stream.platform === 'YouTube'
                                  ? 'text-red-500'
                                  : 'text-cyan-300'
                            }`}
                          />
                          <span>{stream.platform}</span>
                        </span>
                        <span className="font-mono tabular-nums text-white/90">
                          {formatCompactCount(stream.viewers)}
                        </span>
                      </div>

                      <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                        <p className="text-[11px] text-white/80 font-medium truncate">
                          {stream.gameTitle} · {stream.hostHandle}
                        </p>
                        <h3 className="mt-0.5 text-xs font-semibold leading-snug line-clamp-2 text-white">
                          {stream.title}
                        </h3>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center px-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 ${
                      isWireframe
                        ? 'bg-white border border-dashed border-slate-400 text-slate-600'
                        : 'bg-slate-200 text-slate-500'
                    }`}>
                    <Gamepad2 className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-slate-800">
                    Siaran game tidak ditemukan
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Coba nama game lain atau pilih semua platform
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPlatform('Semua');
                      onSearchChange('');
                    }}
                    className="mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition">
                    Tampilkan Semua
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Tab Profil Streamer Gaming */
        <div
          className={`flex-1 min-h-0 overflow-y-auto p-4 md:p-6 ${
            isAdaptive ? 'dex-scrollbar' : 'no-scrollbar'
          }`}>
          <div
            className={`${
              isAdaptive
                ? 'max-w-4xl mx-auto md:grid md:grid-cols-2 md:gap-6 md:items-start'
                : ''
            }`}>
            <div className="space-y-4">
              <div
                className={`rounded-2xl p-5 flex flex-col items-center text-center ${
                  isWireframe
                    ? 'bg-white border-2 border-dashed border-slate-400'
                    : 'bg-white border border-slate-200/80'
                }`}>
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center font-bold text-base mb-3 ${
                    isWireframe
                      ? 'bg-slate-100 border-2 border-dashed border-slate-400 text-slate-600'
                      : 'bg-slate-900 text-white'
                  }`}>
                  GG
                </div>
                <h2 className="font-bold text-sm text-slate-900">@akun_anda</h2>
                <p className="text-[11px] text-slate-500 mt-1 max-w-[240px]">
                  Gamer & Streamer · Khusus Livestream Gaming ke YouTube & TikTok.
                </p>

                <div className="grid grid-cols-3 gap-4 w-full mt-4 pt-4 border-t border-slate-100">
                  <div>
                    <div className="font-bold text-sm text-slate-900 tabular-nums">
                      {followingCount}
                    </div>
                    <div className="text-[11px] text-slate-500">Mengikuti</div>
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-900 tabular-nums">
                      {followerCount}
                    </div>
                    <div className="text-[11px] text-slate-500">Pengikut</div>
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-900 tabular-nums">
                      {broadcastHistory.length}
                    </div>
                    <div className="text-[11px] text-slate-500">Riwayat Live</div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-[11px] font-bold text-slate-500 px-1">
                  Koneksi Channel Gaming
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onTogglePlatformConnection('YouTube')}
                    className={`p-3 rounded-xl border text-left transition ${
                      isWireframe
                        ? 'bg-white border-dashed border-slate-400'
                        : ytConnected
                          ? 'bg-white border-red-200 hover:border-red-300'
                          : 'bg-white border-slate-200 opacity-75'
                    }`}>
                    <div className="flex items-center justify-between">
                      <PlatformIcon
                        platform="YouTube"
                        className={`w-4 h-4 ${
                          isWireframe ? 'text-slate-700' : 'text-red-600'
                        }`}
                      />
                      <span
                        className={`text-[10px] font-semibold ${
                          ytConnected ? 'text-emerald-600' : 'text-slate-400'
                        }`}>
                        {ytConnected ? 'Terhubung' : 'Nonaktif'}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 mt-2">
                      YouTube Gaming
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      RTMP 1080p60 Ready
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onTogglePlatformConnection('TikTok')}
                    className={`p-3 rounded-xl border text-left transition ${
                      isWireframe
                        ? 'bg-white border-dashed border-slate-400'
                        : ttConnected
                          ? 'bg-white border-slate-300 hover:border-slate-400'
                          : 'bg-white border-slate-200 opacity-75'
                    }`}>
                    <div className="flex items-center justify-between">
                      <PlatformIcon
                        platform="TikTok"
                        className="w-4 h-4 text-slate-900"
                      />
                      <span
                        className={`text-[10px] font-semibold ${
                          ttConnected ? 'text-emerald-600' : 'text-slate-400'
                        }`}>
                        {ttConnected ? 'Terhubung' : 'Nonaktif'}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 mt-2">
                      TikTok Gaming
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      TikTok LIVE Studio
                    </p>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 md:mt-0 space-y-2.5">
              <button
                type="button"
                onClick={() => setActiveSheet('settings')}
                className={`w-full min-h-[52px] px-4 py-3 rounded-xl flex items-center justify-between text-left transition active:scale-[0.99] ${
                  isWireframe
                    ? 'bg-white border border-dashed border-slate-400 hover:bg-slate-50'
                    : 'bg-white border border-slate-200/80 hover:border-slate-300'
                }`}>
                <div>
                  <span className="block text-xs font-semibold text-slate-800">
                    Pengaturan Screen Capture & Bitrate
                  </span>
                  <span className="block text-[11px] text-slate-500 mt-0.5">
                    Target 60fps, audio game internal, dan Facecam PiP
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => setActiveSheet('history')}
                className={`w-full min-h-[52px] px-4 py-3 rounded-xl flex items-center justify-between text-left transition active:scale-[0.99] ${
                  isWireframe
                    ? 'bg-white border border-dashed border-slate-400 hover:bg-slate-50'
                    : 'bg-white border border-slate-200/80 hover:border-slate-300'
                }`}>
                <div>
                  <span className="block text-xs font-semibold text-slate-800">
                    Riwayat Tontonan Game
                  </span>
                  <span className="block text-[11px] text-slate-500 mt-0.5">
                    {watchHistory.length} live game ditonton sesi ini
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => setActiveSheet('stats')}
                className={`w-full min-h-[52px] px-4 py-3 rounded-xl flex items-center justify-between text-left transition active:scale-[0.99] ${
                  isWireframe
                    ? 'bg-white border border-dashed border-slate-400 hover:bg-slate-50'
                    : 'bg-white border border-slate-200/80 hover:border-slate-300'
                }`}>
                <div>
                  <span className="block text-xs font-semibold text-slate-800">
                    Statistik Streamer Gaming
                  </span>
                  <span className="block text-[11px] text-slate-500 mt-0.5">
                    Riwayat live game YouTube & TikTok Anda
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation Bar */}
      <nav
        className={`h-16 px-6 flex items-center justify-between shrink-0 z-20 border-t ${
          isWireframe
            ? 'bg-slate-100 border-dashed border-slate-300'
            : 'bg-white border-slate-200'
        }`}>
        <div
          className={`w-full flex items-center justify-between ${
            isAdaptive ? 'max-w-md mx-auto' : ''
          }`}>
          <button
            type="button"
            onClick={() => onSwitchTab('home')}
            className={`min-h-[44px] w-16 flex flex-col items-center justify-center gap-1 transition ${
              activeTab === 'home'
                ? 'text-slate-900'
                : 'text-slate-400 hover:text-slate-700'
            }`}>
            <Home className="w-5 h-5" strokeWidth={activeTab === 'home' ? 2.4 : 1.9} />
            <span className="text-[11px] font-semibold">Beranda</span>
          </button>

          <button
            type="button"
            onClick={onOpenHost}
            aria-label="Mulai Livestream Gaming"
            className={`w-12 h-10 rounded-xl flex items-center justify-center transition active:scale-95 ${
              isWireframe
                ? 'bg-white text-slate-900 border-2 border-dashed border-slate-700 hover:bg-slate-200'
                : 'bg-slate-900 hover:bg-slate-800 text-white shadow-sm'
            }`}>
            <Plus className="w-5 h-5" strokeWidth={2.5} />
          </button>

          <button
            type="button"
            onClick={() => onSwitchTab('profile')}
            className={`min-h-[44px] w-16 flex flex-col items-center justify-center gap-1 transition ${
              activeTab === 'profile'
                ? 'text-slate-900'
                : 'text-slate-400 hover:text-slate-700'
            }`}>
            <User className="w-5 h-5" strokeWidth={activeTab === 'profile' ? 2.4 : 1.9} />
            <span className="text-[11px] font-semibold">Profil</span>
          </button>
        </div>
      </nav>

      {/* Bottom Sheet / Modal Overlay */}
      {activeSheet && (
        <div
          className={`absolute inset-0 z-40 bg-black/45 backdrop-blur-[2px] flex flex-col justify-end ${
            isAdaptive ? 'md:items-center md:justify-center md:p-6' : ''
          }`}
          onClick={() => setActiveSheet(null)}>
          <div
            className={`bg-white p-4 pb-6 max-h-[75%] flex flex-col shadow-xl ${
              isAdaptive
                ? 'rounded-t-3xl md:rounded-2xl md:w-full md:max-w-md md:max-h-[80vh]'
                : 'rounded-t-3xl'
            }`}
            onClick={(e) => e.stopPropagation()}>
            <div
              className={`w-10 h-1 bg-slate-300 rounded-full mx-auto mb-3 shrink-0 ${
                isAdaptive ? 'md:hidden' : ''
              }`}
            />

            <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
              <h3 className="text-sm font-bold text-slate-900">
                {activeSheet === 'notifications' && 'Notifikasi Gaming'}
                {activeSheet === 'settings' && 'Pengaturan Screen Capture'}
                {activeSheet === 'history' && 'Riwayat Tontonan Game'}
                {activeSheet === 'stats' && 'Statistik Streamer Gaming'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveSheet(null)}
                aria-label="Tutup panel"
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto dex-scrollbar pt-3 space-y-2.5">
              {activeSheet === 'notifications' &&
                notifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onReadNotification(item.id);
                      if (item.streamId) {
                        setActiveSheet(null);
                        onOpenStream(item.streamId);
                      } else {
                        setActiveSheet('stats');
                      }
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition ${
                      item.unread
                        ? 'bg-slate-50 border-slate-300'
                        : 'bg-white border-slate-200/80'
                    }`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {item.title}
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {item.time}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      {item.detail}
                    </p>
                  </button>
                ))}

              {activeSheet === 'settings' && (
                <div className="space-y-3">
                  <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70 cursor-pointer">
                    <div>
                      <span className="block text-xs font-semibold text-slate-800">
                        Capture Gameplay 1080p 60fps
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        Bitrate 6000 kbps untuk game cepat (FPS/MOBA)
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={hdStream}
                      onChange={(e) => {
                        setHdStream(e.target.checked);
                        onShowToast(
                          e.target.checked
                            ? 'Capture 1080p60 diaktifkan'
                            : 'Mode 720p60 hemat baterai aktif',
                        );
                      }}
                      className="w-4 h-4 accent-slate-900"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70 cursor-pointer">
                    <div>
                      <span className="block text-xs font-semibold text-slate-800">
                        Rekam Audio Internal Game
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        Pisahkan suara game dan suara mikrofon host
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={gameAudioMix}
                      onChange={(e) => {
                        setGameAudioMix(e.target.checked);
                        onShowToast('Pengaturan audio game diperbarui');
                      }}
                      className="w-4 h-4 accent-slate-900"
                    />
                  </label>
                </div>
              )}

              {activeSheet === 'history' &&
                (watchHistory.length > 0 ? (
                  watchHistory.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveSheet(null);
                        onOpenStream(item.id);
                      }}
                      className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-left hover:bg-slate-100 transition">
                      <div className="min-w-0 pr-3">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {item.gameTitle} · {item.platform} · {item.hostHandle}
                        </p>
                      </div>
                      <span className="text-[11px] font-semibold text-rose-600 shrink-0">
                        Tonton
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 text-center py-6">
                    Belum ada live game yang ditonton di sesi ini.
                  </p>
                ))}

              {activeSheet === 'stats' &&
                (broadcastHistory.length > 0 ? (
                  broadcastHistory.map((b) => (
                    <div
                      key={b.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 truncate">
                          {b.gameTitle} — {b.title}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono shrink-0">
                          {b.timestamp}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                        {formatTargetLabel(b.target)} · Durasi{' '}
                        {formatDuration(b.durationSeconds)} · Puncak{' '}
                        {b.peakViewers} penonton · {b.totalLikes} suka
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 px-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-2">
                      <Gamepad2 className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-semibold text-slate-800">
                      Belum ada sesi live game Anda
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Tekan tombol + untuk mulai streaming game ke YouTube & TikTok.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSheet(null);
                        onOpenHost();
                      }}
                      className="mt-3 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold">
                      Mulai Live Game
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
