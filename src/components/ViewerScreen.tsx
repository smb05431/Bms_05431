import {FormEvent, TouchEvent, useEffect, useRef, useState} from 'react';
import {ChevronDown, ChevronUp, Gift, Heart, Share2, X} from 'lucide-react';
import {
  SIMULATED_TIKTOK_COMMENTS,
  SIMULATED_YOUTUBE_COMMENTS,
} from '../data/streams';
import {
  ChatMessage,
  FloatingHeart,
  LayoutMode,
  LiveStream,
  ThemeMode,
} from '../types';
import {formatCompactCount} from './HomeFeedScreen';
import {LiveSceneCanvas} from './LiveSceneCanvas';
import {PlatformIcon} from './PlatformIcon';

interface ViewerScreenProps {
  stream: LiveStream;
  themeMode: ThemeMode;
  layoutMode: LayoutMode;
  onClose: () => void;
  onSwitchStream: (direction: -1 | 1) => void;
  onToggleFollow: (streamId: string) => void;
  onShowToast: (msg: string) => void;
  externalHeartTrigger?: number;
  externalCommentTrigger?: number;
}

const HEART_COLORS_YT = ['#ef4444', '#f87171', '#f59e0b', '#ffffff'];
const HEART_COLORS_TT = ['#f43f5e', '#22d3ee', '#fb7185', '#ffffff'];

