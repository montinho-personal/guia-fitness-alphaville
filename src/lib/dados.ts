import { getCollection, type CollectionEntry } from 'astro:content';
import { confirmado, domingoTexto, dias24h, texto24h, abreAntesDas6, fechaApos22, horasSemana, diasNaoListados, eAcessivel, temEstacionamentoLista, ORDEM_WELLHUB, nivelWellhub, type StatusH } from './fichaPura';
export { abreAntesDas6, fechaApos22, horasSemana, eAcessivel, ORDEM_WELLHUB, nivelWellhub };

export type Academia = CollectionEntry<'academias'>;
export type Guia = CollectionEntry<'guias'>;

export const INDEXAVEL = import.meta.env.PUBLIC_INDEXAVEL === 'true';
// Prefixo PUBLIC_ para que o valor seja lido também do ambiente do sistema (Vercel), não só do .env.
export const MOSTRAR_EM_REVISAO = import.meta.env.PUBLIC_MOSTRAR_EM_REVISAO === 'true';
export const WHATSAPP = import.meta.env.PUBLIC_WHATSAPP || '';
export const GTM_ID = import.meta.env.PUBLIC_GTM_ID || '';

if (INDEXAVEL && MOSTRAR_EM_REVISAO) {
  throw new Error('PUBLIC_INDEXAVEL=true não pode ser combinado com PUBLIC_MOSTRAR_EM_REVISAO=true: conteúdo não aprovado ficaria indexável.');
}

const APROVADOS = ['aprovado', 'publicado'];
const visivel = (status: string) => MOSTRAR_EM_REVISAO || APROVADOS.includes(status);

export async function academias(): Promise<Academia[]> {
  const todas = await getCollection('academias', ({ data }) => visivel(data.status));
  if (todas.length === 0) throw new Error('Nenhuma ficha aprovada para publicar. Aprove conteúdo (status "aprovado") ou use PUBLIC_MOSTRAR_EM_REVISAO=true para pré-visualizar.');
  return todas.sort(ordemComDestaque);
}
/**
 * Destaque da casa: a academia onde o Montinho atende (campo montinho_atende, hoje a Arena 18) vem
 * sempre em primeiro nas listas, marcada como "Destaque · publicidade da casa". Pedido do Renato, 18/11/2026.
 * As demais seguem a ordem própria de cada lista.
 * Exceção (Renato, 21/11/2026): em lista de modalidade, ela só entra se oferece a modalidade (ver GuiaPagina.astro).
 */
export const eDestaque = (a: { data: { montinho_atende?: boolean } }) => !!a.data.montinho_atende;
export const ordemComDestaque = (a: Academia, b: Academia) => Number(eDestaque(b)) - Number(eDestaque(a)) || a.data.nome.localeCompare(b.data.nome, 'pt-BR');
/** Lista de cartões com o destaque da casa em primeiro: reordena se ele já está na lista; senão, entra na frente. */
export function comDestaque(xs: Academia[], todas: Academia[]): Academia[] {
  return xs.some(eDestaque) ? destaquePrimeiro(xs, (x) => x) : [...todas.filter(eDestaque), ...xs];
}
/** Põe a academia em destaque na frente, mantendo a ordem do resto. */
export function destaquePrimeiro<T>(xs: T[], acad: (x: T) => { data: { montinho_atende?: boolean } }): T[] {
  return [...xs.filter((x) => eDestaque(acad(x))), ...xs.filter((x) => !eDestaque(acad(x)))];
}
export async function guias(): Promise<Guia[]> {
  return getCollection('guias', ({ data }) => visivel(data.status));
}

export const REGIOES = {
  alphaville: {
    nome: 'Alphaville',
    titulo: 'Alphaville e Tamboré',
    descricao: 'Alphaville Industrial, Centro Comercial, Empresarial 18 do Forte e Tamboré, em Barueri.',
  },
  barueri: {
    nome: 'Barueri',
    titulo: 'Barueri',
    descricao: 'Centro, Bethaville, Jardim Alberto, Parque dos Camargos e outros bairros fora de Alphaville.',
  },
  'santana-de-parnaiba': {
    nome: 'Santana de Parnaíba',
    titulo: 'Santana de Parnaíba',
    descricao: 'Fazendinha, Polvilho, Jardim São Luís e o lado de Alphaville na Estrada da Bela Vista.',
  },
} as const;
export type RegiaoId = keyof typeof REGIOES;

