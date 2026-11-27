export type SoundPrefs = { isOn: boolean; volume: number; isBandHidden: boolean; scheme: 'auto' | 'light' | 'dark' }

declare module 'claude-code' {
  interface PluginState {
    'whale-shark-sea': { prefs: SoundPrefs }
  }
}
