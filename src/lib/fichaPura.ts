// Funções puras sobre os dados da ficha, sem depender do Astro, para rodar nos testes (QA 04/12/2026).
export type HorarioSemana = Partial<Record<'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab' | 'dom', string[]>>;
const dia = (h: HorarioSemana, d: keyof HorarioSemana) => h[d] ?? [];
export type StatusH = Partial<Record<string, 'fechado' | 'a-confirmar'>> | undefined;
const DIAS7 = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'] as const;
const UTEIS = ['seg', 'ter', 'qua', 'qui', 'sex'] as const;
const min = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
export const confirmado = (st: StatusH, d: string) => !st || !st[d];

// Dias úteis com horário confirmado; "antes das 6h" e "depois das 22h" valem só se valerem em todos eles.
const uteisConfirmados = (h: HorarioSemana, st?: StatusH) => UTEIS.filter((d) => confirmado(st, d) && dia(h, d).length > 0);
export const abreAntesDas6 = (h: HorarioSemana, st?: StatusH) => { const ds = uteisConfirmados(h, st); return ds.length > 0 && ds.every((d) => min(dia(h, d)[0].split('-')[0]) < 360); };
export const fechaApos22 = (h: HorarioSemana, st?: StatusH) => { const ds = uteisConfirmados(h, st); return ds.length > 0 && ds.every((d) => { const fs = dia(h, d); return min(fs[fs.length - 1].split('-')[1]) > 22 * 60; }); };
/** Horas abertas por semana, somando todas as faixas; dia "a confirmar" ou fechado não entra. */
export const horasSemana = (h: HorarioSemana, st?: StatusH) => Math.round(DIAS7.filter((d) => confirmado(st, d)).reduce((t, d) => t + dia(h, d).reduce((s, f) => { const [a, b] = f.split('-'); return s + (min(b) + (b === '23:59' ? 1 : 0) - min(a)); }, 0), 0) / 60);

/** Acessibilidade sem pegar "acessórios". */
export const eAcessivel = (comodidades: string[]) => comodidades.some((c) => /acess[ií]ve|acessibilidade|cadeira de rodas/i.test(c));
/** Estacionamento inclui valet. */
export const temEstacionamentoLista = (comodidades: string[]) => comodidades.some((c) => /estacionamento|valet/i.test(c));

/** Ordem dos planos, do mais barato ao mais caro, para comparar exigências. */
export const ORDEM_WELLHUB = ['Starter', 'Basic', 'Basic+', 'Silver', 'Silver+', 'Gold', 'Gold+', 'Platinum', 'Diamond', 'Diamond+'];
/** Posição do plano na ordem; plano fora da lista quebra o build, para não virar -1 ("coberto até pelo Starter"). */
export const nivelWellhub = (plano: string) => { const i = ORDEM_WELLHUB.indexOf(plano); if (i < 0) throw new Error(`Plano do Wellhub fora de ORDEM_WELLHUB: ${plano}`); return i; };
/** Planos que o teste oferece: todos até o mais alto exigido por alguma academia. */
export const planosOferecidos = (niveis: (number | null)[]) => ORDEM_WELLHUB.slice(0, Math.max(-1, ...niveis.map((n) => n ?? -1)) + 1);