export const MODALIDADES: Record<string, string> = {
  musculacao: 'Musculação',
  crossfit: 'CrossFit',
  'cross-training': 'Cross training',
  funcional: 'Funcional',
  lutas: 'Lutas',
  danca: 'Dança e ritmos',
  bike: 'Bike indoor',
  pilates: 'Pilates',
  hiit: 'HIIT',
  hyrox: 'Hyrox',
  eletroestimulacao: 'Eletroestimulação',
  yoga: 'Yoga',
  corrida: 'Corrida',
  natacao: 'Natação',
  'esportes-de-areia': 'Beach tennis e futevôlei',
};
export const TIPOS: Record<string, string> = { academia: 'Academia', box: 'Box', estudio: 'Estúdio' };

export const DIAS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'] as const;
export const DIAS_NOME: Record<string, string> = { seg: 'Segunda', ter: 'Terça', qua: 'Quarta', qui: 'Quinta', sex: 'Sexta', sab: 'Sábado', dom: 'Domingo' };
type Horario = Academia['data']['horario'];

const min = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
/** "06:00" -> "6h", "17:15" -> "17h15", "23:59" -> "meia-noite" */
export function hora(hhmm: string): string {
  if (hhmm === '23:59') return 'meia-noite';
  const [h, m] = hhmm.split(':').map(Number);
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`;
}
export const faixa = (f: string) => { const [a, b] = f.split('-'); return a === '00:00' && b === '23:59' ? '24 horas' : `${hora(a)} ${b === '23:59' ? 'à' : 'às'} ${hora(b)}`; };
export const faixasDia = (fs: string[]) => (fs.length ? fs.map(faixa).join(' e ') : 'sem horário listado');

/** Aberta 24 horas nos sete dias, segundo o horário publicado. */
// `st` é o horario_status da ficha: dia "a confirmar" não conta como aberto nem como 24 horas, mesmo com faixa.
export const e24h = (h: Horario, st?: StatusH) => DIAS.every((d) => confirmado(st, d) && h[d].length === 1 && h[d][0] === '00:00-23:59');
export const abreDomingo = (h: Horario, st?: StatusH) => confirmado(st, 'dom') && h.dom.length > 0;
export const abertura = (h: Horario) => (h.seg.length ? min(h.seg[0].split('-')[0]) : null);
export const fechamento = (h: Horario) => (h.seg.length ? min(h.seg[h.seg.length - 1].split('-')[1]) : null);

/** Resumo em uma linha: "Seg a sex, 6h às 23h · sáb, 9h às 17h · dom, 10h às 14h" */
export function horarioResumo(h: Horario, st?: StatusH): string {
  if (e24h(h, st)) return '24 horas, todos os dias';
  const grupos: { dias: string[]; texto: string }[] = [];
  for (const d of DIAS) {
    const texto = st?.[d] === 'a-confirmar' ? 'a confirmar' : st?.[d] === 'fechado' ? 'fechado' : faixasDia(h[d]);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.texto === texto) ultimo.dias.push(d);
    else grupos.push({ dias: [d], texto });
  }
  const rot = (ds: string[]) => (ds.length === 1 ? cap(ds[0]) : ds.length === 2 ? `${cap(ds[0])} e ${ABREV[ds[1]]}` : `${cap(ds[0])} a ${ABREV[ds[ds.length - 1]]}`);
  return grupos.map((g) => `${rot(g.dias)}, ${g.texto}`).join(' · ');
}
const ABREV: Record<string, string> = { seg: 'seg', ter: 'ter', qua: 'qua', qui: 'qui', sex: 'sex', sab: 'sáb', dom: 'dom' };
const cap = (s: string) => { const t = ABREV[s] ?? s; return t.charAt(0).toUpperCase() + t.slice(1); };

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MESES_LONGOS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const dataCurta = (d: Date) => `${d.getUTCDate()} ${MESES[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
export const dataLonga = (d: Date) => `${d.getUTCDate()} de ${MESES_LONGOS[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
export const dataIso = (d: Date) => d.toISOString().slice(0, 10);

/** Data mais antiga entre as conferências: é ela que limita a confiança na ficha. */
export const conferidoEm = (a: Academia) => new Date(Math.min(...a.data.proveniencia.map((p) => p.conferido_em.getTime())));
export const nivelVerificacao = (a: Academia) => (a.data.proveniencia.some((p) => p.nivel === 'visita') ? 'visita' : a.data.proveniencia.some((p) => p.nivel === 'confirmado-com-a-academia') ? 'confirmado-com-a-academia' : 'fonte-publica');
export const fontesNomes = (a: Academia) => [...new Set(a.data.proveniencia.map((p) => p.fonte.replace('Página da unidade no ', '')))];
export const temComodidade = (a: Academia, termo: string) => a.data.comodidades.some((c) => c.toLowerCase().includes(termo));
/** Estacionamento inclui valet. */
export const temEstacionamento = (a: Academia) => temEstacionamentoLista(a.data.comodidades);

export const agregador = (a: Academia, nome: 'Wellhub' | 'TotalPass') => a.data.agregadores.find((g) => g.nome === nome);

export const urlAcademia = (a: Academia) => `/academias/${a.id}/`;
export const urlRegiao = (r: string) => `/regioes/${r}/`;

/** Link de WhatsApp com a origem no texto, para atribuir o contato sem depender de cookie. */
export function linkWhatsapp(ref: string): string {
  const texto = `Olá, Montinho! Vim pelo Guia Fitness Alphaville e quero saber como funciona o atendimento presencial. (ref: ${ref})`;
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
}
export function linkMontinho(caminho: string, posicao: string, pagina: string): string {
  // Mesmo padrão dos links curtos do site do Montinho (/l/guia-*): origem = guiafitnessalphaville.
  // utm_campaign = posição do link (bloco, rodape, servicos, video); utm_content = página de origem.
  const p = new URLSearchParams({ utm_source: 'guiafitnessalphaville', utm_medium: 'referral', utm_campaign: posicao, utm_content: pagina });
  // A âncora (#) vai depois dos parâmetros; senão o UTM fica dentro dela e a visita não é atribuída.
  const [rota, ancora] = caminho.split('#');
  return `https://www.montinhopersonal.com.br${rota}?${p}${ancora ? `#${ancora}` : ''}`;
}

/** Dados enxutos para as ferramentas no navegador. */
export function paraFerramentas(lista: Academia[]) {
  return lista.map((a) => ({
    id: a.id,
    nome: a.data.nome,
    destaque: eDestaque(a),
    url: urlAcademia(a),
    regiao: a.data.regiao,
    regiaoNome: REGIOES[a.data.regiao].nome,
    bairro: a.data.bairro,
    tipo: a.data.tipo,
    endereco: a.data.endereco,
    geo: a.data.geo,
    modalidades: a.data.modalidades,
    horario: horarioResumo(a.data.horario, a.data.horario_status),
    // Decisão do Renato (06/12/2026): "De madrugada" aceita 24 horas em alguns dias ou em todos, dizendo quais.
    h24: dias24h(a.data.horario, a.data.horario_status).length > 0,
    h24dias: texto24h(a.data.horario, a.data.horario_status),
    domingo: abreDomingo(a.data.horario, a.data.horario_status),
    // QA 12/12/2026: dia a confirmar não vira "Não listado" no comparador.
    domingoTxt: domingoTexto(a.data.horario, a.data.horario_status),
    diasAConfirmar: Object.values(a.data.horario_status ?? {}).filter((v) => v === 'a-confirmar').length,
    cedo: abreAntesDas6(a.data.horario, a.data.horario_status),
    tarde: fechaApos22(a.data.horario, a.data.horario_status),
    horasSemana: horasSemana(a.data.horario, a.data.horario_status),
    diasNaoListados: diasNaoListados(a.data.horario, a.data.horario_status),
    estacionamento: temEstacionamento(a),
    acessivel: eAcessivel(a.data.comodidades),
    comodidades: a.data.comodidades,
    wellhub: agregador(a, 'Wellhub')?.plano_minimo ?? null,
    wellhubNivel: agregador(a, 'Wellhub') ? nivelWellhub(agregador(a, 'Wellhub')!.plano_minimo) : null,
    // QA21: plano mínimo com horário restrito (ex.: Bodytech no Silver+); a partir deste plano, todos os horários.
    wellhubTodos: agregador(a, 'Wellhub')?.todos_horarios_a_partir ?? null,
    wellhubTodosNivel: agregador(a, 'Wellhub')?.todos_horarios_a_partir ? nivelWellhub(agregador(a, 'Wellhub')!.todos_horarios_a_partir!) : null,
    totalpass: agregador(a, 'TotalPass')?.plano_minimo ?? null,
    mensalidade: a.data.mensalidade?.valor ?? null,
    // QA21: valor publicado pela rede, não pela unidade.
    mensalidadeRede: a.data.mensalidade?.abrangencia === 'rede',
    conferido: dataCurta(conferidoEm(a)),
  }));
}

/** Instagram do Montinho (sem parâmetros de rastreio na URL). */
export const INSTAGRAM = { usuario: '@montinho_personal', url: 'https://www.instagram.com/montinho_personal/' } as const;
