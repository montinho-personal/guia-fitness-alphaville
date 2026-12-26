// "Aberta agora": estado de uma unidade neste minuto, com o mesmo motor do buscador de
// academias abertas (exceção da data > feriado > grade semanal). Dia a confirmar não vira palpite.
import { situacaoNoDia, somaDias, asHora, type UnidadeHorario, type Feriado } from './horarios.ts';

export interface EstadoAgora { classe: 'aberta' | 'fechada' | 'incerta'; texto: string }

export function estadoAgora(u: UnidadeHorario, data: string, minuto: number, feriados: Feriado[]): EstadoAgora | null {
  const hoje = situacaoNoDia(u, data, feriados);
  const ontem = situacaoNoDia(u, somaDias(data, -1), feriados);
  const amanha = situacaoNoDia(u, somaDias(data, 1), feriados);
  // Faixa de ontem que atravessa a meia-noite ainda vale agora.
  if (ontem.tipo === 'aberta') {
    const f = ontem.faixas.find(([, b]) => b > 1440 && minuto < b - 1440);
    if (f) return { classe: 'aberta', texto: `Aberta agora · fecha ${asHora(f[1] - 1440)}` };
  }
  if (hoje.tipo === 'a-confirmar') return hoje.feriado ? { classe: 'incerta', texto: 'Feriado hoje: confirme o horário com a unidade' } : null;
  const abreAmanha = amanha.tipo === 'aberta' && amanha.faixas.length ? `abre amanhã ${asHora(amanha.faixas[0][0])}` : '';
  if (hoje.tipo === 'fechada') return { classe: 'fechada', texto: `Fechada hoje${abreAmanha ? ` · ${abreAmanha}` : ''}` };
  const dentro = hoje.faixas.find(([a, b]) => minuto >= a && minuto < b);
  if (dentro) {
    const [a, b] = dentro;
    if (a <= 0 && b >= 1440) return { classe: 'aberta', texto: 'Aberta agora · 24 horas hoje' };
    // Fecha à meia-noite e reabre à 0h de amanhã: na prática segue aberta.
    if (b === 1440 && amanha.tipo === 'aberta' && amanha.faixas.some(([x]) => x <= 0)) return { classe: 'aberta', texto: 'Aberta agora · segue aberta depois da meia-noite' };
    return { classe: 'aberta', texto: `Aberta agora · fecha ${asHora(b > 1440 ? b - 1440 : b)}` };
  }
  const depois = hoje.faixas.find(([a]) => a > minuto);
  if (depois) return { classe: 'fechada', texto: `Fechada agora · abre ${asHora(depois[0])}` };
  return { classe: 'fechada', texto: `Fechada agora${abreAmanha ? ` · ${abreAmanha}` : ''}` };
}

/** Data (AAAA-MM-DD) e minuto do dia em São Paulo, qualquer que seja o fuso do aparelho. */
export function agoraSP(d = new Date()): { data: string; min: number } {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
  return { data: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
}
