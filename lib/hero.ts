/** The slides at the top of the home page. `near` are the ingredients that float around each cake. */
export type Slide = { id: string; words: [string, string]; line: string; light: string; deep: string; word: string; ink: string; near: string[] };
export const SLIDES: Slide[] = [
  { id: 'raspberry-cocoa', words: ['Layer by', 'layer'], line: 'Vanilla sponge, raspberry jam, whipped cream and dark chocolate, baked the morning you eat it.', light: '#FFF1E9', deep: '#F3C4BC', word: '#D94F6E', ink: '#3B0F1B', near: ['rasp', 'blue', 'mint'] },
  { id: 'sweetheart', words: ['Sweet', 'heart'], line: 'Piped edges, whole cherries and no shame at all.', light: '#E63A60', deep: '#AE0C36', word: '#FF7F9C', ink: '#FFF3EE', near: ['cherry', 'cherry', 'pearl'] },
  { id: 'lemon-meringue', words: ['Lemon', 'cloud'], line: 'Sharp curd under soft, hand toasted peaks.', light: '#DDF4F8', deep: '#8CCADC', word: '#FFFFFF', ink: '#0F3543', near: ['lemon', 'mint', 'lemon'] },
  { id: 'midnight', words: ['After', 'dark'], line: 'Dark chocolate four ways. Best with coffee, or at 2 am.', light: '#8A4321', deep: '#2A0E06', word: '#C06E38', ink: '#FCEBDC', near: ['shard', 'hazel', 'curl'] },
  { id: 'confetti', words: ['Happy', 'day'], line: 'Sprinkles inside, sprinkles outside, candles in the box.', light: '#FFE9A4', deep: '#FFBE35', word: '#FFFDF4', ink: '#4B1030', near: ['macaron', 'candle', 'macaron'] },
  { id: 'pistachio-cheesecake', words: ['Fig and', 'honey'], line: 'Whole roasted pistachio, ripe figs, a dark biscuit base.', light: '#EAF2C6', deep: '#A5C168', word: '#F8FBE4', ink: '#25330C', near: ['fig', 'mint', 'fig'] },
];
