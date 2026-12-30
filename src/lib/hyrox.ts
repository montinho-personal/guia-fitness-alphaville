// Calculadora do Hyrox: cargas por divisão (dados em src/data/hyrox.json, do site oficial)
// e plano de prova (aritmética pura: 8 corridas de 1 km + 8 estações + transições).
// O plano é conta, não previsão: não estima o tempo de ninguém. Doc: docs/calculadora-hyrox.md.

export interface Estacao { id: string; nome: string; medida: string }
export interface Divisao { id: string; formato: 'individual' | 'dupla' | 'revezamento'; nome: string; push: string; pull: string; farmers: string; lunges: string; wall: string }
export interface DadosHyrox { fonte: string; url: string; conferido_em: string; estacoes: Estacao[]; divisoes: Divisao[] }

export const FORMATOS: Record<Divisao['formato'], string> = { individual: 'Individual', dupla: 'Dupla', revezamento: 'Revezamento (4 pessoas)' };
export const N = 8;

/** Carga de uma estação numa divisão; null quando a estação não tem carga (SkiErg, burpee, remo). */
export const carga = (d: Divisao, estacaoId: string): string | null => (d as unknown as Record<string, string>)[estacaoId] ?? null;

/** "1:30:00", "1h30", "90" (minutos) ou "6:15" → segundos. `padrao` diz como ler um número solto ou "a:b". */
export function paraSegundos(txt: string, padrao: 'prova' | 'ritmo'): number | null {
  // Espaço entre números separa as partes ("1 30" = 1:30), em vez de juntar em "130".
  // Aspas curvas (’ ” ′ ″) são as do teclado do celular: valem como as retas.
  const t = txt.trim().toLowerCase().replace(/[’‘′]/g, "'").replace(/[”“″]/g, '"').replace(/(\d)\s+(?=\d)/g, '$1:').replace(/\s+/g, '').replace(',', '.');
  if (!t) return null;
  // No teclado numérico do celular não há ":"; "6.30" ou "6,30" (dois dígitos depois do separador) vale como 6:30.
  const dec = t.match(/^(\d{1,2})\.(\d{2})$/);
  if (dec && Number(dec[2]) < 60) return paraSegundos(`${dec[1]}:${dec[2]}`, padrao);
  // "1h30", "1h30min05s" (o formato que a própria página mostra) e "6min30s"; minutos e segundos vão até 59.
  const h = t.match(/^(\d{1,2})h(?:(\d{1,2})(?:m(?:in)?(?:(\d{1,2})s?)?)?)?$/);
  if (h) return Number(h[2] ?? 0) < 60 && Number(h[3] ?? 0) < 60 ? Number(h[1]) * 3600 + Number(h[2] ?? 0) * 60 + Number(h[3] ?? 0) : null;
  const ms = t.match(/^(\d{1,3})m(?:in)?(\d{1,2})s?$/);
  if (ms) return Number(ms[2]) < 60 ? Number(ms[1]) * 60 + Number(ms[2]) : null;
  // 6'15" (minutos e segundos com aspas): a aspa final não vira uma parte vazia.
  const p = t.replace(/["']+$/, '').replace(/["']/g, ':').replace(/min$|m$/, '').split(':');
  if (p.some((x) => x === '' || !/^\d+(\.\d+)?$/.test(x))) return null;
  const n = p.map(Number);
  let s: number;
  if (n.length === 3) s = n[0] * 3600 + n[1] * 60 + n[2];
  else if (n.length === 2) s = padrao === 'prova' ? n[0] * 3600 + n[1] * 60 : n[0] * 60 + n[1];
  else if (n.length === 1) s = n[0] * 60;
  else return null;
  if (n.length > 1 && n.slice(1).some((x) => x >= 60)) return null;
  return Math.round(s);
}

/** Segundos → "1h30min05s" (prova) ou "6:15" (curto). */
export function relogio(seg: number): string {
  const s = Math.max(0, Math.round(seg)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
}
export function porExtenso(seg: number): string {
  const s = Math.max(0, Math.round(seg)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return [h ? `${h}h` : '', m || h ? `${h ? String(m).padStart(2, '0') : m}min` : '', r ? `${String(r).padStart(2, '0')}s` : ''].join('') || '0s';
}

/** Ritmo (segundos por km) → velocidade em km/h com 1 casa, para ajustar a esteira. Conta pura: 3600 ÷ ritmo. */
export function kmh(ritmoSeg: number): string {
  if (!Number.isFinite(ritmoSeg) || ritmoSeg <= 0) return '';
  return (Math.round(36000 / ritmoSeg) / 10).toFixed(1).replace('.', ',');
}

export interface Entrada { metaSeg: number; ritmoSeg: number; transSeg?: number; estacoesSeg?: (number | null)[] }
export interface Segmento { tipo: 'corrida' | 'estacao'; n: number; nome: string; dur: number; acum: number; /** estação com tempo informado pela pessoa (as outras vêm da divisão igual) */ proprio?: boolean }
export interface Plano {
  ok: boolean; erro?: string;
  corridaTotal: number; transTotal: number; estacoesTotal: number; mediaEstacao: number;
  /** Média só das estações deixadas em branco (as que a calculadora preenche). */
  mediaLivres: number;
  /** estações deixadas em branco (recebem a média do que sobra) */
  livres: number;
  total: number; diferenca: number; /** total − meta; negativo = sobra */
  ritmoMaximo: number; /** ritmo que, sozinho, já consumiria a meta inteira */
  personalizado: boolean; segmentos: Segmento[];
}

export const LIMITES = { metaMin: 40 * 60, metaMax: 4 * 3600, ritmoMin: 150, ritmoMax: 15 * 60, estacaoMin: 60, estacaoMax: 30 * 60, transMax: 30 * 60 };

/**
 * Monta o plano. Sem `estacoesSeg`, o que sobra da meta depois da corrida e das transições é
 * dividido por igual entre as 8 estações. Com tempos próprios (os nulos recebem a média do que resta),
 * o total é recalculado e comparado com a meta.
 */
export function plano(e: Entrada, estacoes: Estacao[]): Plano {
  const trans = Math.max(0, e.transSeg ?? 0);
  const vazio: Plano = { ok: false, corridaTotal: 0, transTotal: trans, estacoesTotal: 0, mediaEstacao: 0, mediaLivres: 0, livres: 0, total: 0, diferenca: 0, ritmoMaximo: 0, personalizado: false, segmentos: [] };
  if (!Number.isFinite(e.metaSeg) || e.metaSeg < LIMITES.metaMin || e.metaSeg > LIMITES.metaMax) return { ...vazio, erro: 'Informe uma meta entre 40 minutos e 4 horas.' };
  if (!Number.isFinite(e.ritmoSeg) || e.ritmoSeg < LIMITES.ritmoMin || e.ritmoSeg > LIMITES.ritmoMax) return { ...vazio, erro: 'Informe um ritmo de corrida entre 2:30 e 15:00 por km.' };
  if (!Number.isFinite(trans) || trans > LIMITES.transMax) return { ...vazio, transTotal: 0, erro: 'As transições, somadas, podem ter no máximo 30 minutos. Diminua as transições.' };
  if ((e.estacoesSeg ?? []).some((x) => typeof x === 'number' && (!Number.isFinite(x) || x > LIMITES.estacaoMax))) return { ...vazio, erro: 'Cada estação pode ter no máximo 30 minutos. Confira os tempos das estações.' };
  if ((e.estacoesSeg ?? []).some((x) => typeof x === 'number' && x > 0 && x < LIMITES.estacaoMin)) return { ...vazio, erro: 'Cada estação precisa de pelo menos 1 minuto. Confira os tempos das estações.' };
  const corridaTotal = N * e.ritmoSeg;
  // Ritmo mais lento que ainda deixa 1 minuto para cada estação (piso decidido pelo Renato em 23/12/2026; era 30 s).
  const ritmoMaximo = Math.floor((e.metaSeg - trans - N * LIMITES.estacaoMin) / N);
  const proprios = (e.estacoesSeg ?? []).slice(0, N);
  const fixos = proprios.filter((x): x is number => typeof x === 'number' && x > 0);
  const personalizado = fixos.length > 0;
  const restante = e.metaSeg - corridaTotal - trans - fixos.reduce((a, b) => a + b, 0);
  const livres = N - fixos.length;
  if (livres > 0 && restante < livres * LIMITES.estacaoMin) {
    // Tempos próprios que não cabem: diz a soma, o que sobra (ou quanto passa) e quanto falta, sem gerar tempo negativo.
    const somaFixos = fixos.reduce((a, b) => a + b, 0), ocupado = corridaTotal + trans + somaFixos, falta = livres * LIMITES.estacaoMin - restante;
    const brancas = livres === 1 ? 'a estação em branco, que precisa' : `as ${livres} estações em branco, e cada uma precisa`;
    return { ...vazio, corridaTotal, ritmoMaximo, personalizado, erro: personalizado
      ? `Não cabe na meta de ${porExtenso(e.metaSeg)}: a corrida (${porExtenso(corridaTotal)})${trans > 0 ? `, as transições (${porExtenso(trans)})` : ''} e os tempos que você informou (${porExtenso(somaFixos)}) somam ${porExtenso(ocupado)}. ${restante > 0 ? `Sobram ${porExtenso(restante)}` : restante === 0 ? 'Não sobra nada' : `Isso já passa ${porExtenso(-restante)} da meta, e não sobra nada`} para ${brancas} de pelo menos 1 minuto. Aumente a meta em pelo menos ${porExtenso(falta)} ou diminua algum tempo.`
      : trans > 0 && (e.metaSeg - corridaTotal >= livres * LIMITES.estacaoMin || ritmoMaximo < LIMITES.ritmoMin)
        ? `As transições que você reservou (${porExtenso(trans)}) não deixam tempo para as estações. Diminua as transições ou aumente a meta.`
      : `Com esse ritmo, a corrida sozinha leva ${porExtenso(corridaTotal)} e não sobra pelo menos 1 minuto para cada uma das 8 estações. Para essa meta, o ritmo teria de ficar em até ${relogio(ritmoMaximo)} por km.` };
  }
  const media = livres > 0 ? restante / livres : 0;
  // Durações inteiras que fecham com o total: o resto do arredondamento vai, segundo a segundo, para as primeiras estações livres.
  const base = Math.floor(media); let sobra = Math.round(restante - base * livres);
  const durs = estacoes.slice(0, N).map((_, i) => { const p = proprios[i]; if (typeof p === 'number' && p > 0) return p; const d = base + (sobra > 0 ? 1 : 0); if (sobra > 0) sobra--; return d; });
  const tBase = Math.floor(trans / N); let tSobra = Math.round(trans - tBase * N);
  const transI = estacoes.slice(0, N).map(() => { const d = tBase + (tSobra > 0 ? 1 : 0); if (tSobra > 0) tSobra--; return d; });
  const estacoesTotal = durs.reduce((a, b) => a + b, 0);
  const segmentos: Segmento[] = [];
  let acum = 0;
  estacoes.slice(0, N).forEach((est, i) => {
    acum += e.ritmoSeg; segmentos.push({ tipo: 'corrida', n: i + 1, nome: `Corrida ${i + 1} (1 km)`, dur: e.ritmoSeg, acum: Math.round(acum) });
    acum += transI[i] + durs[i]; segmentos.push({ tipo: 'estacao', n: i + 1, nome: est.nome, dur: Math.round(durs[i]), acum: Math.round(acum), proprio: typeof proprios[i] === 'number' && proprios[i]! > 0 });
  });
  const total = Math.round(acum);
  return { ok: true, corridaTotal, transTotal: trans, estacoesTotal: Math.round(estacoesTotal), mediaEstacao: Math.round(estacoesTotal / N), mediaLivres: Math.round(media), livres, total, diferenca: total - e.metaSeg, ritmoMaximo, personalizado, segmentos };
}

/** "Individual, Open masculino"; dupla e revezamento já trazem o formato no nome. */
export const rotuloDivisao = (d: Divisao) => (d.formato === 'individual' ? `Individual, ${d.nome}` : d.nome);

/** Texto do plano para copiar ou mandar a alguém. */
/** Frase que liga o plano à meta, logo abaixo dos números. */
export function fechamento(p: Plano, metaSeg: number): string {
  if (p.personalizado && p.diferenca > 0) return `Com os tempos que você informou, o total passa ${porExtenso(p.diferenca)} da meta de ${porExtenso(metaSeg)}.`;
  if (p.personalizado && p.diferenca < 0) return `Com os tempos que você informou, sobram ${porExtenso(-p.diferenca)} em relação à meta de ${porExtenso(metaSeg)}.`;
  if (p.personalizado && p.livres === 0) return `Com os tempos que você informou, o total fecha exatamente na meta de ${porExtenso(metaSeg)}.`;
  if (p.personalizado) return `Para fechar em ${porExtenso(metaSeg)}, as estações que você deixou em branco precisam sair em ${relogio(p.mediaLivres)}, em média.`;
  return `Para fechar em ${porExtenso(metaSeg)}, cada estação precisa sair em ${relogio(p.mediaEstacao)}, em média.`;
}

export function textoPlano(p: Plano, d: Divisao, ritmoSeg: number): string {
  return [`Plano de prova Hyrox · ${rotuloDivisao(d)}`, `Tempo final: ${porExtenso(p.total)} · corrida a ${relogio(ritmoSeg)}/km, ${kmh(ritmoSeg)} km/h${p.transTotal ? ` · transições: ${porExtenso(p.transTotal)}` : ''}`,
    ...p.segmentos.map((s) => `${relogio(s.acum).padStart(7, ' ')}  ${s.tipo === 'estacao' ? s.nome.replace(/ \(.*\)/, '') : s.nome}${s.tipo === 'estacao' ? ` (${relogio(s.dur)})` : ''}`)].join('\n');
}

/** Mensagem do WhatsApp para o Montinho: só o que a pessoa escolheu, sem dado de saúde. */
export function mensagemHyrox(d: Divisao | null, metaSeg?: number, ritmoSeg?: number, extra?: { transSeg?: number; estacoesInformadas?: number }): string {
  const partes = ['Olá, Montinho! Usei a calculadora do Hyrox no Guia Fitness Alphaville.'];
  if (d) partes.push(`Categoria: ${rotuloDivisao(d)}.`);
  if (metaSeg) partes.push(`Minha meta é terminar em ${porExtenso(metaSeg)}${ritmoSeg ? `, correndo a ${relogio(ritmoSeg)} por km` : ''}.`);
  if (metaSeg && extra?.transSeg) partes.push(`Reservei ${porExtenso(extra.transSeg)} para as transições.`);
  if (metaSeg && extra?.estacoesInformadas) partes.push(`Informei o meu tempo em ${extra.estacoesInformadas} ${extra.estacoesInformadas === 1 ? 'estação' : 'estações'}.`);
  partes.push('Quero ajuda para me preparar para a prova.');
  return partes.join(' ');
}
