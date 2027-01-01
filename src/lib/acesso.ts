// Diária, aula ou treino experimental e visita guiada: regras de exibição, CTA do WhatsApp do Montinho
// e comparação diária x mensalidade. Lógica pura, usada pela página, pelas fichas e pelos testes.
// Dados: campo acesso_avulso das fichas (src/data/academias/<id>.yaml). Ver docs/acesso-avulso.md.
import { avaliar, type UnidadeHorario, type Feriado } from './horarios.ts';

export type TipoAcesso = 'diaria' | 'aula-experimental' | 'treino-experimental' | 'visita-guiada';
export interface Oferta {
  tipo: TipoAcesso; nome: string; modalidades: string[]; musculacao: boolean;
  preco: { situacao: 'gratis' | 'valor' | 'a-partir-de' | 'referencia-rede' | 'a-consultar'; valor?: string; centavos?: number };
  regras: string[]; horario_acesso?: string; vale_ate?: string; horario_acesso_confirmado: boolean;
  destino: { tipo: 'compra' | 'reserva' | 'contato' | 'pagina'; url: string; canal?: string };
  situacao: 'confirmada' | 'a-confirmar'; pendencias: string[];
  /** 'montinho': atendimento do Montinho no local; o botão leva ao WhatsApp dele, não ao canal da academia. */
  responsavel?: 'academia' | 'montinho';
}

export const TIPO_NOME: Record<TipoAcesso, string> = {
  diaria: 'Diária', 'aula-experimental': 'Aula experimental', 'treino-experimental': 'Treino experimental', 'visita-guiada': 'Visita guiada',
};

/** Selo "Grátis" só com gratuidade confirmada pela fonte. */
export const eGratis = (o: Oferta) => o.preco.situacao === 'gratis' && o.situacao === 'confirmada';

export function precoTexto(o: Oferta): string {
  switch (o.preco.situacao) {
    case 'gratis': return o.situacao === 'confirmada' ? 'Grátis' : 'Gratuidade a confirmar';
    case 'valor': return o.preco.valor ?? 'Valor a consultar';
    case 'a-partir-de': return `A partir de ${o.preco.valor}`;
    case 'referencia-rede': return `${o.preco.valor} na tabela da rede (valor da unidade a consultar)`;
    default: return 'Valor a consultar';
  }
}

/** Texto do botão que leva ao canal oficial da unidade. */
export function rotuloBotao(o: Oferta): string {
  if (o.responsavel === 'montinho') return 'Agendar com o Montinho no WhatsApp';
  if (o.tipo === 'diaria') return o.destino.tipo === 'compra' ? 'Comprar diária' : 'Consultar diária';
  if (o.tipo === 'visita-guiada') return o.destino.tipo === 'reserva' ? 'Agendar visita com a academia' : 'Consultar visita';
  if (o.tipo === 'treino-experimental' && /m[eê]s/i.test(o.nome)) return o.destino.tipo === 'reserva' ? 'Agendar com a academia' : 'Consultar o mês de teste';
  return o.destino.tipo === 'reserva' ? 'Agendar com a academia' : 'Consultar aula experimental';
}

export type Disponibilidade =
  | { tipo: 'ok'; fecha: number; termina: number }
  | { tipo: 'confirme-acesso'; fecha: number; termina: number }
  | { tipo: 'diaria-vence'; fecha: number; valeAte: string }
  | { tipo: 'fechada'; motivo: string }
  | { tipo: 'a-confirmar'; motivo: string };

/**
 * A diária serve para treinar nessa data e hora? Usa o motor do buscador de horários (funcionamento e feriados).
 * Unidade aberta, mas sem horário de entrada da diária confirmado: "Confirme o acesso com a unidade".
 */
export function disponibilidade(u: UnidadeHorario, o: Oferta, data: string, inicio: number, duracao: number, feriados: Feriado[]): Disponibilidade {
  const r = avaliar(u, data, inicio, duracao, feriados);
  // QA 19: o limite da diária vale antes de qualquer dúvida sobre o dia seguinte (véspera de feriado às 23h15 não cabe 1 hora).
  const limite = o.vale_ate ? (([h, m]) => h * 60 + m + 1)(o.vale_ate.split(':').map(Number)) : null;
  if (r.tipo === 'a-confirmar' && limite !== null && r.motivo === 'madrugada-a-confirmar' && inicio + duracao > limite) return { tipo: 'diaria-vence', fecha: limite, valeAte: o.vale_ate! };
  if (r.tipo === 'a-confirmar') return { tipo: 'a-confirmar', motivo: r.motivo };
  if (r.tipo === 'incompativel') return { tipo: 'fechada', motivo: r.motivo };
  // Entrada que vence no fim do dia (Day Pass até 23h59): o treino precisa caber antes do limite.
  if (o.vale_ate) { const [h, m] = o.vale_ate.split(':').map(Number); if (inicio + duracao > h * 60 + m + 1) return { tipo: 'diaria-vence', fecha: r.fecha, valeAte: o.vale_ate }; }
  return o.horario_acesso_confirmado && o.situacao === 'confirmada' ? { tipo: 'ok', fecha: r.fecha, termina: r.termina } : { tipo: 'confirme-acesso', fecha: r.fecha, termina: r.termina };
}

