declare module '@/scene/main' { export function mount(root: HTMLElement, slides: object[], recipes: object[], onSlide: (i: number) => void): { go(i: number, d?: number): void; end(): void } }
declare module '@/scene/small' { export function mountCake(el: HTMLElement, state: object): () => void; export function mountCounter(el: HTMLElement, state: object): () => void }
declare module '@/scene/box' { export function mountBox(el: HTMLElement, state: object): () => void }
declare module '@/scene/party' { export function mountParty(el: HTMLElement, state: object): () => void }
declare module '@/scene/thumb' { export function thumb(id: string): string }
