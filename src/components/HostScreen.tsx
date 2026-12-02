import {FormEvent, useEffect, useRef, useState} from 'react';
import {
  Camera,
  Heart,
  Mic,
  MicOff,
  Monitor,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  POPULAR_GAMES,
  SIMULATED_TIKTOK_COMMENTS,
  SIMULATED_YOUTUBE_COMMENTS,
} from '../data/streams';
import {
  BroadcastSummary,
  BroadcastTarget,
  CaptureSourceMode,
  ChatMessage,
  FloatingHeart,
  HostPhase,
  LayoutMode,
  LivePlatform,
  ThemeMode,
} from '../types';
import {LiveSceneCanvas} from './LiveSceneCanvas';
import {PlatformIcon} from './PlatformIcon';

interface HostScreenProps {
  themeMode: ThemeMode;
  layoutMode: LayoutMode;
  onClose: () => void;
  onBroadcastComplete: (summary: BroadcastSummary) => void;
  onShowToast: (msg: string) => void;
}

function formatTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getTargetLabel(target: BroadcastTarget): string {
  if (target === 'Both') return 'YouTube + TikTok';
  return target;
}

export function HostScreen({
  themeMode,
  layoutMode,
  onClose,
  onBroadcastComplete,
  onShowToast,
}: HostScreenProps) {
  const [phase, setPhase] = useState<HostPhase>('setup');
  const [title, setTitle] = useState('');
  const [gameTitle, setGameTitle] = useState(POPULAR_GAMES[0]);
  const [target, setTarget] = useState<BroadcastTarget>('Both');
  const [captureSource, setCaptureSource] =
    useState<CaptureSourceMode>('game_pip');

  const [facecamEnabled, setFacecamEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);
  const [gameAudioEnabled, setGameAudioEnabled] = useState(true);
  const [useRealScreenCapture, setUseRealScreenCapture] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [ytViewers, setYtViewers] = useState(24);
  const [ttViewers, setTtViewers] = useState(36);
  const [peakViewers, setPeakViewers] = useState(60);
  const [totalLikes, setTotalLikes] = useState(0);
  const [comments, setComments] = useState<ChatMessage[]>([]);
  const [hostMessage, setHostMessage] = useState('');
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [finalSummary, setFinalSummary] = useState<BroadcastSummary | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mobileChatRef = useRef<HTMLDivElement | null>(null);
  const desktopChatRef = useRef<HTMLDivElement | null>(null);
  const simIdxRef = useRef(0);

  const isAdaptive = layoutMode === 'adaptive';
  const isWireframe = themeMode === 'wireframe';

  const stopMediaTracks = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setUseRealScreenCapture(false);
  };

  const requestScreenCapture = async () => {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      onShowToast('Tangkapan layar browser tidak tersedia, memakai simulasi.');
      return;
    }
    try {
      stopMediaTracks();
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });
      mediaStreamRef.current = stream;
      setUseRealScreenCapture(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        setUseRealScreenCapture(false);
      });
      onShowToast('Layar game berhasil ditangkap');
    } catch {
      setUseRealScreenCapture(false);
      onShowToast('Tangkap layar dibatalkan, memakai simulasi gameplay.');
    }
  };

  useEffect(() => {
    return () => {
      stopMediaTracks();
    };
  }, []);

  useEffect(() => {
    if (useRealScreenCapture && videoRef.current && mediaStreamRef.current) {
      videoRef.current.srcObject = mediaStreamRef.current;
    }
  }, [useRealScreenCapture, phase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement ||
        document.activeElement instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        setMicEnabled((prev) => !prev);
      } else if (e.key === 'Escape' && phase === 'setup') {
        stopMediaTracks();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, onClose]);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setCountdown(null);
      setPhase('live');
      setElapsedSeconds(0);
      const initYt = target === 'TikTok' ? 0 : 24;
      const initTt = target === 'YouTube' ? 0 : 36;
      setYtViewers(initYt);
      setTtViewers(initTt);
      setPeakViewers(initYt + initTt);
      setTotalLikes(28);
      setComments([
        {
          id: 'host-start',
          user: 'Sistem',
          text: `Live ${gameTitle} dimulai ke ${getTargetLabel(target)}!`,
          isSystem: true,
        },
      ]);
      return;
    }
    const timer = window.setTimeout(() => {
      setCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 850);
    return () => window.clearTimeout(timer);
  }, [countdown, target, gameTitle]);

  useEffect(() => {
    if (phase !== 'live') return;

    const timerInterval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    const activityInterval = window.setInterval(() => {
      if (target === 'YouTube' || target === 'Both') {
        setYtViewers((prev) =>
          Math.max(10, prev + Math.floor(Math.random() * 7) - 1),
        );
      }
      if (target === 'TikTok' || target === 'Both') {
        setTtViewers((prev) =>
          Math.max(14, prev + Math.floor(Math.random() * 9) - 1),
        );
      }

      const incomingPlatform: LivePlatform =
        target === 'YouTube'
          ? 'YouTube'
          : target === 'TikTok'
            ? 'TikTok'
            : simIdxRef.current % 2 === 0
              ? 'YouTube'
              : 'TikTok';

      const pool =
        incomingPlatform === 'YouTube'
          ? SIMULATED_YOUTUBE_COMMENTS
          : SIMULATED_TIKTOK_COMMENTS;
      const sim = pool[simIdxRef.current % pool.length];
      simIdxRef.current += 1;

      setComments((prev) => [
        ...prev.slice(-20),
        {
          id: `host-sim-${Date.now()}-${Math.random()}`,
          user: sim.user,
          text: sim.text,
          platform: incomingPlatform,
        },
      ]);

      const heartId = Date.now() + Math.random();
      setHearts((prev) => [
        ...prev.slice(-10),
        {
          id: heartId,
          tx: Math.round((Math.random() - 0.5) * 40),
          tx2: Math.round((Math.random() - 0.5) * 50),
          color: incomingPlatform === 'YouTube' ? '#ef4444' : '#f43f5e',
        },
      ]);
      setTotalLikes((prev) => prev + Math.floor(Math.random() * 6) + 2);

      window.setTimeout(() => {
        setHearts((prev) => prev.filter((h) => h.id !== heartId));
      }, 1600);
    }, 2500);

    return () => {
      window.clearInterval(timerInterval);
      window.clearInterval(activityInterval);
    };
  }, [phase, target]);

  useEffect(() => {
    const combined =
      (target === 'TikTok' ? 0 : ytViewers) +
      (target === 'YouTube' ? 0 : ttViewers);
    setPeakViewers((pk) => Math.max(pk, combined));
  }, [ytViewers, ttViewers, target]);

  useEffect(() => {
    if (mobileChatRef.current) {
      mobileChatRef.current.scrollTop = mobileChatRef.current.scrollHeight;
    }
    if (desktopChatRef.current) {
      desktopChatRef.current.scrollTop = desktopChatRef.current.scrollHeight;
    }
  }, [comments]);

  const handleEndLive = () => {
    const summary: BroadcastSummary = {
      id: `broadcast-${Date.now()}`,
      title: title.trim() || `Push Rank ${gameTitle}`,
      gameTitle,
      target,
      durationSeconds: Math.max(1, elapsedSeconds),
      peakViewers,
      totalLikes,
      newFollowers: Math.max(3, Math.floor(peakViewers / 5)),
      timestamp: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    stopMediaTracks();
    setFinalSummary(summary);
    onBroadcastComplete(summary);
    setPhase('summary');
  };

  const handleSendHostReply = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = hostMessage.trim();
    if (!trimmed) return;
    setComments((prev) => [
      ...prev.slice(-20),
      {
        id: `host-msg-${Date.now()}`,
        user: '@akun_anda',
        text: trimmed,
        isHost: true,
      },
    ]);
    setHostMessage('');
  };

  const activeViewerTotal =
    (target === 'TikTok' ? 0 : ytViewers) +
    (target === 'YouTube' ? 0 : ttViewers);

  const renderSetupForm = (compact: boolean) => (
    <div className="space-y-3">
      <div
        className={`rounded-2xl p-3.5 border space-y-3 ${
          isWireframe
            ? 'bg-slate-900/85 border-dashed border-slate-400'
            : compact
              ? 'bg-black/65 backdrop-blur-md border-white/15'
              : 'bg-slate-800/70 border-slate-700'
        }`}>
        <div>
          <p className="text-[11px] font-semibold text-slate-300 mb-2">
            Platform Livestream Gaming
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setTarget('YouTube')}
              className={`min-h-[38px] px-2 py-1.5 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 border transition ${
                target === 'YouTube'
                  ? 'bg-red-600 border-red-500 text-white'
                  : 'bg-white/10 border-white/10 text-slate-200 hover:bg-white/15'
              }`}>
              <PlatformIcon platform="YouTube" className="w-3.5 h-3.5" />
              <span>YouTube</span>
            </button>

            <button
              type="button"
              onClick={() => setTarget('TikTok')}
              className={`min-h-[38px] px-2 py-1.5 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 border transition ${
                target === 'TikTok'
                  ? 'bg-rose-500 border-rose-400 text-white'
                  : 'bg-white/10 border-white/10 text-slate-200 hover:bg-white/15'
              }`}>
              <PlatformIcon platform="TikTok" className="w-3.5 h-3.5" />
              <span>TikTok</span>
            </button>

            <button
              type="button"
              onClick={() => setTarget('Both')}
              className={`min-h-[38px] px-2 py-1.5 rounded-xl text-[11px] font-semibold flex items-center justify-center border transition ${
                target === 'Both'
                  ? 'bg-white border-white text-slate-900'
                  : 'bg-white/10 border-white/10 text-slate-200 hover:bg-white/15'
              }`}>
              <span>Keduanya</span>
            </button>
          </div>
        </div>

        {/* Pilihan Game */}
        <div className="flex items-center gap-2">
          <label
            htmlFor="hostGameSelect"
            className="text-[11px] text-slate-300 shrink-0">
            Game:
          </label>
          <select
            id="hostGameSelect"
            value={gameTitle}
            onChange={(e) => setGameTitle(e.target.value)}
            className="flex-1 bg-white/15 text-white text-xs font-medium rounded-lg px-2.5 py-1.5 focus:outline-none">
            {POPULAR_GAMES.map((g) => (
              <option key={g} value={g} className="text-slate-900">
                {g}
              </option>
            ))}
          </select>
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={`Judul live ${gameTitle} (mis. Push Rank / Mabar)...`}
          maxLength={60}
          className="w-full bg-transparent border-b border-white/20 pb-2 text-xs font-medium text-white placeholder-slate-400 focus:outline-none focus:border-white"
        />

        {/* Sumber Video: Layar Game + Facecam / Layar Saja / Kamera */}
        <div>
          <p className="text-[11px] font-semibold text-slate-300 mb-1.5">
            Sumber Tampilan
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setCaptureSource('game_pip')}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border transition ${
                captureSource === 'game_pip'
                  ? 'bg-white text-slate-900 border-white'
                  : 'bg-white/10 text-slate-200 border-white/10'
              }`}>
              Game + Cam
            </button>
            <button
              type="button"
              onClick={() => setCaptureSource('game_only')}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border transition ${
                captureSource === 'game_only'
                  ? 'bg-white text-slate-900 border-white'
                  : 'bg-white/10 text-slate-200 border-white/10'
              }`}>
              Layar Game
            </button>
            <button
              type="button"
              onClick={() => setCaptureSource('camera')}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border transition ${
                captureSource === 'camera'
                  ? 'bg-white text-slate-900 border-white'
                  : 'bg-white/10 text-slate-200 border-white/10'
              }`}>
              Kamera Saja
            </button>
          </div>
        </div>
      </div>

      {/* Kontrol Audio & Screen Capture */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setMicEnabled((m) => !m)}
          className={`min-h-[44px] rounded-xl px-2 py-2 flex flex-col items-center justify-center gap-1 border text-[11px] font-medium transition ${
            micEnabled
              ? 'bg-black/45 border-white/15 text-white'
              : 'bg-rose-500/30 border-rose-400/50 text-rose-100'
          }`}>
          {micEnabled ? (
            <Mic className="w-4 h-4" />
          ) : (
            <MicOff className="w-4 h-4" />
          )}
          <span>{micEnabled ? 'Mic On' : 'Mic Off'}</span>
        </button>

        <button
          type="button"
          onClick={() => setGameAudioEnabled((a) => !a)}
          className={`min-h-[44px] rounded-xl px-2 py-2 flex flex-col items-center justify-center gap-1 border text-[11px] font-medium transition ${
            gameAudioEnabled
              ? 'bg-black/45 border-white/15 text-white'
              : 'bg-rose-500/30 border-rose-400/50 text-rose-100'
          }`}>
          {gameAudioEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
          <span>{gameAudioEnabled ? 'Audio Game' : 'Game Bisu'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (useRealScreenCapture) {
              stopMediaTracks();
              onShowToast('Beralih ke simulasi gameplay');
            } else {
              requestScreenCapture();
            }
          }}
          className={`min-h-[44px] rounded-xl px-2 py-2 flex flex-col items-center justify-center gap-1 border text-[11px] font-medium transition ${
            useRealScreenCapture
              ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-100'
              : 'bg-black/45 border-white/15 text-white'
          }`}>
          <Monitor className="w-4 h-4" />
          <span>{useRealScreenCapture ? 'Layar Aktif' : 'Tangkap Layar'}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => setCountdown(3)}
        className={`w-full h-12 rounded-2xl font-bold text-sm transition active:scale-[0.98] ${
          isWireframe
            ? 'bg-white text-slate-900 border-2 border-dashed border-slate-300'
            : target === 'YouTube'
              ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg'
              : 'bg-rose-500 hover:bg-rose-600 text-white shadow-lg'
        }`}>
        Mulai Live {gameTitle} ({getTargetLabel(target)})
      </button>
    </div>
  );

  return (
    <div
      className={`flex-1 min-h-0 flex relative bg-slate-950 text-white overflow-hidden ${
        isAdaptive && phase !== 'summary' ? 'flex-col md:flex-row' : 'flex-col'
      }`}>
      {phase !== 'summary' && (
        <div className="flex-1 min-w-0 min-h-0 flex flex-col relative overflow-hidden">
          {useRealScreenCapture ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 w-full h-full object-contain bg-black"
            />
          ) : (
            <div className="absolute inset-0">
              <LiveSceneCanvas
                sceneType="moba"
                themeMode={themeMode}
                isHostSim
                captureSource={captureSource}
                gameTitle={gameTitle}
                facecamEnabled={facecamEnabled}
                micEnabled={micEnabled}
              />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-transparent to-black/85 pointer-events-none" />

          {countdown !== null && countdown > 0 && (
            <div className="absolute inset-0 z-50 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center px-6 text-center">
              <div className="text-6xl font-bold font-mono tabular-nums text-white">
                {countdown}
              </div>
              <p className="text-xs text-slate-300 mt-3 font-medium">
                Menyiapkan stream {gameTitle} ke {getTargetLabel(target)}...
              </p>
            </div>
          )}

          {phase === 'setup' && (
            <div className="relative z-20 flex-1 min-h-0 flex flex-col justify-between p-4 overflow-y-auto no-scrollbar">
              <div className="flex items-center justify-between shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    stopMediaTracks();
                    onClose();
                  }}
                  aria-label="Tutup persiapan siaran"
                  className="w-10 h-10 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center text-white hover:bg-black/70 transition">
                  <X className="w-4 h-4" />
                </button>

                <div className="px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[11px] font-semibold">
                  Host Gaming YT & TikTok
                </div>

                <button
                  type="button"
                  onClick={() => setFacecamEnabled((f) => !f)}
                  aria-label="Toggle Facecam PiP"
                  title="Facecam PiP"
                  className={`w-10 h-10 rounded-full border flex items-center justify-center transition ${
                    facecamEnabled
                      ? 'bg-black/45 border-white/15 text-white'
                      : 'bg-rose-500/40 border-rose-400/50 text-rose-100'
                  }`}>
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              <div className={`mt-4 ${isAdaptive ? 'md:hidden' : ''}`}>
                {renderSetupForm(true)}
              </div>
            </div>
          )}

          {phase === 'live' && (
            <div className="relative z-20 flex-1 min-h-0 flex flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/15 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-rose-500 live-dot shrink-0" />
                    <span className="text-[11px] font-bold">LIVE</span>
                    <span className="text-white/40">·</span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-200">
                      {formatTimer(elapsedSeconds)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="bg-black/50 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/15 text-[11px] font-mono tabular-nums font-semibold">
                      {activeViewerTotal} menonton
                    </div>
                    <button
                      type="button"
                      onClick={handleEndLive}
                      className={`px-3 py-1.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold transition ${
                        isAdaptive ? 'md:hidden' : ''
                      }`}>
                      Akhiri
                    </button>
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <div className="bg-black/45 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/10 max-w-[85%]">
                    <p className="text-[11px] font-bold text-amber-300 truncate">
                      {gameTitle}
                    </p>
                    <p className="text-xs font-medium text-white truncate">
                      {title.trim() || `Push Rank ${gameTitle}`}
                    </p>
                    <div className="flex items-center gap-2.5 text-[10px] text-slate-300 font-mono tabular-nums mt-1">
                      {(target === 'YouTube' || target === 'Both') && (
                        <span className="inline-flex items-center gap-1">
                          <PlatformIcon
                            platform="YouTube"
                            className="w-3 h-3 text-red-500"
                          />
                          <span>YT: {ytViewers}</span>
                        </span>
                      )}
                      {(target === 'TikTok' || target === 'Both') && (
                        <span className="inline-flex items-center gap-1">
                          <PlatformIcon
                            platform="TikTok"
                            className="w-3 h-3 text-cyan-300"
                          />
                          <span>TT: {ttViewers}</span>
                        </span>
                      )}
                      <span>· {totalLikes} suka</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex-1" />

              <div className="absolute inset-0 pointer-events-none overflow-hidden z-30">
                {hearts.map((heart) => (
                  <div
                    key={heart.id}
                    className="floating-heart"
                    style={
                      {
                        '--tx': `${heart.tx}px`,
                        '--tx2': `${heart.tx2}px`,
                        color: heart.color,
                      } as React.CSSProperties
                    }>
                    <Heart className="w-5 h-5 fill-current" />
                  </div>
                ))}
              </div>

              <div className={`space-y-2.5 ${isAdaptive ? 'md:hidden' : ''}`}>
                <div
                  ref={mobileChatRef}
                  className="h-36 overflow-y-auto no-scrollbar flex flex-col gap-1.5 pr-8">
                  <div className="mt-auto space-y-1.5">
                    {comments.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-xl px-2.5 py-1.5 text-xs leading-snug w-fit max-w-full flex items-start gap-1.5 ${
                          msg.isSystem
                            ? 'bg-emerald-500/25 border border-emerald-400/30 text-emerald-100'
                            : 'bg-black/45 backdrop-blur-[2px] border border-white/10 text-white'
                        }`}>
                        {msg.platform && !msg.isSystem && (
                          <PlatformIcon
                            platform={msg.platform}
                            className={`w-3 h-3 mt-0.5 shrink-0 ${
                              msg.platform === 'YouTube'
                                ? 'text-red-500'
                                : 'text-cyan-300'
                            }`}
                          />
                        )}
                        <div>
                          {!msg.isSystem && (
                            <span
                              className={`font-semibold mr-1.5 ${
                                msg.isHost ? 'text-amber-300' : 'text-slate-300'
                              }`}>
                              {msg.user}
                              {msg.isHost ? ' (Anda)' : ''}
                            </span>
                          )}
                          <span>{msg.text}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <form
                    onSubmit={handleSendHostReply}
                    className="flex-1 flex items-center bg-black/50 backdrop-blur-md border border-white/15 rounded-full px-3.5 py-1.5 min-h-[42px]">
                    <input
                      type="text"
                      value={hostMessage}
                      onChange={(e) => setHostMessage(e.target.value)}
                      placeholder="Balas chat penonton..."
                      className="w-full bg-transparent text-xs text-white placeholder-slate-300 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="ml-2 text-xs font-semibold text-amber-300 hover:text-amber-200 whitespace-nowrap shrink-0">
                      Kirim
                    </button>
                  </form>

                  <button
                    type="button"
                    onClick={() => setMicEnabled((m) => !m)}
                    aria-label={micEnabled ? 'Bisukan mikrofon' : 'Aktifkan mikrofon'}
                    className={`w-10 h-10 rounded-full border flex items-center justify-center transition shrink-0 ${
                      micEnabled
                        ? 'bg-black/50 border-white/15 text-white'
                        : 'bg-rose-500 border-rose-400 text-white'
                    }`}>
                    {micEnabled ? (
                      <Mic className="w-4 h-4" />
                    ) : (
                      <MicOff className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setGameAudioEnabled((a) => !a)}
                    aria-label="Audio game"
                    className={`w-10 h-10 rounded-full border flex items-center justify-center transition shrink-0 ${
                      gameAudioEnabled
                        ? 'bg-black/50 border-white/15 text-white'
                        : 'bg-rose-500 border-rose-400 text-white'
                    }`}>
                    {gameAudioEnabled ? (
                      <Volume2 className="w-4 h-4" />
                    ) : (
                      <VolumeX className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setFacecamEnabled((f) => !f)}
                    aria-label="Facecam PiP"
                    className={`w-10 h-10 rounded-full border flex items-center justify-center transition shrink-0 ${
                      facecamEnabled
                        ? 'bg-black/50 border-white/15 text-white'
                        : 'bg-slate-800 border-white/15 text-slate-400'
                    }`}>
                    <Camera className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Panel Studio Samping Khusus Samsung DeX / Mode Desktop */}
      {isAdaptive && phase !== 'summary' && (
        <aside className="hidden md:flex md:w-[360px] lg:w-[400px] shrink-0 min-h-0 flex-col bg-slate-900 border-l border-slate-800">
          {phase === 'setup' ? (
            <div className="flex-1 min-h-0 overflow-y-auto dex-scrollbar p-5 flex flex-col justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Studio Gaming YouTube & TikTok
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Pilih game, sumber tangkapan layar, dan platform tujuan sebelum mulai live.
                </p>
              </div>
              {renderSetupForm(false)}
            </div>
          ) : (
            <div className="flex-1 min-h-0 flex flex-col">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between shrink-0">
                <span className="text-xs font-bold text-white truncate">
                  Chat {gameTitle} ({getTargetLabel(target)})
                </span>
                <button
                  type="button"
                  onClick={handleEndLive}
                  className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold transition shrink-0">
                  Akhiri Live
                </button>
              </div>

              <div
                ref={desktopChatRef}
                className="flex-1 min-h-0 overflow-y-auto dex-scrollbar p-4 space-y-2">
                {comments.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl px-3 py-2 text-xs leading-relaxed flex items-start gap-2 ${
                      msg.isSystem
                        ? 'bg-emerald-500/20 border border-emerald-400/30 text-emerald-100'
                        : 'bg-slate-800/75 border border-slate-700/60 text-white'
                    }`}>
                    {msg.platform && !msg.isSystem && (
                      <PlatformIcon
                        platform={msg.platform}
                        className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                          msg.platform === 'YouTube'
                            ? 'text-red-500'
                            : 'text-cyan-300'
                        }`}
                      />
                    )}
                    <div>
                      {!msg.isSystem && (
                        <span
                          className={`font-semibold mr-1.5 ${
                            msg.isHost ? 'text-amber-300' : 'text-slate-300'
                          }`}>
                          {msg.user}
                          {msg.isHost ? ' (Anda)' : ''}
                        </span>
                      )}
                      <span>{msg.text}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3.5 border-t border-slate-800 space-y-2.5 shrink-0">
                <form
                  onSubmit={handleSendHostReply}
                  className="flex items-center bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 min-h-[42px]">
                  <input
                    type="text"
                    value={hostMessage}
                    onChange={(e) => setHostMessage(e.target.value)}
                    placeholder="Balas chat mabar YT & TikTok..."
                    className="w-full bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="ml-2 text-xs font-semibold text-amber-300 hover:text-amber-200 whitespace-nowrap shrink-0">
                    Kirim
                  </button>
                </form>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setMicEnabled((m) => !m)}
                    className={`min-h-[40px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                      micEnabled
                        ? 'bg-slate-800 hover:bg-slate-700 text-white'
                        : 'bg-rose-500 text-white'
                    }`}>
                    {micEnabled ? (
                      <Mic className="w-3.5 h-3.5" />
                    ) : (
                      <MicOff className="w-3.5 h-3.5" />
                    )}
                    <span>{micEnabled ? 'Mic On' : 'Mic Off'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGameAudioEnabled((a) => !a)}
                    className={`min-h-[40px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                      gameAudioEnabled
                        ? 'bg-slate-800 hover:bg-slate-700 text-white'
                        : 'bg-rose-500 text-white'
                    }`}>
                    {gameAudioEnabled ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5" />
                    )}
                    <span>{gameAudioEnabled ? 'Game Sound' : 'Mute'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFacecamEnabled((f) => !f)}
                    className={`min-h-[40px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                      facecamEnabled
                        ? 'bg-slate-800 hover:bg-slate-700 text-white'
                        : 'bg-slate-800/60 text-slate-400'
                    }`}>
                    <Camera className="w-3.5 h-3.5" />
                    <span>{facecamEnabled ? 'Facecam' : 'No Cam'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </aside>
      )}

      {/* FASE C: RINGKASAN SIARAN GAMING SELESAI */}
      {phase === 'summary' && finalSummary && (
        <div className="relative z-30 flex-1 flex flex-col items-center justify-center p-5 bg-slate-950/95">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-white/15 p-5 text-center">
            <p className="text-xs font-semibold text-amber-300">
              {finalSummary.gameTitle} · {getTargetLabel(finalSummary.target)}
            </p>
            <h2 className="text-base font-bold text-white mt-1 line-clamp-2">
              {finalSummary.title}
            </h2>
            <p className="text-[11px] text-slate-400 mt-1">
              Selesai pukul {finalSummary.timestamp}
            </p>

            <div className="grid grid-cols-2 gap-3 mt-5">
              <div className="rounded-2xl bg-slate-800/70 p-3">
                <div className="text-lg font-bold font-mono tabular-nums text-white">
                  {formatTimer(finalSummary.durationSeconds)}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Durasi Live
                </div>
              </div>
              <div className="rounded-2xl bg-slate-800/70 p-3">
                <div className="text-lg font-bold font-mono tabular-nums text-white">
                  {finalSummary.peakViewers}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Puncak Penonton
                </div>
              </div>
              <div className="rounded-2xl bg-slate-800/70 p-3">
                <div className="text-lg font-bold font-mono tabular-nums text-white">
                  {finalSummary.totalLikes}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Total Suka
                </div>
              </div>
              <div className="rounded-2xl bg-slate-800/70 p-3">
                <div className="text-lg font-bold font-mono tabular-nums text-emerald-400">
                  +{finalSummary.newFollowers}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Subscriber / Pengikut
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-xl bg-white text-slate-900 font-bold text-xs mt-5 hover:bg-slate-100 transition">
              Kembali ke Beranda
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
