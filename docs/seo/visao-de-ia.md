# Visão de IA do Google: monitor mensal

Mantido pela rotina mensal do dia 16 (`trig_015zdMwMGvRiyPXbkRXT6CGD`), regra do CLAUDE.md ("Estratégias de SEO com o SerpApi", item 2). Cada mês repete as mesmas buscas pelo SerpApi (celular, Google Brasil, pt-BR, região da busca) e anota se aparece visão de IA, se ela cita o site, quem ela cita e onde o site está nos resultados comuns. O que o Google mostra diz o que as pessoas perguntam; não é fonte de fato.

Evidência de cada mês: `docs/pesquisa/serp/visao-de-ia-AAAA-MM-DD.json`.

## Buscas acompanhadas

Escolhidas em 16/12/2026 pelo volume da matriz (`docs/pesquisa/matriz-palavras-chave.csv`, estimativa ATP nacional) e pelos temas-pilar do site.

| # | Busca | Região no SerpApi | Página do site que responde | Por quê |
|---|---|---|---|---|
| 1 | academia em alphaville | Barueri | `/academias/`, `/regioes/alphaville/` | termo-pilar (1.600) |
| 2 | academia em barueri | Barueri | `/regioes/barueri/` | termo-pilar (1.300) |
| 3 | academia gaviões alphaville | Barueri | `/academias/gavioes-24h-alphaville/` | marca com ficha de maior volume (1.900 a 4.400) |
| 4 | academia 24 horas alphaville | Barueri | `/ferramentas/academias-abertas-alphaville/`, `/academias/24h-premium-alphaville/` | atributo com página (140 a 170) |
| 5 | academia tamboré | Tamboré | `/academias/perto-de/`, fichas de Tamboré | bairro do público |
| 6 | academia santana de parnaíba | Santana de Parnaíba | `/regioes/santana-de-parnaiba/` | cidade do site |
| 7 | smart fit barueri | Barueri | `/academias/smart-fit-barueri/` | marca com ficha (1.000) |
| 8 | wellhub ou totalpass | Barueri | `/academias/wellhub-totalpass/` | guia de benefício |

Custo por mês: 16 pesquisas (página + autocompletar), mais 1 por visão de IA que venha só em duas etapas.

## Histórico

### 16/12/2026 (primeira medição, sem mês anterior para comparar)

Resumo: **a visão de IA apareceu em 3 das 8 buscas e não citou o site em nenhuma. O site não aparece nos resultados comuns de nenhuma das 8** (até a 10ª posição que o SerpApi trouxe). Quem ocupa os primeiros lugares: sites e Instagram das próprias academias, páginas de busca do Wellhub e do TotalPass, Gurupass, Barueri Fácil e o blog do montinhopersonal.com.br (10º em Santana de Parnaíba). Concorrência fraca em várias (Instagram, Facebook, Reclame Aqui, guias de bairro antigos): espaço para o site, que ainda não ranqueia.

| Busca | Visão de IA | Cita o site | Quem a visão de IA cita | Como é a resposta | Site nos orgânicos | Mapa (3 primeiros) |
|---|---|---|---|---|---|---|
| academia em alphaville | não | — | — | — | não | Skyfit Alphaville 4,1 (81); Ironberg 4,4 (280); Scelta 4,8 (210) |
| academia em barueri | não | — | — | — | não | Panobianco Barueri Centro 4,0 (90); On Force 5,0 (21); Primax 4,6 (396) |
| academia gaviões alphaville | sim | não | site da Gaviões (início e página da unidade), Instagram (4 links), TotalPass, Wellhub, Reclame Aqui | longa: 1 parágrafo de definição (porte, 5 andares, 24h desde 1974) e 3 blocos com título (história, estrutura em lista, modalidades e avaliações com nota do Wellhub); sem tabela, sem preço | não | (painel da empresa, sem mapa) |
| academia 24 horas alphaville | sim | não | página da unidade da Gaviões, TotalPass (24 Health Club), Wellhub (24h Premium), rafaelpersonaltrainer.com.br, Barueri Fácil | curta: 1 frase com 2 nomes (Ironberg e Gaviões 24h) e lista de cartões de lugares | não | Ironberg 4,4 (280); Gaviões 24h 3,9 (296); um personal trainer |
| academia tamboré | não | — | — | — | não | NitroGym Tamboré 4,5 (24); Smart Fit Carrefour Hiper Tamboré 4,8 (425); Bluefit Tamboré 4,4 (433) |
| academia santana de parnaíba | não | — | — | — | não | Meta Fit 4,8 (76); BusterFit 4,5 (267); Forth 4,8 (128) |
| smart fit barueri | não | — | — | — | não | Smart Fit Barueri Centro 4,4 (801); Av. Zélia 4,5 (118); Parque Shopping Barueri 4,7 (1.209) |
| wellhub ou totalpass | sim | não | Wellhub (página de comparação), Fiibo, TechTudo (2), Folha, O Globo, Reclame Aqui, Instagram, YouTube, TikTok | média: 1 frase de veredito ("depende de onde você treina"), blocos "Quando escolher o Wellhub" e "Quando escolher o TotalPass" em lista, "Dica prática" em lista; sem tabela, sem preço | não | — |

Nas outras 5 buscas, o Google não abriu visão de IA no topo; as respostas de IA ficaram dentro das perguntas ("As pessoas também perguntam"), que não foram abertas para poupar cota.

**O que fazer com isso:** ver as páginas a ajustar e as ideias na pauta (`docs/seo/pauta.md`, parte 2, linhas de 16/12 da rotina mensal).
