export type SoundPrefs = { isOn: boolean; volume: number; isBandHidden: boolean }

declare module 'claude-code' {
  interface PluginState {
    'whale-shark-sea': { prefs: SoundPrefs }
  }
}
