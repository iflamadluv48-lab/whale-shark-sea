import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs, ThemeSound } from 'claude-code'

import type { SoundPrefs } from '../types'
import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

const STORE_KEY = 'prefs'
const DEFAULT_PREFS: SoundPrefs = { isOn: true, volume: 60, isBandHidden: false, scheme: 'dark' }
const prefsAtom = atom({ plugin: 'whale-shark-sea', key: 'prefs' } as const, DEFAULT_PREFS)

// 낮에는 햇빛 드는 청록 바다, 밤에는 깊은 남색 바다.
const { theme, problems } = makeColors({
  label: 'Whale shark sea',
  roles: { accent: '#1f8fb3', danger: '#c8463c', success: '#2f9a6a', warning: '#c98a1c', pro: '#5b6fd6' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#d6edf2',
        'surface-1': '#e3f3f7',
        'surface-2': '#eef9fb',
        'text-primary': '#0c2734',
        'text-secondary': '#2a4a5a',
        'text-muted': '#456676',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#06131d',
        'surface-1': '#0a1c29',
        'surface-2': '#0f2433',
        'surface-3': '#13293a',
        'text-primary': '#e4f3f8',
        'text-secondary': '#b4d0dc',
        'text-muted': '#8fb0c0',
      },
    },
  },
})

// 말풍선 색 (모드별)
theme.inputs.light = {
  ...theme.inputs.light,
  'bg-user-message': '#cbeaf3',
  'text-user-message': '#0c2734',
  'bg-assistant-message': '#f3fbfd',
  'text-assistant-message': '#0c2734',
}
theme.inputs.dark = {
  ...theme.inputs.dark,
  'bg-user-message': '#123a52',
  'text-user-message': '#e8f6fb',
  'bg-assistant-message': '#0b2030',
  'text-assistant-message': '#e4f3f8',
}

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'whale-shark-sea', glass: { blur: 3, opacity: 0.2 } },
}

// 반투명 유리 말풍선: 둥근 모서리, 옅은 테두리, 물속 그림자
const STYLE: ThemeSetArgs['style'] = {
  Text: { fontSize: 15, lineHeight: 24 },
  UserMessage: {
    backgroundColor: 'bg-user-message',
    color: 'text-user-message',
    radius: [22, 22, 6, 22],
    paddingX: 16,
    paddingY: 12,
    borderColor: 'border',
    borderWidth: 1,
    shadow: { y: 4, blur: 18, color: '#0a3a5240' },
  },
  AssistantMessage: {
    backgroundColor: 'bg-assistant-message',
    color: 'text-assistant-message',
    radius: [22, 22, 22, 6],
    paddingX: 18,
    paddingY: 14,
    borderColor: 'border',
    borderWidth: 1,
    shadow: { y: 4, blur: 18, color: '#0a3a5230' },
  },
  ToolUse: { backgroundColor: 'surface-1', color: 'text-secondary', radius: 12, paddingX: 10, paddingY: 4 },
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n))
}

// 음량(0~100)에 맞춰 모든 소리 크기를 줄인다.
function makeSound(volume: number): ThemeSound {
  const v = clamp(volume, 0, 100) / 100
  const g = (n: number) => Math.round(n * v * 1000) / 1000

  return {
    ambience: {
      reverb: 0.45,
      layers: [
        // 깊은 물속 웅웅거림
        { wave: 'brown', drone: true, gain: g(0.4), filter: { type: 'lowpass', hz: 380, to: 240 } },
        // 천천히 밀려왔다 빠지는 물결
        { wave: 'pink', drone: true, gain: g(0.16), filter: { type: 'lowpass', hz: 900, to: 520 }, tremolo: { hz: 0.08, depth: 0.6 } },
        // 가끔 올라가는 물방울
        { wave: 'sine', notes: ['C6', 'E6', 'G6', 'A6'], glide: 7, attack: 0.005, release: 0.12, scatter: 0.35, gain: g(0.1) },
        // 아주 가끔 멀리서 들리는 고래 노래
        { wave: 'sine', notes: [190, 230, 160], glide: -4, attack: 1, release: 2.5, scatter: 0.03, gain: g(0.08), filter: { type: 'lowpass', hz: 700 } },
      ],
    },
    cues: {
      send: { layers: [{ wave: 'sine', notes: ['G5'], glide: 6, release: 0.15, gain: g(0.28) }] },
      tool: { layers: [{ wave: 'sine', notes: [1400], glide: 3, release: 0.05, gain: g(0.06) }] },
      done: { reverb: 0.4, layers: [{ wave: 'bell', notes: ['E5', 'B5'], step: 0.18, release: 1.2, gain: g(0.22) }] },
      ask: { layers: [{ wave: 'triangle', notes: ['A4', 'E5'], step: 0.15, release: 0.4, gain: g(0.22) }] },
      error: { layers: [{ wave: 'sine', notes: ['C4'], glide: -4, release: 0.6, gain: g(0.22) }] },
      compact: { layers: [{ wave: 'pink', release: 0.6, attack: 0.2, gain: g(0.15), filter: { type: 'lowpass', hz: 1200, to: 300 } }] },
    },
  }
}

