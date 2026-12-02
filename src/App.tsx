import {useCallback, useEffect, useState} from 'react';
import {
  Heart,
  Layers,
  Maximize2,
  MessageSquarePlus,
  MonitorSmartphone,
  Radio,
  Smartphone,
  Tv,
  User,
} from 'lucide-react';
import {HomeFeedScreen, formatCompactCount} from './components/HomeFeedScreen';
import {HostScreen} from './components/HostScreen';
import {PhoneStatusBar} from './components/PhoneStatusBar';
import {PlatformIcon} from './components/PlatformIcon';
import {ViewerScreen} from './components/ViewerScreen';
import {INITIAL_NOTIFICATIONS, INITIAL_STREAMS} from './data/streams';
import {
  ActiveScreen,
  BroadcastSummary,
  LayoutMode,
  LivePlatform,
  LiveStream,
  MainTab,
  NotificationItem,
  ThemeMode,
} from './types';

export default function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>('clean');
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('adaptive');
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('home');
  const [activeTab, setActiveTab] = useState<MainTab>('home');

  const [streams, setStreams] = useState<LiveStream[]>(INITIAL_STREAMS);
  const [selectedPlatform, setSelectedPlatform] = useState<
    'Semua' | LivePlatform
  >('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStreamId, setActiveStreamId] = useState<string>(
    INITIAL_STREAMS[0].id,
  );

  const [ytConnected, setYtConnected] = useState(true);
  const [ttConnected, setTtConnected] = useState(true);

  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS,
  );
  const [watchHistory, setWatchHistory] = useState<LiveStream[]>([]);
  const [broadcastHistory, setBroadcastHistory] = useState<BroadcastSummary[]>(
    [],
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [simHeartCount, setSimHeartCount] = useState(0);
  const [simCommentCount, setSimCommentCount] = useState(0);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2400);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const activeStream =
    streams.find((s) => s.id === activeStreamId) ?? streams[0];

  const handleOpenStream = useCallback(
    (streamId: string) => {
      const target = streams.find((s) => s.id === streamId);
      if (!target) return;
      setActiveStreamId(streamId);
      setActiveScreen('viewer');
      setWatchHistory((prev) => [
        target,
        ...prev.filter((item) => item.id !== target.id),
      ]);
    },
    [streams],
  );

  const handleSwitchViewerStream = useCallback(
    (direction: -1 | 1) => {
      const currentIdx = streams.findIndex((s) => s.id === activeStreamId);
      const nextIdx =
        (currentIdx + direction + streams.length) % streams.length;
      const nextStream = streams[nextIdx];
      setActiveStreamId(nextStream.id);
      setWatchHistory((prev) => [
        nextStream,
        ...prev.filter((item) => item.id !== nextStream.id),
      ]);
    },
    [activeStreamId, streams],
  );

  const handleToggleFollow = useCallback(
    (streamId: string) => {
      setStreams((prev) =>
        prev.map((s) => {
          if (s.id !== streamId) return s;
          const nextFollowing = !s.isFollowing;
          if (s.platform === 'YouTube') {
            showToast(
              nextFollowing
                ? `Subscribed ke ${s.hostHandle}`
                : `Unsubscribed dari ${s.hostHandle}`,
            );
          } else {
            showToast(
              nextFollowing
                ? `Mulai mengikuti ${s.hostHandle}`
                : `Berhenti mengikuti ${s.hostHandle}`,
            );
          }
          return {...s, isFollowing: nextFollowing};
        }),
      );
    },
    [showToast],
  );

  const handleTogglePlatformConnection = useCallback(
    (platform: LivePlatform) => {
      if (platform === 'YouTube') {
        setYtConnected((prev) => {
          const next = !prev;
          showToast(
            next
              ? 'Akun YouTube Live terhubung'
              : 'Koneksi YouTube Live dinonaktifkan',
          );
          return next;
        });
      } else {
        setTtConnected((prev) => {
          const next = !prev;
          showToast(
            next
              ? 'Akun TikTok Live terhubung'
              : 'Koneksi TikTok Live dinonaktifkan',
          );
          return next;
        });
      }
    },
    [showToast],
  );

  const handleReadNotification = useCallback((notifId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? {...n, unread: false} : n)),
    );
  }, []);

  const handleBroadcastComplete = useCallback(
    (summary: BroadcastSummary) => {
      setBroadcastHistory((prev) => [summary, ...prev]);
      showToast('Siaran disimpan ke Riwayat Live');
    },
    [showToast],
  );

  useEffect(() => {
    if (activeScreen !== 'viewer') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleSwitchViewerStream(-1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleSwitchViewerStream(1);
      } else if (e.key === 'Escape') {
        setActiveScreen('home');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeScreen, handleSwitchViewerStream]);

  const isDarkStatus = activeScreen === 'viewer' || activeScreen === 'host';

  // MODE ADAPTIF: Samsung DeX, Mode Desktop di HP, Tablet, maupun Fullscreen Mobile
  if (layoutMode === 'adaptive') {
    return (
      <div className="h-[100dvh] w-full flex flex-col bg-slate-100 text-slate-900 overflow-hidden">
        {/* Bar Kontrol Prototipe Ringkas untuk DeX / Desktop */}
        <div className="h-12 px-3 sm:px-5 bg-white border-b border-slate-200 flex items-center justify-between gap-2 shrink-0 z-30">
          <div className="flex items-center gap-2 min-w-0">
            <MonitorSmartphone className="w-4 h-4 text-slate-700 shrink-0" />
            <span className="text-xs font-bold text-slate-900 truncate">
              StreamApp Gaming · YouTube & TikTok
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Switch Mode DeX/Penuh vs Bingkai HP */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setLayoutMode('adaptive')}
                className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-white text-slate-900 shadow-xs flex items-center gap-1 whitespace-nowrap">
                <Maximize2 className="w-3 h-3" />
                <span>DeX / Penuh</span>
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('phone')}
                className="px-2.5 py-1 text-[11px] font-semibold rounded-lg text-slate-500 hover:text-slate-800 flex items-center gap-1 whitespace-nowrap transition">
                <Smartphone className="w-3 h-3" />
                <span>Bingkai HP</span>
              </button>
            </div>

            {/* Switch Clean UI vs Wireframe */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setThemeMode('clean')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg whitespace-nowrap transition ${
                  themeMode === 'clean'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}>
                Clean UI
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('wireframe')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg whitespace-nowrap transition ${
                  themeMode === 'wireframe'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}>
                Wireframe
              </button>
            </div>
          </div>
        </div>

        {/* Konten Utama Full-Viewport */}
        <main className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
          {activeScreen === 'home' && (
            <HomeFeedScreen
              themeMode={themeMode}
              layoutMode="adaptive"
              activeTab={activeTab}
              onSwitchTab={setActiveTab}
              streams={streams}
              selectedPlatform={selectedPlatform}
              onSelectPlatform={setSelectedPlatform}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onOpenStream={handleOpenStream}
              onOpenHost={() => setActiveScreen('host')}
              notifications={notifications}
              onReadNotification={handleReadNotification}
              watchHistory={watchHistory}
              broadcastHistory={broadcastHistory}
              ytConnected={ytConnected}
              ttConnected={ttConnected}
              onTogglePlatformConnection={handleTogglePlatformConnection}
              onShowToast={showToast}
            />
          )}

          {activeScreen === 'viewer' && (
            <ViewerScreen
              stream={activeStream}
              themeMode={themeMode}
              layoutMode="adaptive"
              onClose={() => setActiveScreen('home')}
              onSwitchStream={handleSwitchViewerStream}
              onToggleFollow={handleToggleFollow}
              onShowToast={showToast}
              externalHeartTrigger={simHeartCount}
              externalCommentTrigger={simCommentCount}
            />
          )}

          {activeScreen === 'host' && (
            <HostScreen
              themeMode={themeMode}
              layoutMode="adaptive"
              onClose={() => setActiveScreen('home')}
              onBroadcastComplete={handleBroadcastComplete}
              onShowToast={showToast}
            />
          )}

          {toastMessage && (
            <div
              role="status"
              aria-live="polite"
              className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900/90 text-white text-xs font-semibold shadow-lg whitespace-nowrap backdrop-blur-md pointer-events-none">
              {toastMessage}
            </div>
          )}
        </main>
      </div>
    );
  }

  // MODE BINGKAI HP (Pratinjau 9:16 Android)
  return (
    <div className="min-h-[100dvh] bg-slate-100 text-slate-900 flex flex-col items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-5xl lg:grid lg:grid-cols-[minmax(300px,360px)_390px] lg:gap-10 items-center justify-center">
        {/* Panel Kontrol & Navigasi Alur Prototipe */}
        <aside className="w-full max-w-[390px] mx-auto lg:max-w-none mb-3 lg:mb-0 space-y-4">
          <div className="bg-white rounded-2xl p-3.5 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <MonitorSmartphone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xs font-bold text-slate-900 truncate">
                    Gaming YouTube & TikTok
                  </h2>
                  <p className="text-[11px] text-slate-500 truncate">
                    Pratinjau Bingkai Android
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={() => setThemeMode('clean')}
                  className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-lg whitespace-nowrap transition ${
                    themeMode === 'clean'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}>
                  Clean UI
                </button>
                <button
                  type="button"
                  onClick={() => setThemeMode('wireframe')}
                  className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-lg whitespace-nowrap transition ${
                    themeMode === 'wireframe'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}>
                  Wireframe
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setLayoutMode('adaptive')}
                className="py-1.5 px-2 text-[11px] font-semibold rounded-lg text-slate-600 hover:text-slate-900 flex items-center justify-center gap-1.5 transition">
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Mode DeX / Penuh</span>
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('phone')}
                className="py-1.5 px-2 text-[11px] font-semibold rounded-lg bg-white text-slate-900 shadow-xs flex items-center justify-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5" />
                <span>Bingkai HP</span>
              </button>
            </div>
          </div>

          <div className="hidden lg:block bg-white rounded-2xl p-4 border border-slate-200 space-y-4">
            <div>
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                <span>Alur Layar Prototipe</span>
              </h3>
              <div className="grid grid-cols-2 gap-2 mt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveScreen('home');
                    setActiveTab('home');
                  }}
                  className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition ${
                    activeScreen === 'home' && activeTab === 'home'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}>
                  <Tv className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Beranda Live</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveScreen('home');
                    setActiveTab('profile');
                  }}
                  className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition ${
                    activeScreen === 'home' && activeTab === 'profile'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}>
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Akun YT & TT</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenStream(activeStream.id)}
                  className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition ${
                    activeScreen === 'viewer'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}>
                  <Heart className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Penonton + Chat</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveScreen('host')}
                  className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition ${
                    activeScreen === 'host'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}>
                  <Radio className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Host YT & TikTok</span>
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-900">
                Saluran YouTube & TikTok Aktif
              </h3>
              <div className="mt-2 space-y-1.5 max-h-56 overflow-y-auto dex-scrollbar">
                {streams.map((stream) => {
                  const isCurrent =
                    activeScreen === 'viewer' && activeStream.id === stream.id;
                  return (
                    <button
                      key={stream.id}
                      type="button"
                      onClick={() => handleOpenStream(stream.id)}
                      className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between gap-2 border transition ${
                        isCurrent
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-800 border-slate-200/70 hover:bg-slate-100'
                      }`}>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PlatformIcon
                          platform={stream.platform}
                          className={`w-4 h-4 shrink-0 ${
                            isCurrent
                              ? 'text-white'
                              : stream.platform === 'YouTube'
                                ? 'text-red-600'
                                : 'text-slate-900'
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">
                            {stream.hostHandle}
                          </p>
                          <p
                            className={`text-[11px] truncate ${
                              isCurrent ? 'text-slate-300' : 'text-slate-500'
                            }`}>
                            {stream.gameTitle} · {stream.platform}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-mono tabular-nums shrink-0 ${
                          isCurrent ? 'text-rose-300' : 'text-slate-500'
                        }`}>
                        {formatCompactCount(stream.viewers)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {activeScreen === 'viewer' && (
              <div className="pt-3 border-t border-slate-100">
                <h3 className="text-xs font-bold text-slate-900">
                  Simulasi Interaksi Penonton
                </h3>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => setSimCommentCount((c) => c + 1)}
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition">
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    <span>Kirim Chat</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimHeartCount((c) => c + 1)}
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold flex items-center justify-center gap-1.5 transition">
                    <Heart className="w-3.5 h-3.5 fill-current" />
                    <span>Kirim Suka</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Bingkai HP Android */}
        <main className="w-full max-w-[390px] mx-auto">
          <div className="relative w-full h-[780px] max-h-[84dvh] bg-white rounded-[38px] shadow-2xl border-[8px] border-slate-900 overflow-hidden flex flex-col">
            <PhoneStatusBar dark={isDarkStatus} themeMode={themeMode} />

            {activeScreen === 'home' && (
              <HomeFeedScreen
                themeMode={themeMode}
                layoutMode="phone"
                activeTab={activeTab}
                onSwitchTab={setActiveTab}
                streams={streams}
                selectedPlatform={selectedPlatform}
                onSelectPlatform={setSelectedPlatform}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onOpenStream={handleOpenStream}
                onOpenHost={() => setActiveScreen('host')}
                notifications={notifications}
                onReadNotification={handleReadNotification}
                watchHistory={watchHistory}
                broadcastHistory={broadcastHistory}
                ytConnected={ytConnected}
                ttConnected={ttConnected}
                onTogglePlatformConnection={handleTogglePlatformConnection}
                onShowToast={showToast}
              />
            )}

            {activeScreen === 'viewer' && (
              <ViewerScreen
                stream={activeStream}
                themeMode={themeMode}
                layoutMode="phone"
                onClose={() => setActiveScreen('home')}
                onSwitchStream={handleSwitchViewerStream}
                onToggleFollow={handleToggleFollow}
                onShowToast={showToast}
                externalHeartTrigger={simHeartCount}
                externalCommentTrigger={simCommentCount}
              />
            )}

            {activeScreen === 'host' && (
              <HostScreen
                themeMode={themeMode}
                layoutMode="phone"
                onClose={() => setActiveScreen('home')}
                onBroadcastComplete={handleBroadcastComplete}
                onShowToast={showToast}
              />
            )}

            {toastMessage && (
              <div
                role="status"
                aria-live="polite"
                className="absolute top-12 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 rounded-full bg-slate-900/90 text-white text-[11px] font-semibold shadow-lg whitespace-nowrap backdrop-blur-md pointer-events-none">
                {toastMessage}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
