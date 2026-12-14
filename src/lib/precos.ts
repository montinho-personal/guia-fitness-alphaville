// Funções puras da página de preços (QA rodada 15, 13/12/2026): textos sobre planos de rede
// saem das fichas, não de valor fixo no texto.
export type PlanoFicha = { nome?: string; preco?: string; condicoes?: string };
export type UnidadePreco = { nome: string; planos: PlanoFicha[] };

export const reais = (s: string) => Number(s.replace(/[^\d,]/g, '').replace(',', '.'));
export const brl = (v: number) => `R$ ${v.toFixed(2).replace('.', ',')}`;

/** Adesão lida das condições do plano: 'grátis', o valor ('R$ 29,90') ou null se a ficha não diz. */
export function adesao(condicoes = ''): string | null {
  if (/ades[aã]o gr[aá]tis|sem (taxa de )?ades[aã]o/i.test(condicoes)) return 'grátis';
  const m = condicoes.match(/ades[aã]o de (R\$ ?[\d.]+,\d{2})/i);
  return m ? m[1].replace('R$', 'R$ ').replace('R$  ', 'R$ ') : null;
}

/** Agrupa as unidades pelo valor de uma chave, na ordem do maior grupo para o menor. */
function agrupa<T>(xs: { u: UnidadePreco; k: T }[]) {
  const m = new Map<T, string[]>();
  for (const { u, k } of xs) m.set(k, [...(m.get(k) ?? []), u.nome]);
  return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
}

const lista = (xs: string[]) => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}`;

/** Preço de um plano de rede (ex.: Plano Black) por unidade, com a promoção quando a ficha diz. */
export function precoPlanoRede(unidades: UnidadePreco[], plano: string) {
  const xs = unidades.flatMap((u) => { const p = u.planos.find((x) => x.nome === plano); return p ? [{ u, k: (p.preco ?? '').replace(/\/m[eê]s/, '').trim(), depois: p.condicoes?.match(/depois, (R\$ ?[\d.]+,\d{2})/i)?.[1] }] : []; });
  const grupos = agrupa(xs);
  if (grupos.length === 1) return { todasIguais: true, texto: `custa ${grupos[0][0]} em todas`, grupos };
  const partes = grupos.map(([preco, nomes], i) => {
    const promo = xs.find((x) => x.k === preco && x.depois)?.depois;
    // Cada grupo diz as unidades e, se for promoção, o preço depois dela (antes, o 1º grupo perdia a nota).
    return `${i === 0 ? 'custa ' : ''}${preco} na ${lista(nomes)}${promo ? ` (promoção; depois, ${promo})` : ''}`;
  });
  return { todasIguais: false, texto: `${partes[0]}; ${partes.slice(1).join('; ')}`, grupos };
}

/** Adesão de um plano de rede por unidade, agrupada ('R$ 29,90 na A e na B; grátis na C'). */
export function adesaoPlanoRede(unidades: UnidadePreco[], plano: string) {
  const xs = unidades.flatMap((u) => { const p = u.planos.find((x) => x.nome === plano); const a = p ? adesao(p.condicoes) : null; return a ? [{ u, k: a }] : []; });
  const grupos = agrupa(xs);
  return { grupos, texto: grupos.map(([a, nomes]) => `${a === 'grátis' ? 'grátis' : `de ${a}`} na ${lista(nomes)}`).join('; ') };
}

/** Todas as que empatam no menor valor (a lista já vem ordenada pelo valor). */
export function empatadasNoMenor<T>(xs: T[], valor: (x: T) => number): T[] {
  if (!xs.length) return [];
  const v = valor(xs[0]);
  return xs.filter((x) => valor(x) === v);
}
export { lista as juntaNomes };
