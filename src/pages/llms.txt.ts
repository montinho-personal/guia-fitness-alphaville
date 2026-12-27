import type { APIRoute } from 'astro';
import { academias, guias, REGIOES } from '../lib/dados';
// Gerado no build a partir do conteúdo real, para nunca divergir do site.
// Não há evidência de que mecanismos de IA usem este arquivo; o custo de mantê-lo é zero.
export const GET: APIRoute = async ({ site }) => {
  const as = await academias(); const gs = await guias(); const u = (p: string) => new URL(p, site).href;
  const txt = `# Guia Fitness Alphaville

> Guia local de academias, boxes e estúdios em Alphaville, Tamboré, Barueri e Santana de Parnaíba (SP). Cada dado local traz a fonte e a data de conferência. Mantido por Montinho Personal Trainer.

## Guia
- [Academias, com filtros](${u('/academias/')}): ${as.length} fichas
- [Quanto custa academia em Alphaville e Barueri](${u('/academias/precos/')})
- [Calculadora de custo para treinar em Alphaville](${u('/ferramentas/custo-para-treinar-em-alphaville/')})
- [Academias que aceitam personal externo em Alphaville](${u('/ferramentas/academias-que-aceitam-personal-externo/')})
- [Smart Fit ou Gaviões em Alphaville](${u('/guias/smart-fit-ou-gavioes/')})
- [Ironberg ou NitroGym em Alphaville](${u('/guias/ironberg-ou-nitrogym/')})
- [Ironberg ou Bodytech em Alphaville](${u('/guias/ironberg-ou-bodytech/')})
- [Smart Fit ou SkyFit em Alphaville](${u('/guias/smart-fit-ou-skyfit/')})
- [SkyFit ou Bluefit em Alphaville](${u('/guias/skyfit-ou-bluefit/')})
- [Ironberg ou Smart Fit em Alphaville](${u('/guias/ironberg-ou-smart-fit/')})
- [Bioimpedância em Alphaville e Barueri](${u('/guias/bioimpedancia-alphaville-barueri/')})
- [Panobianco ou Smart Fit em Barueri](${u('/guias/panobianco-ou-smart-fit/')})
- [Panobianco, Bluefit ou Gaviões em Barueri e Alphaville](${u('/guias/panobianco-bluefit-ou-gavioes/')})
- [Gaviões 24h ou Ironberg](${u('/guias/gavioes-ou-ironberg/')})
- [Academia perto de você](${u('/academias/perto-de/')})
- [Smart Fit em Barueri](${u('/academias/smart-fit-barueri/')})
- [Academia no Centro de Barueri](${u('/guias/academia-centro-barueri/')})
- [Academia na Fazendinha, em Santana de Parnaíba](${u('/guias/academia-fazendinha-santana-de-parnaiba/')})
- [Academia no Parque dos Camargos (Av. Zélia), em Barueri](${u('/guias/academia-parque-dos-camargos-barueri/')})
- [Academia em Bethaville e no Jardim dos Camargos, em Barueri](${u('/guias/academia-bethaville-jardim-dos-camargos-barueri/')})
- [Academia no Centro de Santana de Parnaíba](${u('/guias/academia-centro-santana-de-parnaiba/')})
- [Academia no Parque Viana, em Barueri](${u('/guias/academia-parque-viana-barueri/')})
- [Academia no Jardim Silveira, em Barueri](${u('/guias/academia-jardim-silveira-barueri/')})
- [Academia no Jardim Regina Alice, em Barueri](${u('/guias/academia-jardim-regina-alice-barueri/')})
- [Academia na Cruz Preta e na Vila Pindorama, em Barueri](${u('/guias/academia-cruz-preta-vila-pindorama-barueri/')})
- [Academia no Jardim Belval, em Barueri](${u('/guias/academia-jardim-belval-barueri/')})
- [Academia no Engenho Novo, em Barueri](${u('/guias/academia-engenho-novo-barueri/')})
- [Academia no Polvilho e na Cidade São Pedro, em Santana de Parnaíba](${u('/guias/academia-polvilho-santana-de-parnaiba/')})
- [Pilates em Alphaville](${u('/modalidades/pilates/')})
- [Yoga em Alphaville e Barueri](${u('/modalidades/yoga/')})
- [Spinning e bike indoor em Alphaville e Barueri](${u('/modalidades/bike/')})
- [Aula de dança em Alphaville e Barueri](${u('/modalidades/danca/')})
- [Muay thai e boxe em Alphaville e Barueri](${u('/guias/muay-thai-alphaville-barueri/')})
- [Treino funcional em Alphaville](${u('/modalidades/funcional/')})
- [Natação em Alphaville e Barueri](${u('/modalidades/natacao/')})
- [Lutas em Alphaville e região](${u('/modalidades/lutas/')})
- [Academias premium em Alphaville](${u('/guias/academias-premium-alphaville/')})
- [Beach tennis e futevôlei em Alphaville](${u('/guias/beach-tennis-futevolei-alphaville/')})
- [Academias com diária e aula experimental: onde treinar sem matrícula e onde testar antes de contratar](${u('/ferramentas/academias-diaria-aula-experimental-alphaville/')})
- [Calculadora de preço de personal trainer em Alphaville: faixa de referência editorial por aula e por mês](${u('/ferramentas/calculadora-preco-personal-alphaville/')})
- [Treino na academia do condomínio: simulador do que dá para treinar com os equipamentos do prédio ou de casa](${u('/ferramentas/treino-academia-do-condominio/')})
- [Academia perto de casa ou do trabalho: academias perto de dois pontos e no caminho, com distância em linha reta e horário](${u('/ferramentas/academia-perto-de-casa-ou-do-trabalho/')})
- [Calculadora Hyrox: pesos oficiais por categoria (Open, Pro, dupla, revezamento) e plano de prova por trecho](${u('/ferramentas/calculadora-hyrox/')})
- [Personal trainer presencial ou online: teste de 9 perguntas com resultado explicado](${u('/ferramentas/personal-presencial-ou-online/')})
- [Academias abertas aos domingos e 24h: buscador por dia, hora e duração do treino](${u('/ferramentas/academias-abertas-alphaville/')})
- [Buscador de academias com Wellhub (Gympass) e TotalPass](${u('/academias/wellhub-totalpass/')})
${Object.entries(REGIOES).map(([id, r]) => `- [Onde treinar em ${r.titulo}](${u(`/regioes/${id}/`)})`).join('\n')}
- [Academias no Tamboré](${u('/regioes/tambore/')})

## Guias de decisão
${gs.map((g) => `- [${g.data.h1}](${u(`/${g.data.secao}/${g.id}/`)}): ${g.data.descricao}`).join('\n')}

## Fichas
${as.map((a) => `- [${a.data.nome}](${u(`/academias/${a.id}/`)}): ${a.data.resumo}`).join('\n')}

## Transparência
- [Sobre e quem mantém](${u('/sobre/')})
- [Serviços do Montinho, que mantém o guia](${u('/montinho/')})
- [Metodologia](${u('/metodologia/')})
- [Política editorial](${u('/politica-editorial/')})
`;
  return new Response(txt, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
