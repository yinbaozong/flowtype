export type Provider = 'demo' | 'qwen' | 'volcano' | 'deepseek'
export type AppPage = 'overview' | 'history' | 'dictionary' | 'settings'

export interface AppSettings {
  warmMicrophone?: boolean
  recognitionMode?: 'realtime' | 'batch'
  livePreview?: boolean
  provider: Provider
  uiLanguage: 'zh' | 'en'
  language: 'auto' | 'zh' | 'en' | 'ja' | 'yue'
  shortcut: string
  undoShortcut: string
  overlayX: number | null
  overlayY: number | null
  overlayWidth: number
  overlayVisible: boolean
  launchAtStartup: boolean
  qwenApiKey: string
  volcanoApiKey: string
  volcanoAppId: string
  volcanoAccessKey: string
  volcanoResourceId?: string
  deepseekApiKey?: string
  dictionary: string[]
}

export interface PublicSettings extends AppSettings {
  qwenKeySuffix?: string
  volcanoKeySuffix?: string
  volcanoAccessKeySuffix?: string
  deepseekKeySuffix?: string
  hasQwenApiKey: boolean
  hasVolcanoApiKey: boolean
  hasDeepSeekApiKey?: boolean
  qwenApiKey: ''
  volcanoApiKey: ''
  volcanoAccessKey: ''
}

export interface HistoryItem {
  savedOnly?: boolean
  noSpeech?: boolean
  model?: string
  partial?: boolean
  draft?: string
  id: string
  text: string
  createdAt: string
  durationMs: number
  language: string
  provider: Provider
  targetApp: string
  status: 'success' | 'error'
  error?: string
}

export interface AppState {
  pendingRetryId?: string
  settings: PublicSettings
  history: HistoryItem[]
  recording: boolean
  shortcutReady: boolean
}

export interface TranscribeRequest {
  audio: Uint8Array
  durationMs: number
  mimeType: string
}

export interface OverlayState {
  mode: 'idle' | 'preparing' | 'recording' | 'processing' | 'success' | 'warning' | 'error'
  startedAt?: number
  message?: string
}

export interface FlowApi {
  reportCaptureStarted: (id: string) => void
  reportCaptureStatus: (ready: boolean) => void
  reportCaptureReady: () => void
  sendPcm: (id: string, pcm: Uint8Array) => void
  finishPcm: (id: string) => void
  retryLive: () => Promise<void>
  dismissLive: () => Promise<void>
  onLive: (callback: (state: { text: string; draft: string; phase: string; error?: string; canRetry: boolean }) => void) => () => void
  onCapture: (callback: (command: { type: 'prepare' | 'standby' | 'release' | 'start' | 'stop'; id: string }) => void) => () => void
  getState: () => Promise<AppState>
  saveSettings: (settings: AppSettings) => Promise<AppState>
  deleteHistory: (id: string) => Promise<AppState>
  clearHistory: () => Promise<AppState>
  exportHistory: () => Promise<{ canceled: boolean; path?: string; count: number }>
  copyText: (text: string) => Promise<void>
  pasteLast: () => Promise<void>
  transcribe: (request: TranscribeRequest) => Promise<{ text: string }>
  toggleRecording: () => Promise<void>
  cancelRecording: () => Promise<void>
  reportRecordingError: (message: string, sessionId?: string) => Promise<void>
  testProvider: () => Promise<{ ok: boolean; message: string }>
  captureShortcut: (purpose: 'recording' | 'undo') => Promise<{ shortcut: string }>
  openDashboard: () => Promise<void>
  resetOverlayPosition: () => Promise<void>
  onState: (callback: (state: AppState) => void) => () => void
  onRecordingCommand: (callback: (command: 'start' | 'stop' | 'cancel') => void) => () => void
  onOverlayState: (callback: (state: OverlayState) => void) => () => void
  sendAudioLevel: (level: number) => void
  reportOverlayHeartbeat: () => void
  onAudioLevel: (callback: (level: number) => void) => () => void
}
