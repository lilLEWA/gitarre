import { LayoutMode, PlayerMode, StaveProfile, TabRhythmMode, type json } from '@coderline/alphatab'

const base = import.meta.env.BASE_URL

/** Farben im Stil der App: dunkler Hintergrund, cremefarbene Ziffern. */
export const TAB_COLORS = {
  staffLineColor: '#5e5040',
  barSeparatorColor: '#7a6852',
  barNumberColor: '#9c8a70',
  mainGlyphColor: '#f2e6cf',
  secondaryGlyphColor: '#b8a688',
  scoreInfoColor: '#f2e6cf',
}

export function barsPerRowFor(width: number): number {
  if (width < 520) return 1
  if (width < 1000) return 2
  if (width < 1400) return 3
  return 4
}

export function tabSettings(opts: {
  player: boolean
  scale: number
  barsPerRow: number
  scrollElement?: HTMLElement
}): json.SettingsJson {
  return {
    core: {
      fontDirectory: `${base}font/`,
      engine: 'svg',
      logLevel: 'warning',
    },
    display: {
      // Nur Tab (keine Notenschrift), mit Rhythmus-Hälsen darunter
      staveProfile: StaveProfile.Tab,
      layoutMode: LayoutMode.Page,
      barsPerRow: opts.barsPerRow,
      scale: opts.scale,
      resources: TAB_COLORS,
    },
    notation: {
      rhythmMode: TabRhythmMode.ShowWithBars,
      elements: new Map([
        ['scoretitle', false],
        ['scoresubtitle', false],
        ['scoreartist', false],
        ['scorealbum', false],
        ['scorewords', false],
        ['scoremusic', false],
        ['scorewordsandmusic', false],
        ['scorecopyright', false],
        ['guitartuning', false],
        ['tracknames', false],
        ['effecttempo', false],
        ['effectdynamics', false],
      ]),
    },
    player: opts.player
      ? {
          playerMode: PlayerMode.EnabledSynthesizer,
          soundFont: `${base}soundfont/sonivox.sf2`,
          enableCursor: true,
          enableAnimatedBeatCursor: true,
          enableUserInteraction: true,
          scrollElement: opts.scrollElement,
          scrollOffsetY: -40,
        }
      : { playerMode: PlayerMode.Disabled },
  }
}
