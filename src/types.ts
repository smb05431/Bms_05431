export type ThemeMode = 'clean' | 'wireframe';

export type LayoutMode = 'adaptive' | 'phone';

export type MainTab = 'home' | 'profile';

export type ActiveScreen = 'home' | 'viewer' | 'host';

export type HostPhase = 'setup' | 'live' | 'summary';

export type LivePlatform = 'YouTube' | 'TikTok';

export type BroadcastTarget = 'YouTube' | 'TikTok' | 'Both';

export type CaptureSourceMode = 'game_pip' | 'game_only' | 'camera';

export type SceneType =
  | 'moba'
  | 'fps'
  | 'battleroyale'
  | 'rpg'
  | 'racing'
  | 'sandbox';

export interface ChatMessage {
  id: string;
  user: string;
  text: string;
  platform?: LivePlatform;
  isHost?: boolean;
  isSystem?: boolean;
  isSelf?: boolean;
  isSuperChat?: boolean;
}

export interface LiveStream {
  id: string;
  platform: LivePlatform;
  hostHandle: string;
  hostName: string;
  hostInitials: string;
  title: string;
  gameTitle: string;
  viewers: number;
  likes: number;
  isFollowing: boolean;
  accentColor: string;
  secondaryColor: string;
  sceneType: SceneType;
  initialComments: Omit<ChatMessage, 'id'>[];
}

export interface BroadcastSummary {
  id: string;
  title: string;
  gameTitle: string;
  target: BroadcastTarget;
  durationSeconds: number;
  peakViewers: number;
  totalLikes: number;
  newFollowers: number;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  platform?: LivePlatform;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
  streamId?: string;
}

export interface FloatingHeart {
  id: number;
  tx: number;
  tx2: number;
  color: string;
}
