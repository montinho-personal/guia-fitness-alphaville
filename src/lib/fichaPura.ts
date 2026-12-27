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

/** Dias sem horário na ficha e sem status: não se sabe se abrem; a soma de horas avisa que ficaram de fora. */
export const diasNaoListados = (h: HorarioSemana, st?: StatusH) => DIAS7.filter((d) => !st?.[d] && dia(h, d).length === 0).length;

/** Acessibilidade sem pegar "acessórios". */
export const eAcessivel = (comodidades: string[]) => comodidades.some((c) => /acess[ií]ve|acessibilidade|cadeira de rodas/i.test(c));
/** Estacionamento inclui valet. */
export const temEstacionamentoLista = (comodidades: string[]) => comodidades.some((c) => /estacionamento|valet/i.test(c));

/** Ordem dos planos, do mais barato ao mais caro, para comparar exigências. */
export const ORDEM_WELLHUB = ['Starter', 'Basic', 'Basic+', 'Silver', 'Silver+', 'Gold', 'Gold+', 'Platinum', 'Diamond', 'Diamond+'];
/** Posição do plano na ordem; plano fora da lista quebra o build, para não virar -1 ("coberto até pelo Starter"). */
export const nivelWellhub = (plano: string) => { const i = ORDEM_WELLHUB.indexOf(plano); if (i < 0) throw new Error(`Plano do Wellhub fora de ORDEM_WELLHUB: ${plano}`); return i; };
/** Planos que o teste oferece: todos os da ordem, até o Diamond+ (QA 11/12/2026: quem tem plano acima do exigido também precisa achar o seu). Sem nenhuma academia no Wellhub, nenhum. */
export const planosOferecidos = (niveis: (number | null)[]) => (niveis.some((n) => n !== null) ? ORDEM_WELLHUB.slice() : []);

// ---- Academia perto de (QA 05/12/2026) ----
/** Distância em linha reta: "no mesmo endereço" abaixo de 30 m, múltiplos de 50 m abaixo de 1 km, depois km com uma casa. 975 m vira "1,0 km", não "1000 m". */
export const fmtDistancia = (n: number) => { if (n < 0.03) return 'no mesmo endereço'; const m = Math.round((n * 1000) / 50) * 50; return m < 1000 ? `${m} m` : `${(Math.max(n, 1)).toFixed(1).replace('.', ',')} km`; };
const hTxt = (hhmm: string) => (hhmm === '23:59' ? 'meia-noite' : (([h, m]) => (m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`))(hhmm.split(':').map(Number)));
const faixaTxt = (f: string) => { const [a, b] = f.split('-'); return a === '00:00' && b === '23:59' ? '24 horas' : `${hTxt(a)} ${b === '23:59' ? 'à' : 'às'} ${hTxt(b)}`; };
/** Dias úteis agrupados por horário igual: "seg a sex 6h às 23h", ou "seg e qua 7h às 20h30, ter e qui 6h30 às 19h30, sex fechado". Dia a confirmar aparece como tal. */
export const resumoUteis = (h: HorarioSemana, st?: StatusH) => {
  const txt = (d: (typeof UTEIS)[number]) => (st?.[d] === 'a-confirmar' ? 'a confirmar' : st?.[d] === 'fechado' || dia(h, d).length === 0 ? 'fechado' : dia(h, d).map(faixaTxt).join(' e '));
  const grupos: { dias: string[]; t: string }[] = [];
  for (const d of UTEIS) { const t = txt(d); const g = grupos.find((x) => x.t === t); if (g) g.dias.push(d); else grupos.push({ dias: [d], t }); }
  const seq = (ds: string[]) => ds.every((d, i) => i === 0 || UTEIS.indexOf(d as never) === UTEIS.indexOf(ds[i - 1] as never) + 1);
  const rot = (ds: string[]) => (ds.length === 1 ? ds[0] : ds.length > 2 && seq(ds) ? `${ds[0]} a ${ds[ds.length - 1]}` : `${ds.slice(0, -1).join(', ')} e ${ds[ds.length - 1]}`);
  return grupos.map((g) => `${rot(g.dias)} ${g.t}`).join(', ');
};
/** Domingo: aberto, a confirmar ou sem domingo (dia a confirmar não vira "sem domingo"). */
export const domingoTexto = (h: HorarioSemana, st?: StatusH) => (st?.dom === 'a-confirmar' ? 'domingo a confirmar' : confirmado(st, 'dom') && dia(h, 'dom').length > 0 ? 'abre no domingo' : 'sem domingo');
/** A ficha avisa na proveniência que a posição no mapa é aproximada. */
export const geoAproximado = (prov: { campos?: string[]; fonte?: string }[]) => prov.some((p) => !!p.campos?.includes('geo') && /aproximad/i.test(p.fonte ?? ''));

// ---- 24 horas em parte da semana (decisão do Renato, 06/12/2026) ----
const ABR: Record<string, string> = { seg: 'seg', ter: 'ter', qua: 'qua', qui: 'qui', sex: 'sex', sab: 'sáb', dom: 'dom' };
/** Dias com 24 horas confirmadas (faixa 00:00-23:59 e dia sem "a confirmar"). */
export const dias24h = (h: HorarioSemana, st?: StatusH) => DIAS7.filter((d) => confirmado(st, d) && dia(h, d).length === 1 && dia(h, d)[0] === '00:00-23:59');
/** "todos os dias", "seg a sáb", "seg, qua e sex"; acrescenta o dia a confirmar quando a fonte tem 24h nele. */
export const texto24h = (h: HorarioSemana, st?: StatusH) => {
  const ds = dias24h(h, st); if (!ds.length) return '';
  const idx = ds.map((d) => DIAS7.indexOf(d)); const seguido = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
  const base = ds.length === 7 ? 'todos os dias' : ds.length === 1 ? ABR[ds[0]] : seguido && ds.length > 2 ? `${ABR[ds[0]]} a ${ABR[ds[ds.length - 1]]}` : `${ds.slice(0, -1).map((d) => ABR[d]).join(', ')} e ${ABR[ds[ds.length - 1]]}`;
  const pend = DIAS7.filter((d) => st?.[d] === 'a-confirmar' && dia(h, d)[0] === '00:00-23:59');
  return pend.length ? `${base}; ${pend.map((d) => ABR[d]).join(', ')} a confirmar` : base;
};