export type StatusPersonal = 'aceita' | 'aceita-com-condicoes' | 'nao-aceita' | 'a-confirmar' | undefined;

export const MENSAGEM_BASE = 'Oi, Montinho! Vim pelo Guia Fitness Alphaville e queria saber como funciona a aula experimental com você.';
/**
 * Mensagem do WhatsApp do Montinho. Sem unidade: o visitante completa o lugar.
 * Unidade onde o Montinho atende (montinho_atende): cita a unidade. Demais (aceita, com condições ou pendente): pergunta se ele atende lá.
 * Restrição confirmada (não aceita): volta para a mensagem geral.
 */
export function mensagemWhatsapp(unidade?: { nome: string; personal: StatusPersonal; atende?: boolean }, lugarLivre?: string): string {
  // Só onde o atendimento do Montinho é confirmado (montinho_atende) a mensagem afirma o lugar; nas demais que aceitam personal, ela pergunta (QA12).
  if (unidade && unidade.atende && unidade.personal !== 'nao-aceita') return `${MENSAGEM_BASE} Quero treinar na ${unidade.nome}. Quais horários você tem?`;
  if (unidade && unidade.personal !== 'nao-aceita') return `${MENSAGEM_BASE} Tenho interesse em treinar na ${unidade.nome}. Você consegue me atender lá? Quais horários você tem?`;
  return `${MENSAGEM_BASE} Quero treinar em ${lugarLivre || '[academia, condomínio ou bairro]'}. Quais horários você tem?`;
}
export const linkWhatsappMontinho = (numero: string, mensagem: string) => `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;

/**
 * Diárias x mensalidade para o mesmo mês e a mesma quantidade de idas.
 * A taxa inicial (matrícula) fica separada: pesa só no primeiro mês.
 */
export function compararDiaria(diariaCentavos: number, idasNoMes: number, mensalCentavos: number, taxaInicialCentavos = 0) {
  const diarias = diariaCentavos * idasNoMes;
  const primeiroMes = mensalCentavos + taxaInicialCentavos;
  const empate = Math.ceil(mensalCentavos / diariaCentavos);
  return { diarias, mensal: mensalCentavos, primeiroMes, diferenca: diarias - mensalCentavos, compensaDiaria: diarias < mensalCentavos, empatam: diarias === mensalCentavos, idasParaEmpatar: empate };
}

/** Data AAAA-MM-DD que existe no calendário (2027-02-30 e 2026-13-45 não existem) e não é anterior a hoje. */
export function dataValidaFutura(dv: string | null | undefined, hoje: string): boolean {
  if (!dv || !/^\d{4}-\d{2}-\d{2}$/.test(dv)) return false;
  const d = new Date(`${dv}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === dv && dv >= hoje;
}

/** Destino do botão: canal oficial da academia ou, no atendimento do Montinho, o WhatsApp dele com a unidade na mensagem. */
export function destinoOferta(o: Oferta, unidade: string, numeroMontinho: string): { href: string; evento: string } {
  if (o.responsavel === 'montinho') return { href: linkWhatsappMontinho(numeroMontinho, mensagemWhatsapp({ nome: unidade, personal: 'aceita', atende: true })), evento: 'clique_whatsapp' };
  return { href: o.destino.url, evento: 'clique_acesso_academia' };
}

/**
 * Plano mensal sem fidelidade, para comparar com a diária: pelo nome e, se a rede mudar o nome (Ironberg, "Global Mensal"),
 * pelas condições que começam com "Sem fidelidade". "Com fidelidade; sem fidelidade, mais R$ 20" não conta (QA34).
 */
export function planoSemFidelidade<T extends { nome?: string; condicoes?: string }>(pl: T[]): T | null {
  return pl.find((x) => /sem fidelidade/i.test(x.nome ?? '')) ?? pl.find((x) => /^mensal$/i.test(x.nome ?? '')) ?? pl.find((x) => /^sem fidelidade/i.test(x.condicoes ?? '')) ?? pl.find((x) => /recorr/i.test(x.nome ?? '')) ?? null;
}