export function ViewerScreen({
  stream,
  themeMode,
  layoutMode,
  onClose,
  onSwitchStream,
  onToggleFollow,
  onShowToast,
  externalHeartTrigger = 0,
  externalCommentTrigger = 0,
}: ViewerScreenProps) {
  const [comments, setComments] = useState<ChatMessage[]>([]);
  const [commentInput, setCommentInput] = useState('');
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [likeCount, setLikeCount] = useState(stream.likes);
  const [viewerDelta, setViewerDelta] = useState(0);

  const mobileChatRef = useRef<HTMLDivElement | null>(null);
  const desktopChatRef = useRef<HTMLDivElement | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const simIndexRef = useRef(0);

  const isYouTube = stream.platform === 'YouTube';
  const isAdaptive = layoutMode === 'adaptive';
  const commentPool = isYouTube
    ? SIMULATED_YOUTUBE_COMMENTS
    : SIMULATED_TIKTOK_COMMENTS;

  useEffect(() => {
    setComments(
      stream.initialComments.map((c, idx) => ({
        id: `${stream.id}-init-${idx}`,
        ...c,
      })),
    );
    setLikeCount(stream.likes);
    setViewerDelta(0);
    setHearts([]);
  }, [stream.id, stream.initialComments, stream.likes]);

  useEffect(() => {
    if (mobileChatRef.current) {
      mobileChatRef.current.scrollTop = mobileChatRef.current.scrollHeight;
    }
    if (desktopChatRef.current) {
      desktopChatRef.current.scrollTop = desktopChatRef.current.scrollHeight;
    }
  }, [comments]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const nextComment = commentPool[simIndexRef.current % commentPool.length];
      simIndexRef.current += 1;

      setComments((prev) => [
        ...prev.slice(-24),
        {
          id: `sim-${Date.now()}-${Math.random()}`,
          user: nextComment.user,
          text: nextComment.text,
          platform: stream.platform,
        },
      ]);

      setViewerDelta((prev) => {
        const step = Math.floor(Math.random() * 9) - 3;
        return Math.max(-25, prev + step);
      });
    }, 3600);

    return () => window.clearInterval(interval);
  }, [stream.id, stream.platform, commentPool]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      spawnHeart(false);
    }, 2200);
    return () => window.clearInterval(interval);
  }, [stream.platform]);

  useEffect(() => {
    if (externalHeartTrigger > 0) {
      spawnHeart(true);
    }
  }, [externalHeartTrigger]);

  useEffect(() => {
    if (externalCommentTrigger > 0) {
      const sample = commentPool[simIndexRef.current % commentPool.length];
      simIndexRef.current += 1;
      setComments((prev) => [
        ...prev.slice(-24),
        {
          id: `ext-${Date.now()}`,
          user: sample.user,
          text: sample.text,
          platform: stream.platform,
        },
      ]);
    }
  }, [externalCommentTrigger, commentPool, stream.platform]);

  const spawnHeart = (countAsUserLike: boolean) => {
    const palette = isYouTube ? HEART_COLORS_YT : HEART_COLORS_TT;
    const id = Date.now() + Math.random();
    const tx = Math.round((Math.random() - 0.5) * 44);
    const tx2 = Math.round((Math.random() - 0.5) * 54);
    const color = palette[Math.floor(Math.random() * palette.length)];

    setHearts((prev) => [...prev.slice(-14), {id, tx, tx2, color}]);
    if (countAsUserLike) {
      setLikeCount((prev) => prev + 1);
    }

    window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => h.id !== id));
    }, 1650);
  };

  const handleSendComment = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = commentInput.trim();
    if (!trimmed) return;

    setComments((prev) => [
      ...prev.slice(-24),
      {
        id: `self-${Date.now()}`,
        user: '@akun_anda',
        text: trimmed,
        platform: stream.platform,
        isSelf: true,
      },
    ]);
    setCommentInput('');
  };

  const handleSendGiftOrSuperChat = () => {
    if (isYouTube) {
      setComments((prev) => [
        ...prev.slice(-24),
        {
          id: `sc-${Date.now()}`,
          user: '@akun_anda',
          text: `Super Chat Rp20.000 — GGWP main ${stream.gameTitle}-nya!`,
          platform: 'YouTube',
          isSuperChat: true,
        },
      ]);
      onShowToast('Super Chat terkirim ke YouTube Gaming!');
    } else {
      setComments((prev) => [
        ...prev.slice(-24),
        {
          id: `gift-${Date.now()}`,
          user: '@akun_anda',
          text: `Mengirim Mawar untuk gameplay ${stream.gameTitle}!`,
          platform: 'TikTok',
          isSuperChat: true,
        },
      ]);
      spawnHeart(true);
      onShowToast('Mawar terkirim ke TikTok Gaming!');
    }
  };

  const handleShare = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    onShowToast(`Tautan live ${stream.gameTitle} disalin!`);
  };

  const handleTouchStart = (e: TouchEvent) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
    const diff = touchStartYRef.current - endY;
    touchStartYRef.current = null;

    if (Math.abs(diff) > 55) {
      onSwitchStream(diff > 0 ? 1 : -1);
    }
  };

  const isWireframe = themeMode === 'wireframe';

  return (
    <div
      className={`flex-1 min-h-0 flex relative bg-slate-950 text-white overflow-hidden ${
        isAdaptive ? 'flex-col md:flex-row' : 'flex-col'
      }`}>
      <div
        className="flex-1 min-w-0 min-h-0 flex flex-col relative overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}>
        <div className="absolute inset-0">
          <LiveSceneCanvas
            sceneType={stream.sceneType}
            themeMode={themeMode}
            accentColor={stream.accentColor}
            secondaryColor={stream.secondaryColor}
            gameTitle={stream.gameTitle}
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/85 pointer-events-none" />

        {/* Header Transparan Viewer */}
        <div className="relative z-20 px-3.5 md:px-5 pt-2.5 flex items-center justify-between gap-2">
          <div
            className={`flex items-center gap-2 p-1 pr-2 rounded-full border min-w-0 ${
              isWireframe
                ? 'bg-slate-900/80 border-dashed border-slate-400'
                : 'bg-black/45 backdrop-blur-md border-white/15'
            }`}>
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-[11px] font-bold border border-white/20 shrink-0">
              {stream.hostInitials}
            </div>
            <div className="leading-tight min-w-0">
              <div className="text-xs font-semibold text-white truncate max-w-[110px]">
                {stream.hostHandle}
              </div>
              <div className="flex items-center gap-1 text-[10px] text-slate-300 truncate">
                <PlatformIcon
                  platform={stream.platform}
                  className={`w-2.5 h-2.5 shrink-0 ${
                    isYouTube ? 'text-red-500' : 'text-cyan-300'
                  }`}
                />
                <span>{stream.platform} Gaming</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggleFollow(stream.id)}
              className={`ml-0.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition ${
                stream.isFollowing
                  ? 'bg-white/20 text-white hover:bg-white/30'
                  : isYouTube
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-rose-500 hover:bg-rose-600 text-white'
              }`}>
              {isYouTube
                ? stream.isFollowing
                  ? 'Subscribed'
                  : 'Subscribe'
                : stream.isFollowing
                  ? 'Mengikuti'
                  : 'Ikuti'}
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1.5 bg-black/45 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/15 text-[11px] font-semibold font-mono tabular-nums">
              <span
                className={`w-2 h-2 rounded-full live-dot ${
                  isYouTube ? 'bg-red-500' : 'bg-rose-500'
                }`}
              />
              <span>
                {formatCompactCount(Math.max(12, stream.viewers + viewerDelta))}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup siaran"
              className="w-9 h-9 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center text-white hover:bg-black/70 transition">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Judul Game & Kontrol Ganti Siaran */}
        <div className="relative z-20 px-3.5 md:px-5 mt-2.5 flex items-start justify-between gap-2">
          <div className="bg-black/45 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/10 max-w-[76%]">
            <p className="text-[11px] font-bold text-amber-300 truncate">
              {stream.gameTitle}
            </p>
            <p className="text-xs font-medium text-slate-100 line-clamp-2 mt-0.5">
              {stream.title}
            </p>
            <p className="text-[10px] text-slate-300 mt-0.5 font-mono tabular-nums">
              {formatCompactCount(likeCount)} suka
            </p>
          </div>

          <div className="flex flex-col gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onSwitchStream(-1)}
              aria-label="Siaran sebelumnya"
              title="Siaran sebelumnya (Panah Atas)"
              className="w-9 h-9 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center hover:bg-white/20 active:scale-90 transition">
              <ChevronUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSwitchStream(1)}
              aria-label="Siaran berikutnya"
              title="Siaran berikutnya (Panah Bawah)"
              className="w-9 h-9 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center hover:bg-white/20 active:scale-90 transition">
              <ChevronDown className="w-4 h-4" />
            </button>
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
              <Heart className="w-6 h-6 fill-current drop-shadow" />
            </div>
          ))}
        </div>

        <div
          className={`relative z-20 px-3.5 pb-4 pt-2 flex flex-col gap-2.5 ${
            isAdaptive ? 'md:hidden' : ''
          }`}>
          <div
            ref={mobileChatRef}
            className="h-44 overflow-y-auto no-scrollbar flex flex-col gap-1.5 pr-10">
            <div className="mt-auto space-y-1.5">
              {comments.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl px-2.5 py-1.5 text-xs leading-snug w-fit max-w-full border ${
                    msg.isSuperChat
                      ? isYouTube
                        ? 'bg-amber-500/30 border-amber-400/50 text-amber-50'
                        : 'bg-rose-500/30 border-rose-400/50 text-rose-50'
                      : 'bg-black/40 backdrop-blur-[2px] border-white/5'
                  }`}>
                  <span
                    className={`font-semibold mr-1.5 ${
                      msg.isHost
                        ? 'text-amber-300'
                        : msg.isSelf
                          ? 'text-emerald-300'
                          : 'text-slate-300'
                    }`}>
                    {msg.user}
                    {msg.isHost ? ' (Host)' : ''}
                  </span>
                  <span className="text-white/95 break-words">{msg.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <form
              onSubmit={handleSendComment}
              className="flex-1 flex items-center bg-black/50 backdrop-blur-md border border-white/15 rounded-full px-3.5 py-1.5 min-h-[42px] min-w-0">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder={`Chat mabar di ${stream.platform}...`}
                className="w-full bg-transparent text-xs text-white placeholder-slate-300 focus:outline-none min-w-0"
              />
              <button
                type="submit"
                className={`ml-2 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  isYouTube
                    ? 'text-red-400 hover:text-red-300'
                    : 'text-cyan-300 hover:text-cyan-200'
                }`}>
                Kirim
              </button>
            </form>

            <button
              type="button"
              onClick={handleSendGiftOrSuperChat}
              aria-label={isYouTube ? 'Kirim Super Chat' : 'Kirim Hadiah'}
              className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/15 flex items-center justify-center hover:bg-white/15 active:scale-90 transition shrink-0 text-amber-300">
              <Gift className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Bagikan siaran"
              className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/15 flex items-center justify-center hover:bg-white/15 active:scale-90 transition shrink-0">
              <Share2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => spawnHeart(true)}
              aria-label="Kirim suka"
              className={`w-10 h-10 rounded-full active:scale-90 flex items-center justify-center shadow-lg transition shrink-0 ${
                isYouTube
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-rose-500 hover:bg-rose-600'
              }`}>
              <Heart className="w-4 h-4 text-white fill-current" />
            </button>
          </div>
        </div>
      </div>

      {/* Panel Live Chat Samping Khusus Samsung DeX / Mode Desktop */}
      {isAdaptive && (
        <aside className="hidden md:flex md:w-[340px] lg:w-[380px] shrink-0 min-h-0 flex-col bg-slate-900 border-l border-slate-800">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <PlatformIcon
                platform={stream.platform}
                className={`w-4 h-4 shrink-0 ${
                  isYouTube ? 'text-red-500' : 'text-cyan-300'
                }`}
              />
              <span className="text-xs font-bold text-white truncate">
                Chat {stream.gameTitle}
              </span>
            </div>
            <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
              {formatCompactCount(likeCount)} suka
            </span>
          </div>

          <div
            ref={desktopChatRef}
            className="flex-1 min-h-0 overflow-y-auto dex-scrollbar p-4 space-y-2.5">
            {comments.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl px-3 py-2 text-xs leading-relaxed border ${
                  msg.isSuperChat
                    ? isYouTube
                      ? 'bg-amber-500/20 border-amber-400/40 text-amber-50'
                      : 'bg-rose-500/20 border-rose-400/40 text-rose-50'
                    : 'bg-slate-800/70 border-slate-700/60'
                }`}>
                <span
                  className={`font-semibold mr-1.5 ${
                    msg.isHost
                      ? 'text-amber-300'
                      : msg.isSelf
                        ? 'text-emerald-300'
                        : 'text-slate-300'
                  }`}>
                  {msg.user}
                  {msg.isHost ? ' (Host)' : ''}
                </span>
                <span className="text-slate-100 break-words">{msg.text}</span>
              </div>
            ))}
          </div>

          <div className="p-3.5 border-t border-slate-800 space-y-2.5 shrink-0 bg-slate-900">
            <form
              onSubmit={handleSendComment}
              className="flex items-center bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 min-h-[42px]">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder={`Chat mabar ke ${stream.platform}...`}
                className="w-full bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className={`ml-2 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  isYouTube
                    ? 'text-red-400 hover:text-red-300'
                    : 'text-cyan-300 hover:text-cyan-200'
                }`}>
                Kirim
              </button>
            </form>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleSendGiftOrSuperChat}
                className="min-h-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition">
                <Gift className="w-3.5 h-3.5" />
                <span>{isYouTube ? 'Super Chat' : 'Mawar'}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="min-h-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition">
                <Share2 className="w-3.5 h-3.5" />
                <span>Bagikan</span>
              </button>
              <button
                type="button"
                onClick={() => spawnHeart(true)}
                className={`min-h-[40px] rounded-xl text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                  isYouTube
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-rose-500 hover:bg-rose-600'
                }`}>
                <Heart className="w-3.5 h-3.5 fill-current" />
                <span>Suka</span>
              </button>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