async function loadPrefs(stored: unknown): Promise<SoundPrefs> {
  if (stored === null || typeof stored !== 'object') {
    return DEFAULT_PREFS
  }
  const p = stored as Partial<SoundPrefs>

  return {
    isOn: typeof p.isOn === 'boolean' ? p.isOn : DEFAULT_PREFS.isOn,
    volume: typeof p.volume === 'number' ? clamp(Math.round(p.volume), 0, 100) : DEFAULT_PREFS.volume,
    isBandHidden: typeof p.isBandHidden === 'boolean' ? p.isBandHidden : false,
    scheme: p.scheme === 'light' || p.scheme === 'dark' ? p.scheme : 'auto',
  }
}

async function applyTheme($: EngineInterface, prefs: SoundPrefs): Promise<void> {
  const hasSound = prefs.isOn && prefs.volume > 0
  const base: ThemeSetArgs = prefs.scheme === 'auto' ? BASE : { ...BASE, overrideColorScheme: prefs.scheme }
  const full: ThemeSetArgs = { ...base, style: STYLE, ...(hasSound ? { sound: makeSound(prefs.volume) } : {}) }

  try {
    const set = await $.theme.set(full)
    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }
  } catch (error) {
    $.ui.log(String(error))
    try {
      await $.theme.set({ ...base, style: STYLE })
    } catch (again) {
      $.ui.log(String(again))
      await $.theme.set(base)
    }
  }
}

async function change($: EngineInterface, fn: (p: SoundPrefs) => SoundPrefs): Promise<SoundPrefs> {
  const next = await update($, prefsAtom, fn)
  await $.store.set(STORE_KEY, next)
  await applyTheme($, next)

  return next
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    const prefs = await loadPrefs(await $.store.get(STORE_KEY))
    await update($, prefsAtom, () => prefs)
    await applyTheme($, prefs)

    await $.command.register({
      name: 'sea',
      description: '바다 소리 조절: /sea on | off | 0~100 | show | hide',
    })

    return next(e)
  })

  on('command.run', { command: 'sea' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    let prefs: SoundPrefs

    if (arg === 'on' || arg === '켜기') {
      prefs = await change($, p => ({ ...p, isOn: true }))
    } else if (arg === 'off' || arg === '끄기') {
      prefs = await change($, p => ({ ...p, isOn: false }))
    } else if (arg === 'show') {
      prefs = await change($, p => ({ ...p, isBandHidden: false }))
    } else if (arg === 'hide') {
      prefs = await change($, p => ({ ...p, isBandHidden: true }))
    } else if (/^\d{1,3}$/.test(arg)) {
      const volume = clamp(Number(arg), 0, 100)
      prefs = await change($, p => ({ ...p, volume, isOn: true }))
    } else {
      prefs = await read($, prefsAtom)

      return {
        text: `바다 소리: ${prefs.isOn ? '켜짐' : '꺼짐'}, 음량 ${prefs.volume}%\n사용법: /sea on, /sea off, /sea 40 (0~100), /sea show, /sea hide`,
      }
    }

    return { text: `바다 소리: ${prefs.isOn ? '켜짐' : '꺼짐'}, 음량 ${prefs.volume}%` }
  })

  // 입력창 위의 소리 조절 줄
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const prefs = await read($, prefsAtom)
    if (e.props.hasSurvey) {
      return next(e)
    }

    const { Box, Button, Text } = $.ui.resolve(e)

    // 숨긴 상태에서도 작은 🐋 버튼은 남겨서 언제든 다시 펼칠 수 있게
    if (prefs.isBandHidden) {
      return (
        <Box flexDirection="row">
          <Button key="show" label="🐋" plain dimColor onPress={() => change($, p => ({ ...p, isBandHidden: false }))} />
        </Box>
      )
    }

    return (
      <Box flexDirection="row" gap={1}>
        <Text dimColor>🐋 바다</Text>
        <Button key="light" label="☀️ 낮" variant={prefs.scheme === 'light' ? 'primary' : 'secondary'} onPress={() => change($, p => ({ ...p, scheme: 'light' }))} />
        <Button key="dark" label="🌙 밤" variant={prefs.scheme === 'dark' ? 'primary' : 'secondary'} onPress={() => change($, p => ({ ...p, scheme: 'dark' }))} />
        <Button key="auto" label="자동" variant={prefs.scheme === 'auto' ? 'primary' : 'secondary'} onPress={() => change($, p => ({ ...p, scheme: 'auto' }))} />
        <Text dimColor>· 소리</Text>
        <Button
          key="toggle"
          label={prefs.isOn ? '켜짐' : '꺼짐'}
          variant={prefs.isOn ? 'primary' : 'secondary'}
          onPress={() => change($, p => ({ ...p, isOn: !p.isOn }))}
        />
        <Button key="down" label="−" onPress={() => change($, p => ({ ...p, volume: clamp(p.volume - 10, 0, 100) }))} />
        <Text>{prefs.volume}%</Text>
        <Button key="up" label="+" onPress={() => change($, p => ({ ...p, volume: clamp(p.volume + 10, 0, 100) }))} />
        <Button key="hide" label="숨기기" dimColor onPress={() => change($, p => ({ ...p, isBandHidden: true }))} />
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="고래상어와 만타가오리, 멀리 혹등고래가 천천히 헤엄치는 바다" isInteractive />
  })
}
