# Rotina de QA das ferramentas (pedido do Renato, 26/11/2026)

Duas ferramentas por dia, na ordem da fila abaixo. Quando a fila acaba, recomeça do topo
(a mais antiga testada primeiro). Cada rodada segue o roteiro de `AGENTS.md`, seção
"Rotina diária de QA das ferramentas", e registra aqui a data, o que foi testado, os erros
achados e o que foi corrigido.

## Fila

| # | Ferramenta | URL | Lógica e testes | Última rodada |
|---|---|---|---|---|
| 1 | Calculadora de custo para treinar | `/ferramentas/custo-para-treinar-em-alphaville/` | `tests/custo.test.ts`, `tests/qa-ferramentas.test.ts` | 26/11/2026, 06/12/2026, 14/12/2026, 21/12/2026, 29/12/2026 |
| 2 | Calculadora de preço de personal | `/ferramentas/calculadora-preco-personal-alphaville/` | `src/lib/precoPersonal.ts`, `tests/preco-personal.test.ts`, `tests/qa-ferramentas.test.ts` | 26/11/2026, 07/12/2026, 14/12/2026, 22/12/2026, 29/12/2026 |
| 3 | Calculadora Hyrox | `/ferramentas/calculadora-hyrox/` | `src/lib/hyrox.ts`, `src/data/hyrox.json`, `tests/hyrox.test.ts`, `tests/qa-ferramentas.test.ts` | 26/11/2026, 07/12/2026, 15/12/2026, 22/12/2026, 30/12/2026 |
| 4 | Treino na academia do condomínio | `/ferramentas/treino-academia-do-condominio/` | `src/lib/treinoCondominio.ts`, `tests/treino-condominio.test.ts`, `tests/qa-ferramentas.test.ts` | 26/11/2026, 08/12/2026, 15/12/2026, 23/12/2026, 30/12/2026 |
| 5 | Academia perto de casa ou do trabalho | `/ferramentas/academia-perto-de-casa-ou-do-trabalho/` | `src/lib/caminho.ts`, `tests/caminho.test.ts`, `tests/qa-ferramentas.test.ts` | 27/11/2026, 08/12/2026, 16/12/2026, 23/12/2026, 31/12/2026 |
| 6 | Buscador Wellhub e TotalPass | `/academias/wellhub-totalpass/` | `tests/beneficios.test.ts`, `tests/qa-ferramentas.test.ts` | 27/11/2026, 09/12/2026, 16/12/2026, 24/12/2026, 31/12/2026 |
| 7 | Academias abertas (domingo e 24h) | `/ferramentas/academias-abertas-alphaville/` | `tests/horarios.test.ts`, `tests/qa-ferramentas.test.ts` | 28/11/2026, 09/12/2026, 17/12/2026, 24/12/2026, 01/01/2027 |
| 8 | Diária e aula experimental | `/ferramentas/academias-diaria-aula-experimental-alphaville/` | `tests/acesso.test.ts`, `tests/qa-ferramentas.test.ts` | 28/11/2026, 10/12/2026, 17/12/2026, 25/12/2026, 01/01/2027 |
| 9 | Academias que aceitam personal externo | `/ferramentas/academias-que-aceitam-personal-externo/` | `src/lib/personal.ts`, `tests/personal.test.ts`, `tests/qa-ferramentas.test.ts` | 03/12/2026, 10/12/2026, 18/12/2026, 25/12/2026 |
| 10 | Personal presencial ou online | `/ferramentas/personal-presencial-ou-online/` | `src/lib/formatoPersonal.ts`, `tests/formato-personal.test.ts`, `tests/qa-ferramentas.test.ts` | 03/12/2026, 11/12/2026, 18/12/2026, 26/12/2026 |
| 11 | Qual academia combina com você | `/ferramentas/qual-academia/` | `src/lib/fichaPura.ts`, `tests/qa-ferramentas.test.ts` | 04/12/2026, 11/12/2026, 19/12/2026, 26/12/2026 |
| 12 | Comparador de academias | `/ferramentas/comparador/` | `src/lib/fichaPura.ts`, `tests/qa-ferramentas.test.ts` | 04/12/2026, 12/12/2026, 19/12/2026, 27/12/2026 |
| 13 | Checklist de visita | `/ferramentas/checklist/` | `tests/qa-ferramentas.test.ts` | 05/12/2026, 12/12/2026, 20/12/2026, 27/12/2026 |
| 14 | Academia perto de... (shoppings e estações) | `/academias/perto-de/` | `src/lib/fichaPura.ts`, `tests/qa-ferramentas.test.ts` | 05/12/2026, 13/12/2026, 20/12/2026, 28/12/2026 |
| 15 | Preços das academias | `/academias/precos/` | `src/lib/precos.ts`, `tests/qa-ferramentas.test.ts` (QA8, QA15, QA23) | 06/12/2026, 13/12/2026, 21/12/2026, 28/12/2026 |

## Registro das rodadas

(cada rodada acrescenta um bloco: data, ferramentas, especialistas acionados, erros achados com a prova, correções, testes novos, resultado do reteste)

### Rodada 1 — 26/11/2026: custo para treinar e preço de personal

Especialistas: QA funcional (Playwright, desktop), mobile e acessibilidade (Pixel 7 e iPhone 13, WCAG 2.2 AA) e auditor de cálculos (referência independente, 11 casos de custo e 10 de preço).

**Erros achados e corrigidos (custo para treinar):**
- Arredondamento duplo: com idas fracionárias o ano e o custo por treino perdiam centavos (1×/semana + R$ 10 por ida: ano R$ 2.319,96 em vez de R$ 2.320,00; por treino R$ 44,61 em vez de R$ 44,62). Agora o ano e o custo por treino usam o valor sem arredondar.
- Aulas com personal guardadas travavam o resultado quando o personal passava a ser cobrado por mês (erro "não podem passar do total de idas" com o campo escondido). Agora as aulas só contam quando algo é cobrado por aula.
- Planos com "primeiro mês gratuito" (Smart Fit Black e Fit) somavam a mensalidade no 1º mês. Agora entram R$ 0 no 1º mês e 11 mensalidades no ano.
- Link `?personal=1` sem academia (botão da calculadora de preço de personal) abria sem personal; trocar o tipo de lugar apagava o personal.
- A URL perdia `personal`, `beneficio` e `exemplo` ao carregar; recarregar mudava o resultado.
- "Trocar" deixava o nome da academia antiga no título; + e − trocavam a vírgula por ponto.
- Valor sem teto (aceitava R$ 10^17) e plano à vista com 0,5 mês: agora teto de R$ 100.000 e meses inteiros de 1 a 36.
- Textos: a pergunta sobre taxa de personal externo dizia que as fichas não confirmam a regra (várias confirmam); "Como a conta é feita" dizia que o plano à vista entra uma vez no ano (entra quantas vezes fechar o ano).
- Acessibilidade: o rótulo "Treinos" controlava o botão "−" (tocar no texto diminuía o valor e o campo ficava sem nome); resultado redesenhado sem anúncio para leitor de tela (agora há um anúncio único); foco caía no topo ao remover um custo; grupos de rádio sem setas e com uma parada de Tab por opção; "pendente" com contraste 1,51:1; número da opção com 2,87:1; dica lida duas vezes.

**Erros achados e corrigidos (preço de personal):**
- "Referência de Barueri" aparecia com dois valores diferentes (Tamboré e Aldeia usam outra base): a base virou "Barueri, no entorno de Alphaville".
- No online, os botões de frequência pareciam desativados mas seguiam ativos: agora ficam desativados de fato.
- Anel de foco com contraste 2,87:1: trocado por cor mais escura.

**No site todo:** a barra fixa do WhatsApp escondia o campo focado ao navegar com Tab (`scroll-padding-bottom` no `html`); botão do Instagram com contraste 3,44:1 (cor mais escura); links do Montinho com âncora punham o UTM depois do `#` (rodapé "Personal presencial").

**Testes novos:** `tests/qa-ferramentas.test.ts` (5 testes; os de arredondamento e de aulas guardadas falhavam antes da correção). Reteste no navegador nos dois aparelhos: tudo passou, sem erro de JavaScript.

**Pendente (não corrigido nesta rodada):** os valores digitados (mensalidade, frequência, extras) ainda não vão para a URL, então um link compartilhado só leva as academias escolhidas e os parâmetros de entrada; a matrícula aparece como "R$ 120,00 → R$ 0,00/mês" no detalhe, o que pode confundir; as duas calculadoras contam 1×/semana de jeitos diferentes (4,33 idas no custo, 4 sessões no preço de personal, que arredonda as sessões). Fica para a próxima rodada de cada uma.

### Rodada 2 — 26/11/2026: calculadora Hyrox e treino na academia do condomínio

Especialistas: QA funcional (Playwright, desktop), mobile e acessibilidade (Pixel 7 e iPhone 13) e auditor de cálculos (referência independente; varredura das 65.536 combinações de equipamento do simulador).

**Erros achados e corrigidos (Hyrox):**
- A tabela não fechava com média fracionada: 1:31:00 a 6:00/km dava estações de 5:23 somando 43:04 e o relógio pulando 1 s. Agora as durações são inteiras e fecham com o total.
- O ritmo-limite da mensagem de erro não descontava os 30 s mínimos por estação (1:30:00 a 11:00/km mandava ficar "abaixo de 11:15"). Agora sai 10:45.
- Transição grande dava erro culpando a corrida e focava o ritmo: agora o erro cita as transições e foca o campo delas.
- A leitura do plano usava a meta digitada e não enviada (até "0s" com meta inválida). Agora usa a meta do plano mostrado.
- O WhatsApp mandava o total como se fosse a meta.
- O link e o "Copiar plano" perdiam as transições e os tempos por estação; trocar a categoria não atualizava o endereço.
- "1 30" virava 2h10; `6'15"` era recusado; no teclado numérico do celular não há ":" (agora "6.30" e "6,30" valem 6:30, e "1.30" na meta vale 1h30).
- Celular: os campos de tempo não tinham `type="text"` e saíam no visual padrão do navegador, estourando a tela no Pixel 7 (441 px em 412) com as estações abertas.
- Acessibilidade: erro sem `aria-invalid` nem ligação ao campo; "Plano copiado" podia não ser lido; troca de categoria com o plano na tela sem anúncio; contorno de foco 2,87:1; borda das opções não marcadas 2,54:1.

**Erros achados e corrigidos (condomínio):**
- O link e o recarregamento perdiam a região e a experiência (mudava o aviso, a mensagem do WhatsApp e o link de próximos passos).
- O resumo dizia que o cardio adaptado tem "teto de carga" (608 combinações).
- A página falava em "cinco grupos de força" e listava a prancha como exercício só com halteres: agora são quatro grupos, com o exercício que usa halteres.
- "Mudar os equipamentos" rolava a página sem levar o foco; contorno de foco 2,87:1.

**No site todo:**
- O seletor próprio agora anuncia o valor escolhido ("Divisão: Open masculino"), como o `<select>` nativo.
- A borda do seletor ficou mais escura (era 1,51:1).
- `scroll-padding-bottom` foi para 180 px, porque a barra do WhatsApp tem 164 px no iPhone.
- A impressão deixa de mostrar a barra do WhatsApp e o bloco de vídeo, e os rótulos laranja saem em cor legível.

**Testes:** 7 testes novos em `tests/qa-ferramentas.test.ts`, que falhavam antes. O teste antigo do ritmo-limite esperava o valor errado (450 s) e passou a esperar 420 s. Reteste nos dois aparelhos: tudo passou, sem erro de JavaScript.

**Pendente:**
- Não foi possível conferir as cargas no site oficial do Hyrox (bloqueado aqui). O JSON diz "50 m (2 × 25 m)" para os trenós, e o auditor lembra de 4 × 12,5 m no regulamento. Fica para conferir quando o site abrir.
- Uma estação preenchida com "0:00" ainda é tratada como em branco.
- A dica de cada campo da Hyrox ainda é lida duas vezes pelo leitor de tela.

### Rodada 3 — 27/11/2026: academia perto de casa ou do trabalho e buscador Wellhub e TotalPass

Especialistas:
- **QA funcional:** Playwright em desktop. Testou 252 links internos, 88 páginas de agregador e as 35.721 combinações do modo "duas unidades".
- **Mobile e acessibilidade:** Pixel 7 e iPhone 13.
- **Auditor de cálculos e dados:** fez a distância por haversine próprio, conferida com Vincenty; recalculou os grupos; conferiu os preços das 86 entradas de agregador e as coordenadas de uma amostra de fichas.

A conta de distância, os grupos e os preços dos planos estavam certos.

**Erros achados e corrigidos (academia perto de casa ou do trabalho):**
- **Destaque da casa:** a Arena 18, que abre cada grupo por regra, empurrava a 8ª academia mais perto para "E mais N". Agora o destaque entra além das 8 mais perto. Nos textos que afirmam "as mais perto" (resposta direta e perguntas), a ordem é só a da distância.
- **Fechadas no horário:** o resumo dizia que academias tinham ficado de fora por estar fechadas mesmo quando estavam fora da distância. Agora só conta as fechadas que entrariam na lista.
- **Distância máxima:** o resumo mandava "aumente a distância" mesmo já em 5 km. Agora sugere tirar um filtro.
- **Endereço da busca:** com "Minha localização", ou depois de um erro, o endereço ficava com a busca anterior. Agora ele acompanha a tela, sem a coordenada.
- **WhatsApp:** a mensagem perdia o destino quando a origem era a localização.
- **Texto:** "1 academias que funcionam" passou a sair no singular.
- **Acessibilidade:**
  - No erro, o foco ia para um `<select>` escondido. Agora vai para o seletor visível; a correção vale para o site todo.
  - O contorno de foco e a caixa marcada tinham 2,87:1 de contraste.

**Erros achados e corrigidos (Wellhub e TotalPass):**
- **Clique no cartão:** clicar em qualquer parte de um cartão filtrava a lista pela região dele.
- **Qual plano cobre as duas:** a resposta mudava com a ordem das unidades (Sodimac + Estação dava "pendente"; na ordem inversa, "incompatível").
- **"Plano mais baixo":** a pergunta frequente e a resposta direta incluíam a Arena 18 (Gold e TP 4) entre as de plano mais baixo. Agora a lista é por plano.
- **Endereço da página:** com par inválido, o endereço ficava com o par anterior; `?reg=` desconhecido zerava a lista.
- **Mobile e acessibilidade:**
  - "Limpar filtros" fazia o foco sumir.
  - O benefício não respondia às setas.
  - O último chip de região ficava escondido fora da tela.
  - No modo de duas unidades, o nome da unidade aparecia cortado no celular.

**No site todo:**
- A folha do seletor ganhou nome acessível.
- O título dos grupos da folha ganhou contraste (4,25:1 → mais escuro).

**Dados corrigidos:**
- **Templo Jiu Jitsu (Av. Tucunaré, 1498):** a coordenada estava cerca de 600 m adiante, num ponto aproximado da rua. Agora usa a da Bluefit Tamboré, no mesmo Mackenzie Mall.
- **SIX (Av. Copacabana, 325):** usava o ponto da VoiFit, cerca de 290 m dali. Agora usa o da 4Perform, no mesmo endereço.

**Testes:**
- 3 testes novos: a simetria do plano em comum, a mensagem com só o destino e a coerência de preço e plano mínimo de todas as fichas com a tabela oficial.
- O reteste nos dois aparelhos achou um erro introduzido na correção (`RAIOS` não importado no script da página), que foi corrigido. Depois disso, passou sem erro de JavaScript.

**Pendente:**
- ~~Forja e Forth listam "Fisiculturismo" no Wellhub, mas a página dizia "sem musculação".~~ Decidido pelo Renato em 27/11/2026: fisiculturismo conta como musculação. As duas fichas e o filtro foram corrigidos.
- ~~O filtro de CrossFit conta "Cross Fight" e "Cross Funcional".~~ Decidido pelo Renato em 27/11/2026: não são CrossFit e não entram. Filtro corrigido e coberto por teste.
- Com dois pontos e nada no raio, a mensagem só cita a academia mais próxima da origem.

### Rodada 4 — 28/11/2026: academias abertas (domingo e 24h) e diária e aula experimental

Especialistas:
- QA funcional: Playwright com relógio simulado em domingo, madrugada, 23h59, Natal e dia útil.
- Mobile e acessibilidade: Pixel 7 e iPhone 13.
- Auditor de cálculos: um oráculo próprio, conferindo minuto a minuto, comparou os horários e as contas de diária contra mensalidade com os dados das fichas. Também conferiu os feriados de Barueri no portal da prefeitura, decreto 10.264/2025.

O motor de horários e as contas de diária contra mensalidade estavam certos em todos os casos. Nenhuma ficha tem horário impossível.

**Erros achados e corrigidos (academias abertas):**
- O texto "próximo feriado" usava uma data fixa e mostrava 20/11 depois que ela tinha passado. Agora sai da data do build.
- Os atalhos "Antes das 6h", "Depois das 22h" e "24 horas" mostravam um horário que já tinha passado no mesmo dia. Agora pulam para o próximo dia útil.
- `?agora=1` perto da meia-noite voltava para 23h45. Agora vai para 0h do dia seguinte.
- `dur` inválido no link zerava a duração e o erro passava adiante pela URL. Agora volta para 60 min.
- Link com data passada travava o formulário. Agora a data passada vira hoje.
- Feriado municipal aparecia para a região de outro município. Agora só vale para a região certa, ou leva o aviso "só em Barueri".
- Textos corrigidos: "5h às meia-noite" virou "5h à meia-noite" e "Outras 1 abrem" virou "Outra abre".

**Erros achados e corrigidos (diária e aula experimental):**
- A comparação da Ironberg ignorava a matrícula de R$ 120. A causa era o ponto final da frase, lido como casa decimal.
- Os filtros não iam para o endereço. Agora vão região, data, hora, idas e "só preço".
- `?regiao=` inválida deixava o seletor em branco.
- Depois da meia-noite, a data continuava no dia anterior.
- O botão do "mês teste" da BlackSheep dizia "Consultar aula experimental".

**Erros achados e corrigidos (dados e textos do site):**
- **Resumo de horário das fichas:** o resumo, o selo "24 horas" e o "abre no domingo" ignoravam o domingo "a confirmar".
  - A Gaviões aparecia como "24 horas, todos os dias" e a VoiFit com domingo aberto.
  - A correção vale para as fichas, os cartões, a lista de academias, as regiões, o comparador e a busca.
  - Os textos da Gaviões, da VoiFit e dos guias de musculação, funcional e emagrecer foram ajustados.
- **Nota de feriados de Barueri:** passou a incluir Corpus Christi, que também é feriado pelo decreto.

**Acessibilidade:**
- Selo "24h todos os dias" com 2,87:1: o texto ficou escuro.
- Contorno de foco com 2,55 a 2,87:1 nas duas páginas: trocado por uma cor mais escura, mantendo o laranja só no bloco escuro.
- Borda dos campos de data e hora com 2,54:1: escurecida.
- A troca de "Idas no mês" e o filtro do modo teste passaram a ser anunciados.

**Testes:** 6 testes novos (limite de fechamento, feriados, diária contra mensalidade, "à meia-noite" e botão do mês de teste). O reteste nos dois aparelhos passou sem erro de JavaScript.

**Pendente (decisão do Renato):**
- A comparação da Ironberg usa o plano "Recorrência 12 meses" (R$ 599), e o texto o chama de plano mensal. O site da unidade tem também o "Global Mensal R$ 599,99 sem fidelidade". Decidir qual plano usar e qual nome mostrar.
- O "Day Pass" da Ironberg vale até 23h59. Às 23h30, a página mostra "aberta 24 horas" sem avisar desse limite.
- A pergunta "Tem academia com diária em Alphaville?" inclui 3 Smart Fit de Barueri fora de Alphaville.

### Rodada 5 — 03/12/2026: personal externo e presencial ou online

As rotinas de 29/11 a 02/12 não rodaram (a sessão ficou parada); esta rodada cobre a fila uma vez só.

Especialistas: QA funcional (Playwright, desktop: chips, busca, URL, 35 cartões, 96 links internos; formulário, 4 resultados, WhatsApp), mobile e acessibilidade (Pixel 7 e iPhone 13, WCAG 2.2 AA, ~150 focos por página, contraste calculado) e auditor (contagens contra as 68 fichas; 41.472 combinações do teste refeitas em implementação independente, 0 divergências, e 7 casos à mão).

**Erros achados e corrigidos:**
- Personal externo: clicar em qualquer ponto de um cartão filtrava a lista pela região e situação dele e desmarcava os chips (o seletor `[data-reg]` pegava também os cartões). Agora só os botões.
- Personal externo: o link "Consultar a unidade" da Panobianco Barueri Centro saía `tel:+55` (o canal da ficha é um e-mail). Nova função `linkCanal` em `src/lib/personal.ts`: site, `mailto:` ou telefone válido; se não der, mostra o texto sem link.
- Personal externo: a pergunta "Pode treinar com personal na Smart Fit?" dizia que bastava cadastro na unidade; as fichas e as Normas de Utilização (item 4.3) dizem que a rede avalia o pedido e, se autorizar, o profissional se cadastra e assina contrato. Texto corrigido; "cadastro é a regra" virou "o pedido mais comum".
- Presencial ou online: quem nunca treinou (ou tem muita dúvida, dor, quer correção na hora ou não grava vídeo) podia receber "Online combina mais com você", com o resumo "você tem autonomia" e, na mesma tela, o aviso de que sem autonomia o online tende a não ser usado. Agora esse caso vira híbrido, com resumo próprio.
- Presencial ou online: o híbrido por viagem dizia "sua rotina não sustenta horário fixo" para quem respondeu que mantém horário fixo. O resumo agora cita o motivo certo.
- Presencial ou online: o motivo "cobrança, que os dois formatos podem dar" aparecia só na coluna do presencial; agora nas duas.
- Acessibilidade: o anel de foco dos chips era cortado pelo contêiner com rolagem (padding de 6 px compensado por margem negativa); o resultado do teste era lido duas vezes (saiu o `aria-live`, fica o foco com `aria-labelledby`); os textos de ajuda das perguntas de dor e vídeo passaram a ser lidos pelo `aria-describedby` do fieldset.

**Testes novos** (`tests/qa-ferramentas.test.ts`): `linkCanal` com e-mail, telefone, site e texto; resultado não online para quem nunca treinou; híbrido por viagem sem "horário fixo". Os dois testes de lógica falham com o `formatoPersonal.ts` anterior. Total: 134 passando.

**Reteste** (Playwright, Pixel 7): clique no cartão não muda a contagem e mantém os chips; `mailto:` da Panobianco e nenhum `tel:+55`; anel com 6 px livres em volta; o caso "nunca treinei + online" dá híbrido com o resumo novo; sem erro de console. `npm run verificar`: 0 erros, 23 avisos (a base).

**Pendente (decisão do Renato ou fonte):**
- Panobianco aparece como "aceita" sem condições, mas a ficha registra "a rede pede para verificar as regras diretamente na unidade". Reclassificar para "com condições" é decisão editorial.
- Com dor ou muita dúvida, o teste pode dar "os dois formatos" (diferença abaixo de 3 pontos), enquanto a resposta direta da página diz "escolha o presencial se tem dor ou insegurança". Ajustar o peso ou o texto é decisão do Renato.
- Menores, sem correção agora: chips com rolagem escondida (o 2º grupo corta "Aceita com condições" no celular); áreas de toque entre 24 e 35 px (passam o mínimo do AA); a URL não grava os filtros; não há chip de Tamboré (a busca acha).


### Decisões do Renato — 03/12/2026 (pendências das rodadas 4 e 5)

- **Panobianco:** passa a "aceita com condições" nas duas unidades (a rede manda verificar as regras na unidade).
- **Presencial ou online:** quem está começando, tem dor ou muita dúvida na execução e não tem a rotina contra recebe "presencial", não "os dois", como diz a resposta direta da página. Teste em `tests/qa-ferramentas.test.ts`.
- **Ironberg ("veja o melhor com bom senso"):**
  - A comparação diária x mensalidade passa a usar o plano sem fidelidade do site da unidade, "Global Mensal sem fidelidade" (R$ 599,99), que é o equivalente de um mês avulso; o "Recorrência 12 meses" tem compromisso de 12 meses e não é comparável. A ficha lista os dois.
  - O Day Pass ganhou `vale_ate: '23:59'`: se o treino de 1 hora passa da meia-noite, a ferramenta avisa que a diária vence e não conta a academia como opção naquele horário. Teste em `tests/qa-ferramentas.test.ts`.
  - "Tem academia com diária em Alphaville?" lista primeiro Alphaville e Tamboré e, à parte, as 3 Smart Fit de Barueri.

### Rodada 6 — 04/12/2026: qual academia combina com você e comparador

**Especialistas:**
- **QA funcional** (Playwright, Chromium): as 3 regiões, as 15 modalidades, os 6 chips, os planos do Wellhub, nenhum e todos os critérios, valores estranhos na URL; no comparador, 1 a 3 academias, a mesma duas vezes, recarregar com a URL, voltar do navegador, "Copiar link", os botões de ação e as 6 comparações prontas; 96 links do teste e 47 do comparador (todos 200).
- **Mobile e acessibilidade** (Pixel 7 e iPhone 13, axe-core): largura antes e depois do resultado, as 72 opções do seletor uma a uma, a tabela com 3 academias, área de toque, contraste, foco, rótulos e anúncio do resultado.
- **Auditor de cálculos:** dados embutidos x YAML das 71 fichas (campo a campo), 10 casos do teste refeitos à mão a partir dos YAML, 5 casos de horas por semana, ordem e preço dos planos do Wellhub e do TotalPass.

**Erros corrigidos:**
- Comparador, celular: escolher academia de nome longo (31 de 72 no Pixel 7, 43 no iPhone 13) e a comparação pronta Ironberg, Scelta e Fábrica Premium estouravam a página (até 579 px numa tela de 390). Causa: item do grid `.campos` com `min-width:auto`. Correção global `.campos>*{min-width:0}`.
- Comparador, celular: a tabela de 3 academias chegava a 1.057 px porque o nome no cabeçalho não quebrava. Agora quebra, e a coluna do critério fica fixa ao rolar (`table.tab-cmp`).
- Teste: `?quando=%22` (aspas na URL) derrubava o script, o formulário recarregava a página sem resultado. O valor da URL agora é comparado com os valores aceitos, sem entrar no seletor CSS.
- Teste: quem tem Wellhub Platinum ou Diamond não achava o próprio plano (a lista parava no Gold+); Estação, Jaco, Spine Movi e Studio Vitalle nunca passavam no critério. A lista vai até o plano mais alto exigido por alguma ficha.
- Dados: "Loja de suplementos e acessórios" contava como item de acessibilidade (Fábrica Premium). A regra agora pede "acessível", "acessibilidade" ou "cadeira de rodas".
- Dados: horas por semana somavam dia "a confirmar" (Gaviões 168 em vez de 144; Voifit 97 em vez de 93). Também nas páginas de comparação de academias.
- Dados: "Antes das 6h" e "Depois das 22h" olhavam só a segunda-feira (CT Fuinha fecha às 21h30 na terça e na quinta). Agora valem em todos os dias úteis com horário confirmado.
- Dados: valet passa a contar como estacionamento (Fábrica Premium, Six).
- Dados: Diamond+ entrou na ordem dos planos, e plano fora da lista quebra o build em vez de virar "coberto até pelo Starter".
- Textos: "as fichas ainda não têm mensalidade" (teste) e "Mensalidade direta não aparece" (comparador) estavam desatualizados (9 fichas têm mensalidade). A nota do resultado dizia "a ordem é só pelo número de critérios", logo abaixo do destaque da casa. "Estas são as 6 primeiras" com 7 cartões. "a todos os 1 critérios". Mensagem sem critério sem link para o guia.
- Acessibilidade: o resultado do teste tinha `aria-live` e recebia o foco (anúncio duplicado); saiu o `aria-live` e entrou `aria-labelledby`.

**Testes novos** (`tests/qa-ferramentas.test.ts`, funções em `src/lib/fichaPura.ts`): "acessórios" não é acessibilidade; valet é estacionamento; Gaviões com domingo a confirmar dá 144 h; CT Fuinha não "fecha depois das 22h" e SkyFit Romeiros não "abre antes das 6h"; Platinum e Diamond oferecidos e plano desconhecido quebra. Todos falham com a lógica anterior. `npm run verificar`: 141 testes, 0 erros, 0 avisos.

**Reteste** (Playwright): comparação pronta com 412 e 390 px de largura (igual à tela) e coluna fixa; Gaviões no 1º seletor sem estouro; `?quando=%22` sem erro e com resultado; "34 academias atendem ao critério marcado"; seletor do Wellhub até Diamond; Fábrica sem acessibilidade e com estacionamento; Gaviões 144 h; CT Fuinha sem "depois das 22h".

**Decidido pelo Renato em 06/12/2026:** (1) sim, a Arena 18 continua em primeiro no teste mesmo sem a modalidade, com o selo e o ✗ do critério; (2) o comparador não precisa do selo nos seletores; (3) "De madrugada" passa a aceitar academia 24 horas em alguns dias ou em todos, e o resultado diz quais ("Funciona 24 horas (seg a sáb; dom a confirmar)"). Feito no mesmo dia: `dias24h` e `texto24h` em `src/lib/fichaPura.ts`, campo `h24dias`, nota sob a pergunta 3 e teste. Gaviões entra com seg a sáb; Ironberg com todos os dias.

**Era pendente:**
- A Arena 18 aparece em primeiro no teste mesmo quando não oferece a modalidade escolhida (com "0 de 1" e ✗). A regra de 21/11 tira o destaque das listas de modalidade quando ele não oferece a modalidade; vale também para o teste?
- No comparador, a Arena 18 é a primeira opção dos seletores sem o selo de publicidade da casa.
- "De madrugada" exige 24 horas nos 7 dias; a Gaviões (24h de segunda a sábado, domingo a confirmar) fica de fora para quem treina de madrugada em dia útil.

**Menores, sem correção agora:** o teste não grava as respostas na URL e não lê `?wellhub=`; o comparador aceita a mesma academia duas vezes sem aviso; o `aria-live` do comparador relê a tabela inteira; botões pequenos do comparador com 35 a 37 px de altura e chips com 38 px (acima do mínimo AA de 24).

### Rodada 7 — 05/12/2026: checklist de visita e academia perto de...

**Especialistas:**
- **QA funcional** (Playwright, Chromium, 1280 e 390 px): os 27 itens do checklist (clique, teclado, recarregar, limpar, imprimir, compartilhar com e sem permissão, armazenamento adulterado); na perto-de, os 9 pontos, o "Ir para", os links com #, os 3 FAQs; 32 links no checklist e 77 na perto-de (todos 200).
- **Mobile e acessibilidade** (Pixel 7 e iPhone 13, axe-core): largura, área de toque, foco e ordem de Tab, rótulos e fieldset, aria-live, impressão em A4.
- **Auditor de cálculos:** haversine refeito em Python para as 54 distâncias exibidas (todas batem), ordem, corte, horários e domingo contra os YAML, coordenadas dos 9 pontos de referência, fatos e contagem do checklist.

**Erros corrigidos:**
- Perto-de: distância de 975 a 999 m saía "1000 m" (Double Dragon na estação Jardim Belval). Agora "1,0 km".
- Perto-de: domingo "a confirmar" aparecia como "sem domingo" (Gaviões 24h e VoiFit). Agora "domingo a confirmar".
- Perto-de: com dias úteis diferentes, o resumo mostrava só a segunda (Yogar, Boa Forma, WarLab, CT Guerreiros). Agora os dias úteis saem agrupados ("seg e qua 7h às 20h30, ter e qui 6h30 às 19h30, sex fechado").
- Perto-de: 4 fichas com posição aproximada (SIX, Yogar, CT Guerreiros, Double Dragon) apareciam com distância sem aviso, e a nota citava a Fábrica Premium, que não aparece em nenhuma lista. Agora a linha leva "(posição aproximada)" e a nota explica.
- Perto-de: "num raio de 2,5 km" sugeria a lista completa, mas cada ponto tem de 15 a 39 academias no raio e só 6 apareciam. A linha-fina diz "as mais perto", cada ponto informa quantas há no raio e aponta o mapa, e quem empata na distância exibida com a 6ª também entra (no Iguatemi, a Skyfit a 750 m ficava fora e a Smart Fit Sodimac a 750 m entrava).
- Perto-de: a coordenada do Carrefour Hiper Tamboré era cópia da ficha da Smart Fit (TotalPass), apesar de a página citar o OpenStreetMap. Trocada pelo ponto do OpenStreetMap (nó 13895950479, -23.5011499, -46.8355892); a Smart Fit fica a 50 m. Teste novo impede ponto de referência com a coordenada de uma ficha.
- Perto-de: a Arena 18 aparecia sem o selo "Destaque · publicidade da casa". Ganhou o selo e continua na posição pela distância (5ª no 18 do Forte).
- Perto-de: "24 horas · abre no domingo" (redundante) virou "24 horas, todos os dias".
- Checklist: dois pares repetidos (aula experimental e passe de um dia; ventilação na sala e no vestiário). Os repetidos viraram "trancar o plano em caso de viagem ou lesão" e "o que preciso levar de casa"; continuam 27 pontos.
- Checklist: "Compartilhar" falhava calado sem permissão de cópia; agora avisa e mostra o endereço. O aviso some depois de 6 segundos. Armazenamento com `null` derrubava o script.
- Acessibilidade: rótulo "Atalho" dos cartões de ferramenta com contraste 4,25:1 (#C24E00); agora #A84300 (5,37:1), em todas as páginas com o componente.
- Impressão: depois de rolar, a barra do WhatsApp deixava um espaço que criava uma 3ª página em branco. `body{padding-bottom:0}` no print.
- Botões pequenos (`.btn.peq`) com 37 px de altura passam a ter 44 px no site inteiro.

**Testes novos** (`tests/qa-ferramentas.test.ts`, funções em `src/lib/fichaPura.ts`): 1000 m vira 1,0 km; dias úteis agrupados; domingo a confirmar; posição aproximada pela proveniência; página usa as funções e o selo; ponto de referência não copia ficha; checklist com 27 itens distintos e falha de cópia tratada; contraste do atalho, print e altura dos botões. `npm run verificar`: 148 testes, 0 erros, 0 avisos.

**Reteste** (Playwright, Pixel 7): sem `share` e com cópia negada aparece o aviso; armazenamento `null` não derruba (0 de 27); PDF depois de rolar com 2 páginas; botão Limpar com 44 px. Distâncias e textos conferidos no HTML gerado: nenhum "1000 m", 3 "domingo a confirmar", 9 marcas de posição aproximada, 1 selo.

**Menores, sem correção agora:** "Limpar marcações" sem confirmação; o contador do checklist pode ser lido ao abrir a página; a linha-fina e o contador saem na impressão; o iframe do YouTube não tem anel de foco próprio.


### Rodada 8 — 06/12/2026: preços das academias e custo para treinar

**Especialistas:**
- **QA funcional** (Playwright, Chromium): campos de mensalidade, frequência, à vista e extras com valores válidos e inválidos; até 3 cartões; parâmetros da URL (`?a=`, `personal`, `beneficio`, `exemplo`, ids falsos, aspas); escape de HTML; 103 links na página de preços e 36 na calculadora (todos 200).
- **Mobile e acessibilidade** (Pixel 7 e iPhone 13, axe-core): largura antes e depois de usar, ordem de Tab, aria nos campos com erro, regiões ao vivo, tabelas, área de toque.
- **Auditor de cálculos:** faixas, mais barata, lista de Gold, datas e preços conferidos contra os YAML e o `planos-agregadores.json`.

**Erros corrigidos:**
- Preços: a faixa do plano mínimo do Wellhub estava fixa no texto ("R$ 39,99 a R$ 439,99"). Agora sai dos dados: R$ 39,99 a R$ 699,99 (Diamond da Estação Alphaville).
- Preços: a lista "sem preço publicado... só entram a partir do Gold" incluía a BlackSheep, que publica R$ 480. Agora só as academias sem preço.
- Preços: a fonte e a legenda do TotalPass mostravam a data do Wellhub (16/11); a do TotalPass é 17/11/2026.
- Preços: a Arena 18 estava na 43ª linha da tabela sem preço e sem o selo. Agora em 1º, com "Destaque · publicidade da casa".
- Preços: "Em Alphaville, nenhuma academia publica preço abaixo da Smart Fit" não considerava a Bluefit, cujo site anuncia "a partir de R$ 119,90" sem tabela por unidade (fonte já registrada nas 3 fichas). A Bluefit continua fora da comparação, por não ter tabela da unidade, e a página agora diz isso; a frase virou "a de entrada mais barata com tabela publicada".
- Preços: `atualizado` passou para 06/12/2026 (dado corrigido).
- Custo: a faixa "Academia grande ou premium" começava em R$ 289, o plano só de fim de semana da NitroGym. Agora R$ 389,00 a R$ 599,99; o plano continua escolhível na calculadora. O texto "com fidelidade quando a rede exige" era inexato (a faixa inclui planos sem fidelidade) e foi corrigido.
- Custo: o botão "+" da frequência passava de 14 para 15 e mostrava erro. Agora trava no teto (14 por semana, 62 por mês), também nas aulas com personal.
- Custo (acessibilidade): nenhum botão do primeiro passo ("Onde você vai treinar") recebia Tab; agora o primeiro do grupo recebe quando nada está marcado.
- Custo (acessibilidade): a mensagem de erro não estava no `aria-describedby` do campo e tinha `role="alert"` além do anúncio geral (duas leituras). Agora está na descrição e o anúncio é um só.
- Custo (mobile): a tabela "Ver todos os números lado a lado" quebrava valores ao meio ("R$ 240,0 / 0"). Agora rola dentro de uma região com nome, sem quebrar.
- Custo (mobile): nome de academia longo sem espaço estourava a largura (498 px num aparelho de 412). Agora quebra.
- Custo (acessibilidade): na tabela "Planos publicados", o cabeçalho de linha ficava vazio a partir do 2º plano (16 casos no axe). Agora repete o nome para o leitor de tela.

**Testes novos** (`tests/qa-ferramentas.test.ts`, QA8; funções `planoRegular` e `limitePasso` em `src/lib/custo.ts`): faixa sem plano de fim de semana; teto do "+"; faixa do Wellhub calculada, Gold sem quem publica preço, data do TotalPass e selo; Tab no primeiro passo, erro na descrição, tabela sem quebra. Antes das correções o arquivo de testes falhava. `npm run verificar`: 153 testes, 0 erros, 26 avisos (mesma base).

**Menores, sem correção agora:** o estado da URL não guarda plano escolhido, valores nem frequência; `?exemplo=1` acrescenta `personal=1`; um erro na frequência deixa o "Por mês" pendente, mesmo sem depender dela; o aviso "uma opção inclui personal" aparece com a opção pendente; a busca de academia não é combobox; `inputmode` decimal no campo de treinos; botões de 29 a 43 px (acima de 24, abaixo dos 44 ideais); contorno de foco dos campos de valor mais fraco que o do resto do site. Arredondamento de 1 centavo, matrícula desconhecida tratada como zero (NitroGym, BlackSheep) e frases genéricas ("cerca de dez vezes", "estúdios costumam pedir a partir do Gold") ficam para a próxima rodada desta ferramenta.

### Rodada 9 — 07/12/2026: preço de personal e calculadora Hyrox

**Especialistas:**
- **QA funcional** (Playwright, Chromium): campos com valores válidos e inválidos, formatos de tempo, parâmetros da URL, voltar pelo navegador, troca de formato e divisão com o plano na tela, mensagens de erro.
- **Mobile e acessibilidade** (Pixel 7 e iPhone 13, axe-core): foco visível, teclado dos campos, ordem de Tab, regiões ao vivo, área de toque.
- **Auditor de cálculos:** faixas e textos do preço de personal contra `precoPersonal.ts`; corrida, estações, transições e médias do Hyrox contra `hyrox.ts` e `hyrox.json`.

**Erros corrigidos:**
- Preço (acessibilidade): o contorno de foco dos links e do resumo no resultado escuro era #A84300, quase invisível no fundo; agora #FF8A33.
- Preço: perguntas frequentes com "entre R$ X a R$ Y" (agora "vai de R$ X a R$ Y") e com maiúscula depois de ponto e vírgula na lista de taxas das academias.
- Hyrox (mobile): os campos de tempo usavam `inputmode="decimal"`, teclado sem ":"; agora o teclado padrão, que tem os dois-pontos.
- Hyrox (acessibilidade): contorno de foco legível nos botões do resultado escuro.
- Hyrox: com parte das estações preenchida, a leitura dava a média das 8 estações (5:15) em vez da média das que ficaram em branco (5:12). Novo campo `mediaLivres`.
- Hyrox: o erro de ritmo lento dizia "abaixo de 7:00", mas 7:00 é aceito; agora "em até 7:00 por km".
- Hyrox: com transições maiores que a meta, o erro pedia ritmo "0:00" ou negativo; agora diz que as transições não deixam tempo.
- Hyrox: voltar pelo navegador podia restaurar o formato (dupla, revezamento) com a divisão de outro formato; agora o formulário não é restaurado pelo navegador e a lista é ressincronizada ao voltar.
- Hyrox: trocar a divisão depois do cálculo gravava na URL a meta digitada (ainda não calculada); agora grava a do plano que está na tela.
- Hyrox (acessibilidade): erro em transições ou estações com "detalhes" fechado punha o foco num campo escondido; agora abre os detalhes antes.
- `tests/hyrox.test.ts`: um `assert.match` estava dentro de um comentário e não rodava.

**Testes novos** (`tests/qa-ferramentas.test.ts`, QA9): média das estações livres, "em até" no erro de ritmo, contorno de foco e teclado, gramática das perguntas, erro das transições sem "0:00", e a verificação de voltar, URL e detalhes no código da página. Antes das correções falhavam. `npm run verificar`: 159 testes, 0 erros, 26 avisos (mesma base).

**Decisão do Renato (07/12/2026):** as faixas de preço de personal diferiam da referência atual do Personal por Perto (ajustes de 18/11). Ele mandou alinhar com a atual: faixas copiadas da página de lá, Tamboré e Aldeia com faixa própria e total do mês de 2 a 3× igual ao pacote de referência. Teste novo em `tests/preco-personal.test.ts`.

**Menores, sem correção agora:** preço: parâmetros UTM somem ao recalcular e `freq` fica na URL no modo online. Hyrox: meta decimal lida como minutos e "40:00" como horas; estação "0:00" tratada como vazia; parâmetros inválidos ignorados sem aviso; foco no erro ao carregar pela URL; aviso ao vivo verboso; alvos de toque entre 24 e 43 px; tabelas sem legenda; borda dos campos com contraste 2,54:1; "(arredondado)" e "pagos pelo profissional" fixos no texto; conta de 4 contra 4,33 sessões por mês; afirmação sobre condomínio sem fonte. Não conferido: cargas, trenós de 2 × 25 m e regras do Pro (hyrox.com bloqueado neste ambiente).

### Rodada 10 — 08/12/2026: treino no condomínio e academia perto de casa ou do trabalho

**Especialistas:**
- **QA funcional** (Playwright, Chromium): todos os equipamentos, dias, experiência, local e região; seletor próprio; URL com valores inválidos; recarregar, link compartilhado e voltar; geolocalização permitida, fora da região e negada; os 5 raios, as 8 opções de horário e os filtros; 170 links internos, todos 200.
- **Mobile e acessibilidade** (Pixel 7, iPhone 13 e 320 px, axe-core): largura, área de toque, contraste de foco e bordas, ordem de Tab, nomes acessíveis, regiões ao vivo e foco depois de cada ação.
- **Auditor de cálculos:** referência independente. Condomínio: as 65.536 combinações de equipamento, 0 divergências. Caminho: 41 pontos × 41 destinos × 5 raios (8.405 buscas) contra as 115 fichas, 0 divergências. Também conferiu os 41 pontos no OpenStreetMap e os preços citados nos sites.

**Erros corrigidos:**
- As duas ferramentas: mudar um campo depois do resultado deixava resultado, URL e mensagem do WhatsApp com os dados antigos (o botão mandava a lista errada). Agora o resultado acompanha o formulário.
- Caminho: "Aumente a distância para vê-la" aparecia quando a mais próxima ficava além de 5 km (`?a=aldeia-da-serra&r=3`, RK Fit a 5,3 km) e "tire um dos filtros" aparecia sem filtro marcado. Nova função `dicaSemResultado` em `src/lib/caminho.ts`.
- Caminho: um erro depois de uma busca válida deixava a busca antiga na URL e recarregar trazia o resultado de volta. Agora o erro limpa o endereço.
- Caminho: com "Minha localização" e um destino, a URL gravava só `?b=`, que não restaura nada. Agora não grava parâmetros quando a saída é a localização.
- Caminho (acessibilidade): o erro ficava fora da tela quando o foco ia para o campo (no iPhone 13, a 806 px numa tela de 664). Agora aparece logo abaixo do campo culpado, com `aria-invalid` e `aria-describedby`.
- Caminho (mobile): o checkbox "Só academias com musculação" ficava espremido (17,4 × 22 px). Agora 22 × 22.
- Condomínio (acessibilidade): contorno de foco dos botões do resultado com 2,93:1 sobre o fundo escuro. Agora #FF8A33.
- Condomínio: "Como dividir a semana" dizia que, com 2 ou 3 dias, todo grupo aparece mais de uma vez; com 2 dias, agachar, levantar do chão, abdômen e cardio aparecem uma vez. Texto corrigido.
- Condomínio: a resposta direta falava em "cinco grupos de força" (a página usa quatro, com o abdômen à parte).
- Condomínio: o aviso de pernas citava halteres para quem marcou só kettlebell. Agora cita o peso marcado.
- Dado: a Smart Fit Sodimac Alphaville passou a ter Plano Fit a R$ 129,90 (site oficial, 08/12/2026), e o Black está em promoção a R$ 139,90 por 12 meses. A ficha dizia "a partir de R$ 149,90" e "sem Plano Fit". Ficha e 11 páginas corrigidas (rede Smart Fit em Barueri, preços, Tamboré, região, Ironberg ou Smart Fit e quatro guias de personal).

**Testes novos** (`tests/qa-ferramentas.test.ts`, QA10): dica sem resultado nos casos dentro e fora do maior raio, com e sem filtro; URL limpa no erro e com localização; resultado que acompanha o formulário nas duas ferramentas; erro ligado ao campo; checkbox e contorno de foco. Antes das correções falhavam (2 falhas). `npm run verificar`: 162 testes, 0 erros, 162 avisos de auditoria (mesma base do dia). Reteste no navegador (iPhone 13): todos os casos acima passam, sem erro de JavaScript.

**Pendente:**
- ~~Ponto "Aldeia da Serra (praça central)" (-23.4979, -46.9491): no OpenStreetMap é o centro de uma área administrativa, e a busca reversa devolve Avenida dos Lagos, Jardim Belval; dali nenhuma ficha fica a menos de 5 km. Trocar a coordenada pede uma fonte para o ponto (decisão do Renato: qual lugar representa a Aldeia da Serra).~~ Resolvido em 09/12/2026: o Renato indicou o centro comercial na Av. dos Pinheiros; o ponto passou para -23.4955, -46.9648 (Av. dos Pássaros, junto ao cruzamento, conferido na busca reversa do OpenStreetMap) e virou "Aldeia da Serra (centrinho da Av. dos Pinheiros)".
- ~~Ironberg R$ 399: a página de planos é montada por JavaScript e não mostrou preço ao auditor; fica para a próxima conferência da ficha.~~ Resolvido em 09/12/2026: o Renato confirmou R$ 399 por mês no plano anual; a pendência da ficha virou divergência registrada (o site da unidade mostra R$ 399,99).
- Menores: o resultado é anunciado só pelo título (não pelo resumo); link do nome da academia com 22,5 px de altura; "5,0 km" e "3,0 km" com ",0"; em 320 px o seletor "Para onde vai" corta o texto; com "Em casa", o WhatsApp ainda diz "simulador de treino em condomínio"; com localização e destino, o WhatsApp presume "trabalho"; título "Nenhuma academia" quando boxes estão incluídos; feriado municipal não é pulado ao escolher "dia útil"; a resposta direta do caminho cita 7 das 19 academias sem "entre elas"; a pergunta "O que não pode faltar" cita banco regulável sem fonte (pela regra do simulador, o kettlebell empata com os halteres); "Aparelhos de perna" é um item só.

### Rodada 11 — 09/12/2026: buscador Wellhub e TotalPass e academias abertas

**Funcional (Playwright, build local):** 792 combinações de benefício, região, plano e modalidade e 2.268 pares no modo "qual plano cobre as duas", comparados com um cálculo próprio a partir das fichas; 1.248 buscas de horário (13 datas com Natal, 1º de janeiro e domingos, 15 horários com 00:00 e 23:59, 4 durações, 4 regiões); 520 links internos com 200; sem erro de console.
**Mobile e acessibilidade (Pixel 7, iPhone 13 e 320 px):** sem estouro de largura, contraste AA, rótulos, foco visível, `aria-live` nos resultados, teclado de data e hora.
**Cálculos:** 139 entradas de agregador conferidas contra a tabela de planos; contagens e listas do texto refeitas à mão; casos de horário em 23:30, 00:00, faixa que cruza a meia-noite, 24h e feriado.

**Erros achados e corrigidos:**
- Abertas: o campo "Chego às" tinha `step="900"` e o navegador barrava 18:10 ou 23:59. Agora aceita qualquer minuto.
- Abertas: `?regiao=barueri` sem data mostrava a lista de domingo de todas as regiões, e trocar a região não refazia a busca. Agora a região da URL filtra e a troca refaz o resultado.
- Abertas: "Seu treino termina às meia-noite" e "das 23h às meia-noite". Nova função `asHora` ("à meia-noite").
- Abertas: depois de um botão de ajuste ("Chegar 1 hora antes"), o foco caía no `body`; agora vai para o resumo do resultado.
- Abertas: a FAQ de 24 horas repetia o nome da Gaviões; a lista "fecham depois das 22h" mostrava a Panobianco como "meia-noite" sem dizer que na sexta fecha às 23h.
- Wellhub e TotalPass: a página dava "16 de novembro" para a tabela do TotalPass, conferida em 17/11.
- Wellhub e TotalPass: unidade sem lista de atividades aparecia como "não lista yoga" no modo plano e "a confirmar" no modo par. Agora fica a confirmar nos dois.
- Dado: a Unika CF estava como Silver no Wellhub, mas a própria ficha registra que o CrossFit, única atividade dela, só aparece a partir do Gold. Ficha, guia de Bethaville e guia de CrossFit corrigidos.

**Testes novos** (`tests/qa-ferramentas.test.ts`, QA11): `asHora`, plano mínimo nunca abaixo do plano citado na nota da ficha (varre todas as fichas), data própria do TotalPass, foco no resumo, hora livre, região da URL e "a confirmar" sem lista. Antes das correções falhavam (3 falhas, mais 1 depois do QA funcional). `npm run verificar`: 0 erros, 161 avisos (mesma base do dia). Reteste no navegador: todos os casos passam, sem erro de JavaScript.

**Pendente:**
- MaxFit: a terça está como 07:00-12:00 e 12:00-22:00 e os outros dias úteis como 14:00-22:00; parece erro na ficha, mas corrigir pede conferir na fonte (Wellhub) na próxima revisão da ficha.
- Liffe Pilates e Voll Pilates: o agregador marca `musculacao: true`, mas a ficha não lista musculação; conferir na página do Wellhub.
- Fábrica Premium (Santana de Parnaíba) entra na lista "domingo em Alphaville e Tamboré" do texto; os filtros já a excluem.
- Menores: "Chegar 1 hora antes" com 00:00 não muda nada; `?atalho=` inválido deixa a data vazia; o modo par apaga da URL o estado do modo plano; voltar do navegador sai da página (as duas usam `replaceState`); chips de região com 35 px de altura; a barra do WhatsApp cobre os ajustes a 320 px; "Atualizado em 17/11/2026" na página de benefícios, com fichas conferidas depois.



### Rodada 12 — 10/12/2026: diária e aula experimental e academias que aceitam personal externo

**Funcional (Playwright, build local):** cerca de 95 verificações na diária (região, "só com preço", idas 1/4/8/12, 10 cenários de data e hora com domingo, feriado, 23h30 e 5h, modos, WhatsApp, 15 URLs válidas e inválidas, teclado do seletor) e 116 na de personal (20 combinações de região e situação, 17 buscas, 8 URLs, 10 cartões contra o YAML); 59 e 133 links internos com 200; sem erro de console.
**Mobile e acessibilidade (Pixel 7, iPhone 13 e 320 px):** sem rolagem lateral, contraste de texto AA (menor 4,71:1), foco visível, nomes acessíveis, `aria-live` nos resultados, barra do WhatsApp sem cobrir o fim da página.
**Cálculos e fontes:** 9 casos refeitos na diária (Ironberg 4 e 8 idas, empate em 5; NitroGym 4 e 8 idas, empate em 7; Smart Fit sem comparação; preço confirmado; regiões; 23h30, domingo 22h e Natal) e 6 na de personal (53 / 13 / 0 / 0 / 40, redes, ordem, filtros, taxas, datas). NitroGym, Ironberg (Day Pass), CrossFit Barueri, G13, BlackSheep, Scelta, SIX, Tecfit, Smart Fit (Normas 4.3), Bluefit e Panobianco conferidos na fonte.

**Erros achados e corrigidos:**
- Personal: busca e filtros não iam para a URL (voltar de uma ficha perdia tudo) e `?st=` não era lido. Agora `q`, `reg` e `st` ficam na URL e são lidos ao abrir; espaço duplo na busca não zera mais o resultado.
- Diária: o filtro "Só musculação" não ia para a URL (`mod`); data inexistente na URL (`2027-02-30`) deixava o campo vazio; data passada digitada era aceita. Nova função `dataValidaFutura`.
- Diária: empate entre diárias e mensalidade dizia "o plano mensal sai mais em conta" (latente); agora diz que custam o mesmo.
- Diária: a mensagem do WhatsApp afirmava "Quero treinar na Smart Fit/Ironberg/Bluefit/Panobianco", como se o Montinho atendesse lá. Agora só a Arena 18 (`montinho_atende`) leva a mensagem direta; nas demais, pergunta "Você consegue me atender lá?".
- Diária: "7 dias depois da compra" (FAQ e ficha da Ironberg) virou "7 dias, contando o dia da compra", como diz o site da unidade.
- Diária: a Fábrica Premium era descrita só como visita; o site tem "Agendar visita" e "Agendar aula", pelo WhatsApp. Texto e regra da ficha ajustados.
- Diária: o resumo "0 em academia aberta" às 23h30 contradizia o cartão da Ironberg (aberta 24h, diária vence); agora diz quantas "valem nesse horário".
- Acessibilidade: o aviso do filtro de modalidade ficava dentro de uma seção escondida e nunca era lido; a busca de personal tinha borda de 1,35:1 e rótulo só no placeholder (agora borda #6B7280 e rótulo visível); `scroll-padding-bottom` subiu para 210 px, para o foco não ficar sob a barra do WhatsApp a 320 px; palavra longa no cartão da Tecfit quebra.
- Docs: `docs/acesso-avulso.md` com HYROX na BlackSheep, Smart Fit Estrada das Pitas e nota da On Force.

**Testes novos** (`tests/qa-ferramentas.test.ts`, QA12, 5 testes): falhavam antes das correções (4 de 4 na primeira leva, mais 1 depois do QA de mobile). `npm run verificar`: 0 erros, 161 avisos (mesma base). Reteste no navegador (iPhone 13): URL e voltar na de personal, `?st=`, `mod` com recarga, data inválida volta para hoje, mensagens do WhatsApp; sem erro de JavaScript.

**Pendente (depende de fonte ou de decisão do Renato):**
- Ironberg: a URL citada (`ironberg.com.br/planos.html`) agora redireciona para a lista de unidades. A matrícula de R$ 120 (usada na comparação) e a política de personal (R$ 1.000/mês) ficaram sem página pública que as mostre; o site da unidade traz a matrícula do Global Mensal como nula. Precisa confirmar com a unidade ou com o Renato antes de manter ou tirar.
- Smart Fit: duas condições de personal (só alunos matriculados; carência de ex-funcionários) vêm do formulário do Contrato Personal, sem URL na ficha; a central de ajuda (diária, aula experimental) está atrás do Cloudflare, bloqueada aqui. As 6 fichas não têm canal de consulta.
- Arena 18: aula grátis e taxa de R$ 400 só pela informação do Montinho (sem página pública).
- Menores: chips de 35 px e links de ação de 32 px (acima de 24, abaixo de 44); a fileira de situação rola de lado sem indicar; chips "Aceita (0)" e "Não aceita (0)" só levam à lista vazia; o resumo de personal chama de "confirmada" a aceitação das 2 Panobianco, cuja condição é "verificar na unidade"; `replaceState` faz o voltar sair da página (padrão do site).
- **Resolvido em 10/12/2026:** o Renato confirmou a matrícula de R$ 120 e a taxa de personal de R$ 1.000 por mês da Ironberg Alphaville. A ficha passou a citar a confirmação dele e o site da unidade; o link morto da página de planos da rede saiu das fontes da ficha e de dois guias.


### Rodada 13 — 11/12/2026: personal presencial ou online e qual academia combina com você

**Funcional (Playwright, build local):** cerca de 83 mil verificações: as 41.472 combinações do presencial ou online e 40.960 envios do qual academia (região, modalidade, horários, necessidades e Wellhub), comparados com um cálculo independente; seletor, chips, busca da lista, URLs de preenchimento, voltar do navegador, 173 links internos (todos 200), console sem erro.
**Mobile e acessibilidade (Pixel 7, iPhone 13 e 320 px):** sem rolagem lateral, contraste de texto AA, foco visível e ordem do Tab, nomes acessíveis (legend em todos os grupos), seletor pelo teclado, área de toque.
**Cálculos e fontes:** 10 casos refeitos no presencial ou online e 8 no qual academia; as 41.472 combinações refeitas por implementação independente (0 diferenças); as marcações das 122 fichas recalculadas do YAML (0 diferenças); Arena 18, Bluefit Tamboré, SkyFit, Gaviões, Ironberg, Panobianco e a tabela do Wellhub conferidas na fonte.

**Erros achados e corrigidos:**
- Presencial ou online: quem estava começando (menos de 6 meses) com a rotina contra nunca recebia o híbrido (720 combinações davam presencial ou online), contra a regra do doc. Agora "começando" conta como necessidade de presença.
- Presencial ou online: quem diz que não treina sozinho, sem a rotina contra, recebia "os dois podem funcionar… decida pelo bolso", ao lado do aviso de que o valor não entrou na conta (369 combinações). Agora é presencial, como diz a resposta direta da página.
- Presencial ou online: o aviso do valor dizia "sem autonomia para treinar sozinho" a quem marcou "Treino bem sozinho"; agora cita experiência, execução ou presença. O texto "Como o teste chega ao resultado" e "E o modelo híbrido?" passou a explicar o híbrido sem conflito de rotina. "fica entre R$ 110 a R$ 550" virou "na faixa de".
- Presencial ou online: pergunta sem resposta mostrava o erro só perto do botão, fora da tela, sem marca na pergunta; agora a pergunta ganha borda vermelha, a frase "Falta responder esta pergunta" e `aria-invalid`. Borda das opções de #9AA3B2 (2,54:1) para #6B7280.
- Qual academia: o Wellhub Diamond+ (R$ 779,99, conferido na página da Estação Alphaville no Wellhub em 11/12) não aparecia; o teste agora oferece todos os planos, e a tabela ganhou o Diamond+. `?wellhub=` passou a ser lido e as respostas ficam na URL.
- Qual academia: com mais de 6 empatadas sem atender a tudo, o resumo não dizia que a lista era cortada; agora diz quantas empatam e com quantos critérios. "1 de 1 critérios" virou "1 de 1 critério".
- Chips do site (`.chip span`): borda de #D9D2C2 (1,48:1) para #8A8272 (3,74:1).
- Ficha da 24h Premium dizia que o Gold+ era o plano mais alto exigido no guia; há fichas com Platinum e Diamond.

**Testes novos** (`tests/qa-ferramentas.test.ts`, QA13, 6 testes): falhavam antes das correções (os 3 primeiros com o código antigo; os de "não treina sozinho" e Diamond+ conferidos com a função antiga, que dava "ambos" e não oferecia o plano). `npm run verificar`: 0 erros.

**Pendente (depende de decisão do Renato ou de fonte):**
- "Estacionamento informado" conta "Estacionamento acessível" (CT Challenge School e WarLab só têm esse item no Wellhub). Manter ou exigir "Estacionamento"?
- Regra de 03/12 ("começando, dor ou muita dúvida, sem rotina contra → presencial") só vale quando a diferença de pontos é menor que 3; com o resto apontando forte para o online, o resultado é híbrido. Aceitar ou forçar presencial?
- Arena 18 aparece sempre em primeiro, mesmo com 0 critérios (identificada como destaque da casa).
- Starter+ (R$ 58,99, citado pelo auditor) não foi visto na página conferida; não entrou na tabela.
- Menores: barra do WhatsApp ocupa até 29% da tela em 320 px; chips com 38 px de altura; iframe do vídeo sem contorno de foco; presencial ou online sem estado na URL; link de preço do híbrido por viagem usa `formato=condominio`.


### Rodada 14 — 12/12/2026: comparador de academias e checklist de visita

**Funcional (Playwright, build local):** seletor (busca sem acento, teclado, toque), nenhuma, uma, duas e três academias, a mesma academia repetida, trocar e remover, URL (recarregar, voltar, ids inválidos, XSS no parâmetro), copiar link, 6 comparações prontas, 44 links internos (200), impressão; checklist com 27 itens, marcar pelo texto e pelo teclado, localStorage corrompido ou bloqueado, imprimir, compartilhar, 26 links. As 13 linhas da tabela recalculadas em Python para as 123 fichas: 0 diferenças.
**Mobile e acessibilidade (Pixel 7, iPhone 13 e 320 px):** sem estouro da página, áreas de toque, contraste de texto AA, bordas e foco, nomes acessíveis (caption, scope, fieldset e legend), aria-live, impressão em A4 e A5.
**Cálculos e fontes:** 10 casos refeitos à mão (24 horas, dia a confirmar, horário partido, estúdio, com e sem mensalidade); recálculo independente das 123 fichas (0 divergências); Gaviões, 24h Premium, NitroGym, Ironberg, BlackSheep e as tabelas do Wellhub e do TotalPass conferidas na fonte em 12/12.

**Erros achados e corrigidos:**
- Comparador: domingo "a confirmar" (Gaviões, VoiFit) aparecia como "Não listado"; agora "A confirmar", e as horas por semana avisam "(sem o dia a confirmar)".
- Comparador: a Arena 18 vinha em primeiro sem marcação; agora a opção diz "(destaque da casa)" e a coluna leva o selo "Destaque · publicidade da casa".
- Comparador: a mesma academia em dois campos dizia "Escolha pelo menos duas academias" e a repetição ia para a URL e para o link copiado; agora há aviso e a URL guarda só academias diferentes. "Link copiado" some quando a comparação muda.
- Comparador a 320 px: a coluna fixa ocupava 56% da área e nenhuma academia cabia inteira; agora 120 px contra 140 de cada academia. Dica "Arraste a tabela para o lado" quando a tabela rola; `scroll-padding-left` para o foco não ficar atrás da coluna fixa; aria-live só num resumo curto ("Comparando…"), não na tabela inteira.
- Impressão: tabela sem corte (`.rolagem` sem rolagem no papel), cabeçalho preto sobre branco (antes 2,67:1) e grupos do checklist sem quebra no meio.
- Gaviões: o endereço da ficha (Av. Juruá) contradizia o FAQ e o site oficial (Rua Juruá); a ficha segue o site oficial, com divergência registrada (Wellhub e TotalPass escrevem Av.). FAQ citava conferência em 22/11 sem registro, e o telefone vinha "segundo a ficha do guia"; agora tem proveniência do Wellhub (12/12).
- CTA padrão dos guias dizia que o Montinho "atende em academias e condomínios"; agora diz casa, condomínio e Arena 18, e outras academias "dependendo das regras do local".

**Testes novos** (`tests/qa-ferramentas.test.ts`, QA14, 5 testes): conferido que o código anterior não tinha `domingoTxt`, o selo de destaque, a URL sem repetida, a ressalva do CTA nem as regras de impressão. `npm run verificar`: 0 erros.

**Pendente (decisão do Renato):**
- Horas por semana arredondam meia hora para cima (BlackSheep 76,5 → 77) sem "cerca de".
- Acessibilidade não conta "Elevador" nem "Cães de serviço são permitidos".
- Panobianco Barueri Centro aparece com o preço da rede (com aviso na ficha), embora o texto diga que a mensalidade aparece "só quando a academia publica".
- FAQ "academia mais cara" na ficha da Gaviões não considera o box BlackSheep (R$ 480).
- Menores: "Cabem no mesmo plano?" leva só as 2 primeiras academias; "Limpar marcações" do checklist sem confirmação; marcações salvas pela posição do item; MaxFit com terça em duas faixas seguidas (7h às 12h e 12h às 22h); barra do WhatsApp e botão de fechar de 36 px; iframe do vídeo sem contorno de foco.

### Rodada 15 — 13/12/2026: academia perto de... e preços das academias

**Funcional (Playwright, build local, 390 px):** 156 links internos únicos (todos 200), "Pular para o conteúdo", os 9 "Ir para" com hash e recarregar no hash, perguntas frequentes (3 e 9), menu, consentimento de cookies, barra do WhatsApp, busca global (vazio, sem resultado, `<script>`, 300 caracteres, teclado), console e rede (sem erro); ordem das duas tabelas de preços e coerência entre perto-de e preços.
**Mobile e acessibilidade (Pixel 7 e iPhone 13):** sem estouro de largura, contraste (selo 6,18:1, legenda 6,28:1, cabeçalho 15,31:1, foco 3,88:1), foco visível, nomes acessíveis, tabelas com caption e scope, headings sem pular nível, áreas de toque (WCAG 2.5.8).
**Cálculos e fontes:** distâncias refeitas por haversine e equiretangular em mais de 60 pares dos 9 pontos (todas batem, com raio, corte em 6 e empate); preços: menor e maior, box, filtro de aula e diária (BlackSheep, NitroGym), ordem com empate, faixa do Wellhub, contagens e Bodytech em Silver+ (R$ 199,99) conferidos contra as fichas e `planos-agregadores.json`.

**Erros achados e corrigidos:**
- Preços: "Em todas, o Plano Black custa R$ 159,90" era falso (Sodimac R$ 139,90 em promoção de 12 meses); o texto agora sai das fichas (`precoPlanoRede`).
- Preços: "adesão de R$ 29,90 em Barueri e de R$ 9,90 na Sodimac" era falso (Sodimac e Estrada das Pitas sem adesão; R$ 9,90 não está em ficha nenhuma); agora sai das fichas, agrupado (`adesaoPlanoRede`).
- Preços: a faixa de Alphaville dizia "em planos com fidelidade", mas o Plano Blue da Bluefit Tamboré não tem; e "a mais barata é a Bluefit Tamboré" ignorava o empate com as Smart Fit Carrefour e Sodimac (R$ 129,90). Agora cita as empatadas (`empatadasNoMenor`) e não afirma fidelidade para todas.
- Preços: "cerca de dez vezes o preço das academias mais caras" só valia contra o plano de entrada; agora diz "dez vezes o plano de entrada e mais de seis vezes o plano mensal". A comparação "mais caras" passou a dizer "academias de musculação" (o box BlackSheep, R$ 480, fica fora).
- Preços: a legenda da tabela sem preço dava a data da tabela de planos como data de conferência de cada plano mínimo; agora diz que o plano mínimo vale na data da ficha.
- "Leia também" repetia "Academias abertas aos domingos e 24h" (duas constantes com a mesma URL em `artigos.ts`); o componente agora tira URLs repetidas, em todas as páginas.
- Celular: dica "Arraste a tabela para o lado" antes das duas tabelas de preços (o preço ficava fora da tela), legenda "Abra a ficha" no lugar de "Clique", e os links "Ir para" da perto-de com área de toque maior (cerca de 51 px de altura).

**Testes novos** (`tests/qa-ferramentas.test.ts`, QA15, 4 testes, com `src/lib/precos.ts`): falhariam antes (a lib não existia e os textos fixos estavam no código). Resultado: 186 testes passam; `npm run verificar` com 0 erros, 159 avisos.

**Não mudado (regra já decidida):** na perto-de, a Arena 18 aparece com o selo, mas na posição da distância (6ª no 18 do Forte), como decidido na rodada 7: a lista é "as mais perto".

**Pendente (decisão do Renato ou dado):**
- Gaviões conta como "horário publicado de 24 horas" na pergunta de preços, com domingo "a confirmar" na ficha (a perto-de mostra "domingo a confirmar").
- Perto-de não mostra o sábado no resumo de horário.
- NitroGym: plano "Anual (duas unidades)" com "Vale para: Esta unidade" na tabela.
- "com fidelidade" ainda fixo na frase da mais barata (certo hoje: Panobianco, Plano Orange).
- Ironberg tem também o Global Mensal a R$ 599,99, acima do recorrente de R$ 599 citado.
- Ponto do 18 do Forte (OpenStreetMap) a cerca de 217 m do endereço: SIX e 4Perform aparecem "a 200 m" do próprio prédio.
- Preços da Panobianco e de três Smart Fit de Barueri conferidos em 13/11: fazem 30 dias hoje; reconferir no site oficial.

### Rodada 16 — 14/12/2026: calculadora de custo e calculadora de preço de personal

**Funcional (Playwright, preview local):** custo com os 3 tipos de local, busca (vazia, acento, HTML injetado, Enter), as 3 formas de pagar, 25 casos de valor em dinheiro, frequência e botões −/+, os chips de custo extra, comparação de até 3 opções com os 4 critérios, teclado, URL (ids inválidos, `exemplo`, `beneficio`, `__proto__`), 360 px; preço com as 100 combinações local × formato × frequência (todas batem com as tabelas da página), URL inválida e XSS. Sem erro de JavaScript; 70 links internos com 200.
**Mobile e acessibilidade (Pixel 7, iPhone 13, 320 px):** estouro, área de toque, `inputmode`, contraste, foco e ordem do Tab, setas nos rádios, nomes acessíveis, erros ligados ao campo, `aria-live`, headings.
**Cálculos e fontes:** fórmulas de custo (mensal, à vista, por ida, 1º mês, ano), faixas de personal contra `preco-personal.json`, e os preços das fichas usados pelas calculadoras, reconferidos nos sites oficiais em 14/12.

**Erros achados e corrigidos:**
- Preço de personal: o cartão de 2× e 3× dizia "cerca de 13 sessões", mas o pacote é o mesmo para 2 e 3× e sai da aula × 11 (decisão de 07/12). O cartão, a resposta direta e a pergunta de 3× agora dizem "pacote de referência… base de 11 sessões". Guias de iniciantes e de domicílio em Santana de Parnaíba alinhados.
- Custo: "O guia não publica preço de personal" (pergunta frequente e bloco do Montinho) contradizia a calculadora de preço; agora aponta para ela.
- Custo: a faixa "baixo custo" não incluía a Bluefit e mostrava o nome da unidade, não da rede; agora inclui `bluefit-` e usa a rede.
- Fichas com preço vencido (30 dias): Smart Fit Centro e Av. Zélia com Black a R$ 139,90 por 12 meses (promoção, depois R$ 159,90) e adesão grátis; Parque Shopping com Black R$ 159,90 sem adesão; Plano Smart sumiu das três páginas. Panobianco Platinum foi de R$ 139,90 para R$ 154,90 (Orange R$ 119,90 em promoção "prorrogada até 14/12"). NitroGym sem mudança (data atualizada). Os textos fixos de 9 páginas que citavam os valores antigos foram corrigidos.
- Preços das academias: quando o maior grupo do Plano Black era o da promoção, a nota "(promoção; depois, R$ 159,90)" sumia e as unidades viravam "3 unidades"; `precoPlanoRede` agora nomeia as unidades e a promoção em todos os grupos.
- Custo, analytics: a origem virava "direta" para `artigo`, `preco-personal`, `hyrox` e outras; agora aceita qualquer origem curta em minúsculas.
- Custo, analytics: `?exemplo=1` disparava `calculadora_simulacao` e `calculadora_comparacao` sem ação do visitante; agora só depois da primeira mudança.
- Custo, celular: a 320 px o número do contador ficava com 8 a 22 px (sumia em "aulas com personal"); abaixo de 375 px os pares de campos passam a uma coluna (contador com 160 px).
- Custo: borda dos campos com 1,35:1 (WCAG 1.4.11); agora #8A8170, 3,85:1. "Ver todos os números lado a lado" com 17 px de altura; agora com padding.
- Preço: a seção inteira de resultado era `aria-live` (cerca de 600 caracteres relidos a cada toque); agora um resumo curto em `.so-leitor`, e a lista de dicas não é refeita quando não muda. No formato "Na academia", "calculadora de custo" virou link.

**Testes novos** (`tests/qa-ferramentas.test.ts`, QA16, 3 testes; 2 testes da QA15 atualizados para os preços de 14/12). Resultado: 189 testes passam; `npm run verificar` com 0 erros, 159 avisos.

**Pendente (decisão do Renato ou dado):**
- Arena 18 não aparece na lista inicial da calculadora de custo (só as 13 com preço publicado; ela aparece primeiro ao digitar). Fixar no topo com o selo?
- Recarregar a calculadora de custo perde frequência, valores e cartões manuais (a URL guarda só ids, personal, benefício e exemplo).
- Menores: valor em formato americano ("1,234.56") aceito sem aviso; plano continua marcado depois de editar o valor; matrícula aparece "→ R$ 0,00/mês" no detalhe; no modo benefício a pendência diz "Mensalidade"; aula avulsa e por aula no pacote com a mesma faixa em `preco-personal.json` (conferir o dado); alvos de toque entre 29 e 43 px (acima do mínimo de 24 px).
- Estrada das Pitas, Carrefour e Sodimac: preços não reconferidos nesta rodada.

### Rodada 17 — 15/12/2026: calculadora Hyrox e treino na academia do condomínio

**Funcional (Playwright, preview local):** Hyrox com 75 combinações de meta, ritmo, transições e estações (vazio, 0, negativo, vírgula e ponto, texto, gigante, limites, formatos livres), formatos, seletor próprio por teclado, atalhos de meta, copiar (com e sem permissão), imprimir, URL (categoria inválida, XSS, recarregar, voltar) e 43 links; condomínio com 22 estados de URL, seletores próprios, mudar equipamentos, imprimir, recarregar e voltar, e 38 links (24 combinações de local × região). Links todos 200; sem NaN nem XSS.
**Mobile e acessibilidade (Pixel 7, iPhone 13 emulado, 320 px, axe-core):** estouro, toque, teclado, contraste de texto e bordas, foco e ordem do Tab, setas nos rádios, nomes e descrições acessíveis, erros ligados ao campo, regiões ao vivo, títulos, barra do WhatsApp.
**Cálculos e fontes:** 14 casos da Hyrox refeitos à mão e lidos na página (tabela, relógio, %, URL, WhatsApp); condomínio com 8 casos e varredura das 65.536 combinações de equipamento contra uma referência independente: 0 divergências. Cargas da Hyrox batem com `hyrox.json`; o site oficial segue bloqueado.

**Erros achados e corrigidos:**
- Hyrox: depois de um erro, trocar a categoria anunciava "Plano atualizado" com o plano escondido e devolvia o plano antigo à URL. Agora o erro zera o plano e a URL fica só com a categoria.
- Hyrox: estação e transições sem teto (estação de 99999 s dava plano de 1667h; transições gigantes davam "16666666666666666000h"). Agora no máximo 30 minutos por estação e 30 minutos de transições somadas; o erro das estações vai para a estação preenchida, não para a meta.
- Condomínio: `?dias="` quebrava o script (seletor CSS inválido) e nada era calculado; agora só 2 a 5 dias entram.
- Hyrox, celular: a mensagem de erro ficava no fim do formulário, fora da tela ou atrás da barra do WhatsApp (0 px visíveis no iPhone 13); agora vai para logo abaixo do campo culpado e a tela centraliza o campo (296–411 px numa tela de 664). Campo com erro ganha borda vermelha.
- Hyrox: depois de erro e acerto, o campo seguia `aria-invalid` e ligado ao texto do erro escondido; agora o envio limpa os dois.
- Hyrox: a lista inteira de cargas era região ao vivo (cerca de 420 caracteres por troca de categoria); agora anuncia só "Cargas: categoria". A dica de cada campo era lida duas vezes (dentro do rótulo e no `aria-describedby`); ficou só no rótulo. `aria-label` da div de atalhos ganhou `role="group"`.
- Condomínio: mudar um equipamento com o resultado na tela trocava o veredito sem anúncio (WCAG 4.1.3); agora um resumo curto é anunciado.
- Site inteiro: borda dos campos de texto, busca e seletores nativos com 1,51:1 (WCAG 1.4.11); agora #8A8170, 3,85:1.
- Condomínio, textos: a pergunta "Treino em casa sem equipamento" dizia que puxar só dá com elástico, fita, barra fixa ou halteres (a ferramenta também usa kettlebell, polia e barra); "O que não pode faltar" punha banco e polia no topo, contra a regra do simulador (halteres e kettlebell); o veredito "adaptado" falava em elástico sem o elástico marcado.

**Testes novos** (`tests/qa-ferramentas.test.ts`, QA17, 5 testes; 2 testes antigos ajustados à nova forma do código). Resultado: 194 testes passam; `npm run verificar` com 0 erros, 159 avisos.

**Pendente (decisão do Renato ou dado):**
- Hyrox: o plano aceita 30 s por estação (inclui SkiErg e remo de 1.000 m), e o erro de ritmo manda "até 7:00" com base nesse piso. Subir o mínimo por estação ou só avisar?
- Hyrox: "50 m (2 × 25 m)" nos trenós, cargas e regras das categorias seguem sem conferência (hyrox.com e regulamentos bloqueados).
- Condomínio: afirmações editoriais sem fonte ("as pernas aguentam mais peso", "quem decide é o condomínio pelo regimento").
- Menores: ritmo "6.50" vale 6:50 e "6.5" vale 6:30; borda das opções não marcadas com 2,54:1 (o texto identifica o controle); a 320 px o seletor "Onde" corta "Na academia do condomínio" e a tabela do plano rola 6 px; grupos de equipamentos sem rótulo ligado; WhatsApp com "simulador de treino em condomínio" no modo "Em casa". O número do WhatsApp está presente no site no ar (sem número só no build local).

### Rodada 18 — 16/12/2026: academia perto de casa ou do trabalho e buscador Wellhub e TotalPass

**Especialistas:**
- **QA funcional** (Playwright, build local): no caminho, os 5 raios com os filtros, 10 casos de horário com relógio fixo (véspera de Natal, fim de semana, 23h30, 3h, virada do ano), 13 links compartilhados válidos e inválidos, localização permitida, fora da região e negada, WhatsApp em 6 estados e 108 links internos. No buscador, 468 combinações do modo plano e 40 pares do modo "qual plano cobre as duas", comparados com conta própria; 17 URLs; 426 links internos. Sem erro de JS.
- **Mobile e acessibilidade** (Pixel 7, iPhone 13 e 320 px, axe-core 4.14): largura, texto cortado nos seletores, área de toque, contraste de texto, borda e foco, ordem de Tab, nomes acessíveis, regiões ao vivo e foco depois de cada ação.
- **Auditor de cálculos:** 9 casos do caminho refeitos com haversine próprio (0 divergências; tabela estática de 41 pontos igual), 10 pares e 5 filtros do buscador refeitos à mão, preços dos planos contra o JSON, e as páginas de parceiro do Wellhub (115) e do TotalPass lidas de novo.

**Erros corrigidos:**
- Caminho: sem resultado com dois pontos, a dica olhava só o ponto de saída ("Mesmo na maior distância, ela fica de fora", com a Ironberg a 450 m do destino). Nova `maisPertoRota` em `src/lib/caminho.ts`, que olha saída, destino e desvio.
- Caminho (acessibilidade): a busca refeita ao mudar um campo não era anunciada; agora `#cm-anuncio` (`aria-live`) diz a contagem nova. O erro antigo e o `aria-invalid` ficavam na tela depois de corrigido o campo; agora somem na mudança.
- Seletor do site (todas as páginas): o valor era cortado com reticências e sumia o bairro que separa unidades da mesma rede (54 de 123 opções cortadas no Pixel 7 no modo par). Agora quebra em até 3 linhas. Resolve também o pendente "seletor corta texto a 320 px" da rodada 10.
- Buscador: link do comparador com academia sem benefício (Fábrica Premium) deixava o seletor em branco, sem explicação. Agora o seletor mostra "Escolha" e a página diz que a academia não aparece no Wellhub nem no TotalPass.
- Buscador: `?mod=__proto__` ou `constructor` quebrava a página (erro de JS). Agora usa `Object.hasOwn`.
- Buscador: unidade que o Wellhub lista com musculação, mas o guia classifica como estúdio ou box (UP Physio, BlackSheep, CT Thunderfit), aparecia como "sem musculação na lista do benefício". Agora a página diz que o benefício cita musculação e o guia não conta o lugar como academia de musculação.
- Buscador (acessibilidade): cartão do modo par pulava de h2 para h4 (agora h3); cabeçalho de linha vazio na tabela de planos (agora célula comum).
- Dados (páginas do TotalPass, 16/12/2026): Smart Fit Barueri Centro e SkyFit Estrada dos Romeiros passaram do TP 1+ (R$ 89,90) para o TP 2 (R$ 119,90); Essência Prem, do TP 4 para o TP 3 (R$ 199,90); Pilates Leoene Amorim aceita do TP 4 ao TP 7 (a ficha listava só TP 4 e TP 5, e sumia dos filtros TP 5+ a TP 7). Fichas e 8 textos corrigidos (bike, yoga, Centro de Barueri, Engenho Novo, Cruz Preta, personal na Smart Fit Centro, personal para executivos em Barueri, Panobianco, Bluefit ou Gaviões). BlackSheep e CT Thunderfit: lista de atividades do Wellhub atualizada, com divergência registrada.

**Testes novos** (`tests/qa-ferramentas.test.ts`, QA18): `maisPertoRota` com dois pontos e com um; `listaMasNaoConta` e o motivo do par; `Object.hasOwn`, aviso de academia sem benefício, cabeçalhos; anúncio, erro que some e seletor sem corte. Antes das correções falhavam (a função nova não existia e as checagens de código não batiam). `npm test`: 198 passam. `npm run verificar`: 0 erros, 158 avisos (159 na base do dia), 128 pendências. Reteste no navegador (iPhone 13): dica certa, aviso da Fábrica Premium, sem erro com `mod=__proto__`, seletores sem corte, anúncio "Resultado atualizado: 4 academias na sua rota", Leoene no filtro TP 6.

**Pendente:**
- Decisão do Renato: BlackSheep e CT Thunderfit (boxes) passaram a ter "Musculação" na lista do Wellhub. O guia segue sem contá-las como academia de musculação, como a UP Physio; contar muda as contagens do buscador (53 com musculação no Wellhub).
- Não conferível aqui: preços do Wellhub do Gold para cima (página de planos montada no navegador).
- Menores: "E mais N" do caminho não tem "ver todas"; horário "dia útil, 19h" não mostra a data avaliada quando não é hoje nem amanhã; `?a=` inválido fica na barra; link com A = B rola até o formulário ao carregar; caixas de marcar com 22 × 22 (rótulo de 44 px resolve o toque); dica do destino sem `aria-describedby`; abas sem Home e End; `#par-res` anuncia o bloco inteiro; bordas dos botões não marcados com 1,2:1; "))" duplicado na mensalidade da BlackSheep; URLs do Wellhub de CT Guerreiros, Double Dragon e Team Cruz redirecionam (308).

### Rodada 19 — 17/12/2026: academias abertas (domingo e 24h) e diária e aula experimental

**Especialistas:**
- **QA funcional** (Playwright, relógio fixo em 17/12/2026): 2.970 buscas do motor de horários contra um simulador próprio, minuto a minuto (20 datas de 17/12 a 05/01, feriados de 2027, vésperas, 19 horários, 3 durações, 4 regiões), 0 divergências; 1.728 checagens de disponibilidade da diária, 0 divergências; atalhos, ajustes, cerca de 47 URLs inválidas, as 64 opções do WhatsApp e 229 links internos (200). Sem erro de JS.
- **Mobile e acessibilidade** (Pixel 7, iPhone 13 e 320 px, axe-core WCAG 2.2 AA): axe sem violação nas duas páginas; largura, texto cortado, toque, contraste, foco, Tab, rótulos, regiões ao vivo.
- **Auditor de cálculos:** lógica refeita em Python a partir das fichas (domingo, Natal, 1º/01, 23h30, faixas contíguas, 24h), contagens e listas do texto, `compararDiaria` (Ironberg empata em 5 idas, NitroGym em 7), 18 preços; NitroGym, Ironberg, Smart Fit Centro, Arena 18, CrossFit Barueri e G13 conferidos na fonte; feriados contra as leis e os decretos de Barueri.

**Erros corrigidos:**
- Dado: o Decreto nº 10.507/2026 de Barueri (feriados de 2027) já estava no portal da prefeitura; faltavam 26/3 (Paixão e aniversário), 27/5 (Corpus Christi) e 24/6 (São João Batista). Entraram em `feriados.json`; textos da página e `docs/horarios.md` atualizados.
- Motor (`src/lib/horarios.ts`): na véspera de feriado às 23h30, academia que fecha à meia-noite e só reabre de manhã aparecia "a confirmar" (com o texto do feriado numa quinta comum). Agora "fecha antes"; só fica "a confirmar" quem pode seguir aberto de madrugada (24h), com motivo próprio: "O treino passa da meia-noite, e o horário do dia seguinte precisa de confirmação".
- Diária (`src/lib/acesso.ts`): Ironberg em 24/12 às 23h15 dizia "a confirmar"; o Day Pass vence às 23h59, então "não cabe 1 hora de treino" vem antes.
- Abertas: `?data=2027-02-30` apagava a data (agora vira hoje, com `dataValidaFutura`); data passada passava pelos botões de ajuste e pela troca de região (agora toda busca valida); o filtro `?ids=` (link "Horários" da diária) ficava preso sem aviso (agora aparece "Mostrando só a academia do link · Ver todas as academias" e os atalhos limpam o filtro); "Treino de 45 min" aparecia com treino de 30 e aumentava a duração (agora só quando encurta).
- Diária: "Ver todas" na lista vazia deixava o foco no `body` (agora vai para o resumo); "1 idas no mês" no anúncio; no empate exato, "custam o mesmo" e "a partir de N idas o plano compensa" se contradiziam (agora N + 1).
- Seletor do site: a quebra em até 3 linhas da rodada 18 (`overflow-wrap:anywhere`) partia palavras a 320 px ("Alphavi/lle e/Tamb…"). Agora quebra entre palavras, e os campos das duas ferramentas ficam em 1 coluna abaixo de 360 px.

**Testes novos** (`tests/qa-ferramentas.test.ts`, QA19): véspera de feriado com e sem grade de feriado e com 24h; diária que vence antes do "a confirmar"; feriados de Barueri 2027; data inexistente, data passada, filtro do link, 45 min; foco, plural, empate e seletor. Antes das correções falhavam (o motor dava "a confirmar", os feriados não existiam). `npm test`: 203 passam. `npm run verificar`: 0 erros, 158 avisos (mesma base), 128 pendências. Reteste no iPhone 13 com relógio fixo: data de hoje no lugar de 30/02, aviso do filtro, sem botão de 45 min com 30, véspera com o motivo novo, Ironberg "não cabe".

**Pendente:**
- Santana de Parnaíba: calendário de feriados municipais segue sem fonte oficial (site da prefeitura com proteção anti-robô; um agregador não oficial aponta 14/11).
- Ironberg: o site mostra o Global Anual a R$ 399,99; a ficha registra "Fidelidade 12 meses R$ 399,00" pela confirmação do Renato (divergência já registrada na ficha); "inclusive nos feriados" não aparece no HTML estático atual.
- Smart Fit (central de ajuda, passe diário) e Bluefit: fontes bloqueadas ou montadas por JavaScript.
- 24/12 e 31/12: o guia usa o horário normal de dia útil; se as redes reduzem o horário nessas vésperas, não deu para conferir.
- Dados a conferir na próxima revisão das fichas: MaxFit terça "7h às 12h e 12h às 22h" (provável 14h; já pendente desde a rodada 11) e Equilíbrio e Movimento sexta "18:00-19:49".
- Menores: só a região refaz a busca sozinha; atalho "Domingo" num domingo à noite mostra o próprio dia; "Fecham mais tarde" com o destaque antes da ordem de horário; `?hora=07:05:30` aceito; diária grava `?modo=diaria` sem interação e mantém `?mod=__proto__` na URL; filtro de modalidade da URL dispara evento na carga; data e hora nativas a 320 px cortam o valor na emulação (conferir em aparelho real); erro de data só pelo balão nativo; troca para "Quero testar" sem anúncio; foco fica no botão de enviar na Abertas; build local sem `PUBLIC_WHATSAPP` gera `wa.me/` vazio (produção conferida: número presente); falha latente do motor quando o dia está a confirmar e o início vem da véspera (nenhuma ficha afetada).

### Rodada 20 — 18/12/2026: academias que aceitam personal externo e personal presencial ou online

**Funcional (Playwright, build local):** cerca de 373 mil verificações nas 41.472 combinações do presencial ou online contra uma implementação independente (0 divergências), mais 82 na interface; no personal externo, 365 verificações: 58 cartões contra os YAML, 20 combinações de filtros, 13 buscas, parâmetros inválidos e injetados, teclado, voltar do navegador, 143 links internos (200).
**Mobile e acessibilidade (Pixel 7, iPhone 13 e 320 px):** axe sem violações nas duas páginas e nos três aparelhos; sem rolagem lateral em nenhum estado; 40 a 70 Tabs por página com medida do foco; contraste calculado; área de toque; legend e aria-live.
**Cálculos e fontes:** 9 casos refeitos à mão no presencial ou online e 150 sorteados (0 divergências); 30 combinações de preço por local e frequência conferidas com a fonte (Personal por Perto, acessível); contagens do personal externo (58, 13 com condições, 45 a confirmar) e os 58 cartões recalculados do YAML (0 divergências); regras de Bluefit, Panobianco e Smart Fit conferidas nas fontes. Sem CREF, CONFEF nem Alpha DL.

**Erros achados e corrigidos:**
- Personal externo: abrir a URL com região e situação juntas (`?reg=barueri&st=aceita-com-condicoes`, ou voltar do navegador com os dois filtros) perdia a situação: 33 cartões em vez de 7 e o `st` apagado da URL. O primeiro `aplicar()` regravava a URL antes de o `st` ser lido. Agora os três filtros são lidos antes; teste QA20 em `tests/qa-ferramentas.test.ts` (falhava no código antigo). Conferido: 7 academias, os dois chips marcados, URL mantida.
- Personal externo: o resumo dizia que as 13 têm aceitação "por fonte pública da rede ou por quem atende na unidade", mas a Ironberg vem de informação do Montinho; o resumo e "Como a política foi verificada" passaram a dizer isso.
- Presencial ou online: depois de ver o resultado, mudar uma resposta deixava o resultado antigo na tela; agora ele some até o novo envio (teste QA20).
- Presencial ou online: "Como o teste chega ao resultado" não explicava a regra de 03/12 (começando, dor, muita dúvida ou não treina sozinho, com diferença pequena → presencial); a tabela e a pergunta do preço diziam "3× por semana" para uma faixa que vale de 2 a 3×.
- Acessibilidade: contorno de foco das opções do teste em #FF6A00 (2,87:1) virou #111827 com halo; o campo de busca do personal externo tinha `outline:none` (foco quase invisível) e ganhou contorno de 3 px; a mensagem "Falta responder esta pergunta." passou a entrar no `aria-describedby` da pergunta (e sai quando ela é respondida); links de "Próximos passos" com mais área de toque; borda dos chips de #E3DDCF (1,2:1) para #8A8172.

**Pendente (depende de fonte ou de decisão do Renato):**
- Gaviões (site oficial 403) e site da Ironberg Alphaville (conteúdo em host bloqueado): sem conferir se citam regra de personal.
- O cartão da Ironberg liga a "Informação do Montinho" ao site da unidade, que não mostra a regra nem o valor: manter o link ou tirar?
- Menores: o link de preço do híbrido para quem está "fora da região" usa `formato=condominio`; o build local sem `PUBLIC_WHATSAPP` gera `wa.me/` sem número (produção tem a variável); valor de rádio adulterado pelo DevTools é aceito; nome da academia no cartão com 23 px de altura.

### Rodada 21 — 19/12/2026: qual academia combina com você e comparador de academias

**Funcional (Playwright, build local):** cerca de 36 mil verificações: 4.712 combinações do teste (regiões × horários × necessidades × Wellhub, modalidades × planos e 3.000 sorteadas) contra uma implementação independente (0 diferenças); as 128 academias do comparador × 13 linhas contra os YAML (0 diferenças); seletor, chips, teclado, URL com valores inválidos e injetados, voltar do navegador, copiar link, 82 links internos (200).
**Mobile e acessibilidade (Pixel 7, iPhone 13 e 320 px):** axe sem violações nas duas páginas e nos três aparelhos; sem rolagem lateral com 2 e 3 academias e com os nomes mais longos; contraste calculado; foco e ordem do Tab; seletor pelo teclado; tabela com th/scope e caption.
**Cálculos e fontes:** recálculo independente das 128 fichas (0 divergências); 8 casos do teste e 6 do comparador refeitos à mão; plano mínimo e preço conferidos nas 152 páginas de parceiro do Wellhub e do TotalPass (149 iguais; Bodytech e Unika já tinham nota; BlackSheep mudou). Sem CREF, CONFEF nem Alpha DL.

**Erros achados e corrigidos:**
- BlackSheep Alphaville: o TotalPass passou de TP 4 (R$ 299,90) para TP 5 (R$ 399,90), conferido na página do TotalPass em 19/12/2026. Ficha e textos de `hyrox-alphaville`, `crossfit` e `personal-trainer-blacksheep-alphaville` atualizados.
- Bodytech Iguatemi: no Silver+ o Wellhub só libera horários restritos (todos os horários a partir do Gold), mas o teste dizia "Entra no seu plano" e o comparador mostrava só "Silver+". Novo campo `todos_horarios_a_partir` no agregador; o comparador mostra a ressalva e o teste diz "só em horários restritos" para Silver+ (teste QA21).
- Comparador: Ironberg e BlackSheep mostravam o preço da rede como se fosse da unidade; agora levam "(preço da rede)", como a Panobianco (teste QA21).
- Qual academia: com mais de 6 empatadas, o resumo dizia "as 6 primeiras", mas a página mostrava 7 cartões (o destaque da casa); agora cita o destaque, também quando ele fica fora da contagem de quem atende (teste QA21).
- Comparador: o link do nome da academia, meio escondido na rolagem lateral, recebia o foco sem rolar (5 px visíveis em 320 px); agora a tabela rola até o item focado (teste QA21). Links do cabeçalho com mais área de toque; o resultado do teste ganhou `aria-describedby` no resumo.
- Artigo da 24h Premium: dizia que o Gold+ é "o nível mais alto do Wellhub exigido no guia"; há fichas com Platinum, Diamond e Diamond+. Agora "um dos mais altos".

**Pendente (decisão do Renato):**
- Essência Prem: o TotalPass lista domingo das 6h ao meio-dia e a ficha não conta o domingo (escolha registrada nas divergências). Marcar o domingo como "a confirmar", como na Gaviões?
- Link do teste com critérios na URL (de artigos) preenche o formulário mas não mostra o resultado até clicar; montar o resultado sozinho?
- Menores: iPhone emulado no Chromium (sem WebKit) e sem leitor de tela real.


### Rodada 22 — 20/12/2026: checklist de visita e academia perto de... (shoppings e estações)

**Funcional (Playwright, build local):** cerca de 380 verificações: os 27 itens do checklist (clique, teclado, recarregar, limpar, voltar do navegador, imprimir em PDF, compartilhar com e sem permissão, armazenamento adulterado, duas abas); na perto-de, conta independente (haversine) dos 9 pontos × 128 fichas, com raio de 2,5 km, corte em 6 com empates, resumo de horário e "posição aproximada": as 62 linhas e as 9 contagens iguais à página; 26 links internos no checklist e 76 na perto-de (todos 200).
**Mobile e acessibilidade (Pixel 7, iPhone 13 e 320 px):** axe (WCAG 2.2 AA) sem violações nas duas páginas; sem rolagem lateral em todos os estados; área de toque das linhas do checklist (52 a 109 px de altura); contraste calculado; foco e ordem do Tab; 5 `fieldset` com `legend`; contador com `aria-live`; âncoras "Ir para" com o título visível.
**Cálculos e fontes:** distâncias refeitas em Python; coordenadas dos 9 pontos conferidas no Nominatim (8 idênticas a objetos do OSM; o ponto das calçadas fica dentro do Centro Comercial, sem objeto nomeado); geo de 5 fichas conferida nas páginas do Wellhub e do TotalPass; checklist sem número, preço, lei ou academia a conferir; sem CREF, CONFEF nem Alpha DL.

**Erros achados e corrigidos:**
- Perto-de: a pergunta "Qual academia fica dentro de shopping…" não citava a Bodytech, que fica no Shopping Iguatemi Alphaville segundo o site da Bodytech (ficha) e aparece a 50 m do shopping na própria página (teste QA22; a pergunta também vai no JSON-LD).
- Checklist: com duas abas abertas, uma apagava as marcações da outra; agora relê o armazenamento antes de gravar e acompanha o evento `storage`. Valor salvo como array fazia as marcações deixarem de ser salvas, sem aviso; agora é descartado (teste QA22). Conferido: duas abas somam ck3, ck5 e ck7.
- Checklist: "Compartilhar" copiava o endereço com parâmetros e âncora (utm, lixo); agora usa o endereço limpo da página.
- Checklist: o aviso "Não deu para copiar. O endereço é …" estourava a largura no iPhone e em 320 px (rolagem lateral), saía em maiúsculas e sumia em 6 s; agora quebra o endereço, fica em caixa normal e não some quando traz o endereço (teste QA22). Conferido no iPhone 13: largura 390 = tela.
- Checklist: "Limpar marcações" apagava tudo sem confirmação (pendente desde a rodada 14 e apontado de novo para uso no celular, andando pela academia); agora pergunta "Desmarcar os N itens conferidos?" quando há marcações (teste QA22).
- Yogar Barueri: estava com posição aproximada pela rua, mas fica no mesmo endereço da CT Don Combat (R. Damião Fernandes, 105), cuja posição vem da página do Wellhub; passou a usar essa posição e saiu o "posição aproximada".

**Pendente (fonte ou decisão do Renato):**
- Campo `bairro` diferente do endereço da fonte: Ironberg ("Aldeinha" × "Jardim Santa Cecília"), Bodytech ("Alphaville" × "Alphaville Industrial"), Inspire Pilates ("Alphaville Comercial" × "Alphaville"). Alinhar ao endereço ou manter o nome usado no guia?
- Perto-de: com km arredondado a uma casa, o empate pode inchar a lista (Parque Shopping com 11 academias em "1,7 km"); a data "Atualizado em" não muda quando as fichas mudam.
- Menores: botão "Seguir @montinho_personal" (componente compartilhado `Instagram.astro`) encosta na borda em 320 px com espaçamento de texto aumentado (WCAG 1.4.12); openstreetmap.org e overpass bloqueados (forma dos polígonos não conferida); iPhone emulado no Chromium.

### Rodada 23 — 21/12/2026: preços das academias e calculadora de custo

**Funcional (Playwright, build local):** cerca de 430 verificações: as 13 linhas com preço e as 115 sem preço da página de preços contra os YAML, os 9 FAQs e o JSON-LD; na calculadora, os 3 tipos de local, a busca, os 34 planos das 13 academias, valores limite, +/−, os modos à vista, incluído e benefício, 3 opções, os 4 critérios, 25 variações de URL, impressão; 174 links internos (todos 200).
**Mobile e acessibilidade (Pixel 7, iPhone 13 e 320 px):** axe sem violações nas duas páginas (também depois do fluxo inteiro e no modo benefício); sem rolagem lateral em nenhum estado; `inputmode="decimal"` e fonte de 20 px nos campos de valor; tabelas com th/scope; contraste calculado; ordem do Tab.
**Cálculos e fontes:** 13 casos da calculadora refeitos à mão (mensal, à vista, 1º mês grátis, matrícula, personal por aula e por mês, benefício, custo por ida, taxa anual, 1, 3 e 5 vezes); preços conferidos nos sites oficiais (Panobianco, as 6 Smart Fit, Ironberg, Bluefit, BlackSheep, NitroGym) e agregadores no Wellhub e no TotalPass. Sem CREF, CONFEF nem Alpha DL.

**Erros achados e corrigidos:**
- Panobianco: o Plano Orange passou de R$ 119,90 (promoção até 14/12) para R$ 134,90 no site da rede (conferido em 21/12/2026). Ficha, página de preços e 16 páginas atualizadas; a ficha também dizia "Platinum a R$ 139,90" na análise (é R$ 154,90).
- Smart Fit Carrefour Hiper Tamboré (ficha de 16/11): sem adesão, sem primeiro mês grátis, sem Plano Smart; Black em promoção a R$ 139,90 por 12 meses (depois R$ 159,90). Ficha e textos de preços, Smart Fit em Barueri, Smart Fit ou Gaviões atualizados; o 1º mês do Fit na calculadora passa de R$ 29,90 para R$ 129,90.
- Plano Smart saiu das páginas da Estrada das Pitas e da Sodimac: tirado das fichas, do artigo de personal na Sodimac e das comparações.
- Página de preços: com a mudança, a mais barata virou um empate de três (Bluefit Tamboré, sem fidelidade; Smart Fit Carrefour e Sodimac, com fidelidade), e o texto fixo dizia "com fidelidade" para uma só. Agora o empate e a fidelidade saem das fichas (teste QA23). O texto fixo da adesão do Carrefour saiu.
- Página de preços: a pergunta de jiu-jitsu dizia que o guia não tem ficha da Gracie Barra, mas listava a Gracie Barra Vila Universal; agora diz que não há ficha de uma Gracie Barra em Alphaville.
- Calculadora: "Primeiro mês a R$ 9,90" (e a R$ 49,90) da Bluefit era ignorado; agora entra no 1º mês e no ano (Gold na Bluefit Tamboré: 1º mês R$ 9,90, ano R$ 1.878,80, conferido no preview). "Matrícula grátis" passa a contar como R$ 0. O "+" dos meses do plano à vista passava de 36. A NitroGym aparecia "a partir de R$ 289" (plano de fim de semana); agora R$ 389. A Arena 18 ganhou o selo "Destaque · publicidade da casa" na busca (teste QA23).
- Calculadora, acessibilidade: o erro de valor não era anunciado (o anúncio dizia só "valor pendente"); agora entra no anúncio. A busca de academia anuncia quantas foram encontradas. Os campos de valor ganharam o contorno de foco do site.
- Calculadora: a frase "os estúdios costumam pedir a partir do Gold do Wellhub" não batia com as fichas (o mais comum é o Silver; 37 de 61 pedem Silver+ ou menos).

**Pendente (decisão do Renato ou dado):**
- Ironberg: o site da unidade mostra o Global Anual a R$ 399,99 por mês e o Global Mensal a R$ 599,99; a ficha tem a tabela confirmada pelo Renato em 10/12 (R$ 399, 499 e 599, matrícula R$ 120). Trocar para os valores do site da unidade?
- Descrição do artigo de personal na Panobianco (R$ 119,90) e do de personal na Sodimac (Plano Smart): só proposta.
- Calculadora: a data "conferido" vem da proveniência, não de `mensalidade.conferido_em` (13/11 × 14/12); validação no meio da digitação ("100,"); total "+ ?" com valor inválido; trocar o modo reaproveita o valor; plano escolhido se perde ao recarregar; impressão sem estilo próprio; busca sem papel de combobox (o anúncio do número de resultados resolve o essencial); bordas de cartão com 1,2 a 1,8:1.
- Bluefit Barueri: o site mostra "1º mês grátis" no Gold e a ficha diz "promocional": reconferir na próxima rodada da ficha.

### Rodada 24 — 22/12/2026: calculadora de preço de personal e calculadora Hyrox

**Funcional (Playwright, build local):** cerca de 2.330 verificações contra uma conta independente lida dos JSON: as 100 combinações do preço de personal (5 locais × 4 formatos × 5 frequências), tabelas, URL com valores inválidos e injetados, recarregar, voltar, teclado, 31 links internos (200); no Hyrox, 152 planos (meta × ritmo × transições) trecho a trecho, 7 cenários com estações preenchidas, limites de 30:00, leitura de tempo, as 10 divisões e cargas, atalhos, copiar, imprimir, 33 links internos (200). Sem erro de console.

**Mobile e acessibilidade (Pixel 7, iPhone 13, 320 px, 640×400 = zoom 200%, axe):** nenhuma violação do axe; sem rolagem lateral da página; rótulos, foco de 3 px, ordem do Tab, setas nos rádios, aria-live e role=alert conferidos. A borda das opções não marcadas do preço já estava corrigida; a do Hyrox seguia em 2,54:1.

**Cálculos e fontes:** 9 casos do preço de personal refeitos à mão e conferidos na fonte (calculadora do Personal por Perto, faixas de 18/11/2026): tudo igual, inclusive a pergunta nova "Qual o valor de um personal trainer por mês?". 9 casos do Hyrox à mão (bordas 1:00:00 a 7:00 e 7:01, resto de segundos, transições): tudo igual. Cargas batem com `hyrox.json`; hyrox.com segue bloqueado.

**Corrigido:**
- Hyrox: com as 8 estações preenchidas e a soma igual à meta, a frase dizia "as estações que você deixou em branco precisam sair em 0:00". Agora diz que o total fecha exatamente na meta (frase em `fechamento()` de `src/lib/hyrox.ts`, novo campo `livres`). Teste QA24.
- Hyrox: endereço com meta ou ritmo inválidos (`?cat=xxx&meta=abc&ritmo=zz`) montava o plano padrão e deixava os parâmetros inválidos no link copiado. Agora só monta com meta e ritmo válidos, reescreve a URL com o que foi usado e limpa a categoria inválida. Teste QA24 e conferência no navegador.
- Hyrox: texto copiado com parênteses duplos ("Sled Push (empurrar o trenó) (5:15)"); agora "Sled Push (5:15)". Teste QA24.
- Hyrox: borda das opções não marcadas de #9AA3B2 (2,54:1) para #6B7280 (4,8:1); contorno de foco no resultado quando recebe o foco pelo teclado; a 320 px a tabela do plano cabe sem rolar (254 de 254 px) e os rótulos dos cartões não passam da largura.

**Pendente (decisão do Renato ou dado):**
- ~~Hyrox: mínimo de 30 s por estação~~ **Feito em 23/12/2026 (Renato: "Pode subir"):** piso de 1 minuto por estação, na distribuição automática e nos tempos preenchidos (erro "Cada estação precisa de pelo menos 1 minuto", foco na estação curta); 1:00:00 agora aceita ritmo até 6:30 (era 7:00). Teste QA24b. Ainda pendentes: "6.50" = 6:50 e "6.5" = 6:30; "45:00" na meta vira 45 horas (a mensagem poderia sugerir "0:45:00"); trocar a categoria refaz o plano com o último valor calculado, não com o digitado; frações de segundo aceitas sem aviso.
- Hyrox: cargas, distâncias e regras sem conferência (hyrox.com bloqueado).
- Preço de personal: aula avulsa igual à aula no pacote na fonte (Personal por Perto); taxas de personal externo da Arena 18 e da Ironberg só com a declaração do Montinho.
- Alvos de toque entre 24 e 29 px fora das ferramentas: "Conversar no WhatsApp" da caixa do Montinho (24 px), "Preferências de cookies" e "Siga o Montinho" no rodapé (25,6 px); acima do mínimo de 24 px.
- WhatsApp sem número no preview: `PUBLIC_WHATSAPP` não definido no build local (no ar o número aparece).

### Rodada 25 — 23/12/2026: treino na academia do condomínio e academia perto de casa ou do trabalho

**Funcional (Playwright, build local):** cerca de 177.600 verificações contra implementações independentes: no condomínio, 488 combinações (cada equipamento, os 120 pares, 350 sorteios, dias, experiência, casa ou condomínio, 6 regiões), 0 diferenças; no caminho, 4.748 casos (41 pontos × 5 distâncias × 8 filtros, os 1.640 pares, 1.500 sorteios) e 492 buscas com horário, 0 diferenças; URL com valores inválidos e injetados, recarregar, voltar, teclado, seletor próprio, localização (recusada, fora da região); 52 + 157 links internos (200). Sem erro de console.

**Mobile e acessibilidade (Pixel 7, iPhone 13, 320 px, 640×400 = zoom 200%, axe):** nenhuma violação do axe, sem estouro de largura em nenhum estado. Das pendências: seletor "Onde" a 320 px e tabela que rolava 6 px já estavam resolvidos; seguiam os grupos de equipamentos sem rótulo ligado, as caixas de 22 px e a dica do destino sem ligação.

**Cálculos e fontes:** 6 casos do condomínio refeitos à mão e 6 do caminho (haversine, desvio, grupos, ordem, filtros, horário de domingo), mais a tabela das 3 mais próximas: tudo igual. Fichas conferidas na fonte (Wellhub, TotalPass ou site): Bodytech, Gaviões, VoiFit, Imperius, Arena 18, NitroGym, Smart Fit Sodimac, Fábrica Premium e Ironberg: batem (divergências já registradas nas fichas). Coordenadas dos pontos de referência não conferidas (OpenStreetMap bloqueado).

**Corrigido:**
- Caminho: "Usar minha localização" com resultado na tela trocava o ponto mas deixava o resultado antigo (14 academias, URL e WhatsApp do ponto anterior) até clicar em Buscar. Agora refaz a busca na hora (no navegador: 14 → 13 academias, URL limpa). Teste QA25.
- Caminho, só no ar: o cabeçalho `Permissions-Policy` do `vercel.json` tinha `geolocation=()`, que bloqueia a localização em qualquer navegador; o botão "Usar minha localização" sempre dava "Não foi possível obter a localização" no site publicado (o preview local não manda o cabeçalho). Agora `geolocation=(self)`: só o próprio site pode pedir. Teste QA25.
- Caminho: no raio mínimo (400 m), o "E mais N" mandava "diminua a distância"; agora sugere os filtros (`textoMais()` em `src/lib/caminho.ts`). Teste QA25.
- Caminho: dica do destino ("Em geral, o trabalho…") ligada ao botão do seletor por `aria-describedby` (o seletor passa a dica do select para o botão; o erro soma `cm-erro` à dica); caixas de marcar de 22 para 24 px; parênteses dentro de parênteses na pergunta das mensalidades.
- Condomínio: grupos de equipamentos com `role="group"` e rótulo ligado; borda das opções de #9AA3B2 (2,54:1) para #6B7280; pergunta do personal dizia "pelo regimento interno ou por regra do síndico": agora "pela convenção e pelo regimento interno (Código Civil, art. 1.334, V), que o síndico faz cumprir", como no guia de regras da academia do condomínio. Teste QA25.

**Pendente (decisão do Renato ou dado):**
- Condomínio: "as pernas chegam lá primeiro / pernas são o primeiro limite" segue como critério editorial, sem fonte (resposta, 2 perguntas, seção e aviso da lib). Manter como opinião do guia ou tirar?
- Caminho: horário avaliado sem mostrar a data (hoje cai em 24/12, véspera, e 25/12, feriado, sem exceção nas fichas); "E mais N" sem "ver todas"; `?a=` inválido fica na barra; link com A = B rola até o formulário.
- Condomínio: WhatsApp no modo "Em casa" ainda fala em "simulador de treino em condomínio".
- Smart Fit Sodimac e VoiFit: o TotalPass diz "a partir do TP 2/TP 2+" no cabeçalho, mas a lista de planos começa no TP 3; as fichas seguem o cabeçalho.

### Rodada 26 — 24/12/2026: buscador Wellhub e TotalPass e academias abertas (domingo e 24h)

**Funcional (Playwright, build local):** cerca de 455.500 verificações contra implementações independentes (YAML, `planos-agregadores.json`, `feriados.json`): no buscador, 828 combinações de benefício × plano × modalidade × região e 20.959 duplas no modo "qual plano cobre as duas"; nas abertas, 9.420 buscas (36 datas de 24/12/2026 a 12/01/2027 e os feriados de 2027 × 19 horas × 3 durações × 4 regiões). URL com valores inválidos e injetados, atalhos, ajustes, recarregar; 427 + 171 links internos (200). Sem erro de console.

**Mobile e acessibilidade (Pixel 7, iPhone 13, 320 px, 640×400 = zoom 200%, axe):** nenhuma violação; sem estouro de largura; nenhum alvo abaixo de 24 px. A data e a hora a 320 px já não cortam o valor.

**Cálculos e fontes:** contagens do buscador por plano e região, a resposta direta e o FAQ refeitos à mão (53/22 unidades com musculação, 30/21 em Alphaville): iguais; 7 duplas certas; 9 casos das abertas (domingo, 24h, Natal, Ano-Novo, véspera às 23h30): iguais. 21 páginas de unidade de 13 fichas conferidas no Wellhub e no TotalPass: plano mínimo igual em todas; tabela do TotalPass (TP GO a TP 7) e Gold, Gold+ e Platinum do Wellhub conferidos.

**Corrigido:**
- Buscador: "Fit Dance", "Dance Mix" e "Ballet Fitness" não contavam como dança (SkyFit Alphaville e Scelta apareciam como "não lista dança" no TotalPass, e a dupla SkyFit + Scelta dava "nenhum plano cobre"); "Cycling indoor" não contava como bike (CT Workout, Holy Spirit). Regex de `MODS_BEN` em `src/lib/beneficios.ts`. Teste QA26.
- Buscador: o resumo dizia "a página do benefício não lista musculação" para BlackSheep, CT Thunderfit e UP Physio, cuja página do Wellhub cita musculação; agora vão num grupo próprio ("cita musculação, mas o guia não conta o lugar como academia de musculação"), como o cartão. Teste QA26.
- Buscador: "as Smart Fit e a Ironberg, só no TotalPass" virou "quatro das seis Smart Fit…", calculado das fichas (Estrada das Pitas e Parque Shopping não têm página em nenhum benefício).
- Buscador: abas com Home e End; `#par-res` deixou de anunciar o bloco inteiro: um aviso curto (`#par-anuncio`) diz só o veredito de cada benefício.
- Abertas: link do comparador com lugar que não é academia de musculação era descartado sem aviso; agora diz "N lugares do link não aparecem aqui, porque esta busca lista só academias de musculação". `?atalho=` desconhecido é ignorado (antes esvaziava a data e mostrava o aviso de validação). FAQ das 24 horas: "A Academia Gaviões…" (faltava o artigo). Dica ligada aos campos de data e hora; contorno de foco de 3 px no resumo.
- Fast Treino: a nota de avaliação do Wellhub saiu do campo `nota` do agregador (aparecia como condição de acesso no cartão).

**Pendente (decisão do Renato ou dado):**
- BlackSheep, CT Thunderfit e UP Physio: contar ou não como academia de musculação (o Wellhub cita musculação). Hoje não contam.
- "Crosstrain" (CT Workout, The Bravus) fora de "CrossFit e cross training", pela decisão de 27/11 de contar só CrossFit e cross training de verdade; e "Boxing Fit", "Cardio boxing", "Combat" fora de lutas. Incluir?
- 24/12 e 31/12 seguem a grade normal; sem fonte de horário reduzido nas vésperas, a página não avisa.
- Fábrica Premium (região Santana de Parnaíba) aparece como "Alphaville" no cartão das abertas, mas some do filtro "Alphaville e Tamboré".
- Menores: só a região refaz a busca sozinha; "Domingo" num domingo à noite; `?hora=07:05:30` aceito; parâmetros do buscador diferenciam maiúsculas (`?plano=tp 2`); "Fecham mais tarde" com o destaque antes da ordem por horário.
- Wellhub Starter, Diamond e Diamond+ não conferidos (a página de planos do Wellhub responde "Página não encontrada").


### Rodada 27 — 25/12/2026: diária e aula experimental e academias que aceitam personal externo

**Funcional (Playwright, build local):** 5.666 verificações contra implementação independente dos 128 YAML: na diária, 32 combinações de região × preço confirmado × idas, 10 datas × 21 horários (útil, sábado, domingo, feriados nacional e de Barueri, vésperas), 64 opções do WhatsApp, folha do seletor, 19 URLs; no personal externo, 58 cartões, 380 combinações de região × situação × 19 buscas, 10 URLs. 200 links internos (200) e 91 externos. Sem erro de console. Nenhum erro de lógica.

**Mobile e acessibilidade (Pixel 7, iPhone 13, 320 px, 640×400, axe):** nenhuma violação do axe; sem estouro; bordas de controle acima de 3:1; foco visível e ordem do Tab corretos; regiões aria-live funcionando.

**Cálculos e fontes:** contagens (58 academias: 13 aceitam com condições, 45 a confirmar; 8 diárias de musculação, 17 testes), filtros, taxas (Arena 18 R$ 400, Ironberg R$ 1.000, declaração do Montinho) e comparação diária × plano (Ironberg compensa a partir de 5 idas; NitroGym, 7) refeitos à mão: iguais. Fontes conferidas: Ironberg, NitroGym, Bluefit (página de atendimento voltou a abrir), Smart Fit (Normas, item 4.3), Panobianco (SAC), CrossFit Barueri, G13, BlackSheep, SIX, Scelta, Tecfit, Fábrica Premium. Sem CREF nem CONFEF.

**Corrigido:**
- Passe diário da Smart Fit: o artigo citado nas 6 fichas ("A Smart Fit possui passe diário?") diz hoje "a partir de R$ 29,90"; o site mostrava R$ 24,90, de outro artigo que não abre (Cloudflare). Fichas, FAQ e resposta direta da diária e FAQ da página Smart Fit Barueri passam a R$ 29,90, conferido em 25/12/2026. Teste QA27.
- Diária: "A partir de R$ …" com maiúscula no meio da FAQ; `?hora=25:99` aceito pela validação da URL (agora só 00:00 a 23:59); a conclusão "a partir de N idas, o plano compensa" agora avisa "do segundo mês em diante, sem a matrícula" quando há matrícula (Ironberg). G13 com destino de reserva (o site oferece aula gratuita). Testes QA27.
- Personal externo: FAQ e texto de "Cadastrar" diziam "contrato com o aluno" e "algumas limitam horários", sem fonte em nenhuma ficha; agora "em algumas redes, contrato do profissional com a academia ou plano próprio para personal" (Smart Fit e Bluefit). Chip focado pelo Tab rola para dentro da faixa (antes ficava quase todo escondido a 320 px e no zoom de 200%). Link do serviço do Montinho com 24 px de altura. Parâmetro inválido (`?reg=__proto__`) sai do link. Testes QA27.

**Pendente:**
- Feriado (inclusive 25/12): todas as diárias ficam "a confirmar", até em horário que a grade de feriado deixa fechado; a página não mostra as faixas como o buscador de abertas. Melhoria, não erro.
- "Só com preço confirmado" esconde as Smart Fit ("a partir de"): rótulo pode confundir.
- Telefone da Bodytech Iguatemi Alphaville com DDD 21 (`bodytech-iguatemi-alphaville.yaml`): pode ser central da rede; fonte (bodytech.my.site.com) bloqueada.
- Ironberg: ficha com "Fidelidade 12 meses R$ 399,00" e o site com Global Anual R$ 399,99 (já na lista de decisões do Renato sobre preços da Ironberg).
- Conhecidas, sem mudança: diária grava `?modo=diaria` na carga e `?mod=` filtra disparando evento; Gaviões (403) e Ironberg sem regra de personal na fonte; link "Informação do Montinho" da Ironberg aponta para o site da unidade; nome da academia no cartão do personal externo com 23 px; build local sem `PUBLIC_WHATSAPP`.
- Artigo "Posso fazer uma aula experimental?" da Smart Fit (de onde vem "não faz aula experimental"): bloqueado por Cloudflare.

### Rodada 28 — 26/12/2026: personal presencial ou online e qual academia combina com você (quiz refeito em 26/12)

**Funcional (Playwright, build local, Pixel 7 e desktop):** quiz: 500 combinações por URL contra cálculo independente (pontos, grupos, ordem, distâncias, comparador, link de trajeto, WhatsApp), 0 divergências; 120 verificações de fluxo, teclado, "Ver mais", copiar e histórico; 66 URLs adversárias por aparelho; 394 links internos, todos 200. Presencial ou online: 41.472 combinações da regra, 430 verificações de interface, 0 falhas. Sem erro de console.

**Mobile e acessibilidade (Pixel 7, iPhone 13, 320 px, 640×400, axe):** sem estouro; alvos das ferramentas com 44 px ou mais; contraste de selos e chips acima do mínimo; foco e títulos em ordem; movimento reduzido respeitado. A única violação do axe era o nome do botão de vídeo.

**Cálculos e fontes:** presencial ou online: 41.472 combinações pelo formulário real contra lógica reescrita, 15 casos à mão (empates e margens), faixas de preço iguais a `preco-personal.json` e à fonte. Quiz: 35 cenários, 2.834 cartões e linhas contra reimplementação a partir dos 128 YAML, 0 divergências; teto de orçamento exato conferido; "13 das 128" fichas com preço confere.

**Corrigido** (testes QA28 em `tests/qa-ferramentas.test.ts`):
- Quiz, toque duplo: o segundo toque respondia a tela seguinte (abria o resultado com TotalPass sem a pessoa responder, ou a folha do seletor). Agora qualquer clique nos 400 ms depois da troca de tela é ignorado. Prova: toque duplo com 0, 150, 250 e 350 ms avança uma tela por vez nas 7 telas.
- Quiz, rede lenta: o aviso "O teste não carregou" ficava na tela com o teste funcionando; agora some ao carregar.
- Quiz, `?casa=constructor` (e `toString`, `__proto__`…): mostrava "undefined" e "NaN km"; o valor agora é ignorado.
- Quiz: "0 academias pontuam fora de …" acima do cartão da Arena 18 virou "Nenhuma academia pontua fora de …"; "Não sei o meu plano" não vem mais marcado depois de trocar Wellhub por TotalPass e voltar.
- Quiz: a barra fixa do WhatsApp não aparece enquanto o painel de perguntas está na tela (no iPhone 13 ela cobria "Voltar" e "Continuar"; com o aviso de cookies, até 44% da tela). Atributo `data-sem-barra`.
- Quiz: a região viva estava dentro do painel escondido no resultado; leitor de tela não ouvia "Resultado atualizado", "Link copiado" nem "6 opções a mais". Movida para fora.
- Quiz, texto "Como o resultado é calculado" e "Como pontua": domingo sem horário na ficha conta como não atende (o texto dizia 1 ponto); 1 ponto também para Wellhub só em horários restritos; cada chip de "Para afinar" é mais um critério de 2 pontos; selo de trajeto aparece só com o ponto de casa.
- Presencial ou online: contorno de foco invisível no resultado (#111827 sobre #111827, 1,00:1) passou a laranja; links de "Próximos passos" com 44 px.
- Geral: aviso de cookies quebra a linha com texto ampliado (antes, uma palavra por linha a 200%); `scroll-padding-bottom` acompanha a pilha fixa (a 320 px o foco do teclado ficava atrás do aviso); fechar e botão da barra do WhatsApp com 44 px; botão do vídeo sem `aria-label` divergente do texto visível.

**Pendente:**
- Decisão do Renato: domingo sem horário na ficha (86 das 128) vale 0 ponto; o texto agora diz isso. A alternativa é valer 1, como "não publicado".
- Academia entre 1,60 e 1,65 km aparece como "A 1,6 km" sem pontuar (arredondamento do texto; 17 pares ponto × academia).
- Melhorias, não erros: voltar do navegador no meio do quiz sai da página; marcar um chip fecha os "Ver mais" abertos; "Mudar respostas" abre na última pergunta; só com região, o WhatsApp diz "As que mais combinaram" para 3 em ordem alfabética; `utm_*` e `#hash` somem da URL no resultado; presencial ou online não guarda o resultado ao voltar pelo navegador.
- A 320 px com texto a 200%: estouro horizontal no bloco "Quem mantém" e na página do presencial ou online (fora do exigido pela norma).
- Nome da academia no cartão com 27 px de altura (há "Ver ficha" com 44 px).

### Rodada 29 — 27/12/2026: comparador de academias (refeito em 26/12) e checklist de visita

**Funcional (Playwright, build local, Pixel 7 e desktop):** comparador: 98 cargas (73 pares e trios) contra oráculo independente dos 128 YAML, 3.360 células e 120 sinais ✓, 0 divergência; folha do seletor, busca, teclado, histórico, copiar link, 29 URLs adversárias, 12 fichas e 3 percursos do quiz chegando com as academias certas; 44 links internos, todos 200. Checklist: 27 itens, persistência, limpar, compartilhar, duas abas, armazenamento adulterado, cheio e bloqueado. Sem erro de console.

**Mobile e acessibilidade (Pixel 7, iPhone 13, 320 px, 640×400, axe):** 0 violações do axe em 43 estados; contraste de ✓, selos e cinzas acima de 4,5:1; alvos das ferramentas com 44 px ou mais; tabela com cabeçalhos de linha e coluna; foco e anúncios corretos; impressão sem corte. O checklist passou em tudo.

**Cálculos e fontes:** 335 comparações (304 pares e 31 trios) cobrindo as 128 fichas, 37.185 verificações contra reimplementação; 333 passaram em tudo. Checklist: 27 itens reais, iguais aos "27 pontos" anunciados. Fontes oficiais abertas em 27/12: Smart Fit Sodimac, Bluefit Tamboré e NitroGym Tamboré conferem em preço e horário; Panobianco Barueri Centro confere no preço da rede.

**Corrigido** (testes QA29 em `tests/qa-ferramentas.test.ts`):
- Comparador: Wellhub e TotalPass não levam mais ✓ nem a frase "Só X aceita": não constar na ficha não é "não aceita" (regra de `docs/beneficios.md`). Acontecia em 228 das 335 comparações da amostra. A frase agora diz "X aceita; Y não consta pela ficha do guia, o que não quer dizer que não aceite".
- Comparador: preço da rede não confirmado na unidade (Panobianco, Ironberg, BlackSheep) não ganha ✓ de menor mensalidade.
- Comparador: "Horas abertas por semana" avisa os dias sem horário na ficha que ficaram de fora da soma (86 fichas), como já fazia com dia a confirmar. Função `diasNaoListados`.
- Comparador: nome com vírgula ("Soul Warriors, Chute Boxe United Barueri") virava três academias na mensagem do WhatsApp e no aviso do leitor de tela.
- Comparador, 3 colunas em telas de até 378 px: a página ganhava rolagem lateral (379 px em 320) e cortava o aviso de cookies, a barra e a folha do seletor. Causa: texto só para leitor de tela escapando da área de rolagem; `.rolagem{position:relative}`.
- Comparador, 3 colunas: o nome do critério sumia ao arrastar a tabela para o lado; agora acompanha. Em tela baixa (até 480 px de altura) o cabeçalho não fica mais preso.
- Comparador: o botão "Mostrar só as diferenças" trocava rótulo e `aria-pressed` juntos (leitor de tela ouvia "Mostrar todas as linhas, pressionado"); rótulo fixo e aviso "Mostrando N de 14 linhas".
- Seletor (todas as ferramentas): toque duplo no botão escolhia uma academia sem querer (5 de 5 no Pixel 7); cliques nos 400 ms depois de abrir a folha são ignorados. "Nada encontrado" com `role="status"`.
- Geral: o aviso de cookies cobria "Preferências de cookies" no rodapé; o espaço no fim da página agora cobre barra + aviso.
- Checklist: "Desmarcar os 1 itens conferidos?" virou "Desmarcar o item conferido?".

**Pendente:**
- Decisão do Renato: Ironberg R$ 399 (tabela da rede, na ficha) × R$ 399,99 (site da unidade hoje); os planos "6 meses R$ 499" e "recorrência R$ 599" não aparecem mais no site da unidade (já na lista de decisões de preço da Ironberg).
- Decisão do Renato: NitroGym "a partir de R$ 389" deixa de fora o plano Fim de Semana de R$ 289, que está na lista de planos.
- Decisão do Renato: ✓ de menor mensalidade entre planos de condições diferentes (fidelidade × sem fidelidade, promocional, CrossFit × musculação).
- `site` da ficha da Panobianco Barueri Centro responde 404; o horário dela vem do Wellhub. Trocar o link só com o endereço certo conferido.
- Prosa: "as academias que aparecem primeiro no mapa do Google para Alphaville" (comparador) vem de uma busca de 16/11, sem data no texto; "lotada às 19h, com metade dos professores" (checklist) é ilustrativo.
- Melhorias, não erros: horas por semana arredondadas (9,5 h vira 10); "Cabem no mesmo plano?" num trio leva só as duas primeiras; "só as diferenças" não vai para a URL; `utm_*` some da URL; checklist com armazenamento bloqueado perde as marcações sem avisar; impressão do checklist leva "Marque no celular…".
- Com texto a 200%, o comparador ganha rolagem lateral (455 em 412) e a pilha aviso + barra cobre cerca de 60% da tela em 320 px.

### Rodada 30 — 28/12/2026: academia perto de... (shoppings e estações) e preços das academias

**Funcional (Playwright, build local):** 130 fichas recalculadas contra as duas páginas (62 linhas e 9 contagens da perto-de; 14 com preço e 116 sem na de preços): 0 diferenças; 12 combinações de filtros por clique e por URL, 31 termos na busca, 9 âncoras em 390 e 1280 px, FAQ igual ao JSON-LD, 162 páginas internas (todas 200).
**Mobile e acessibilidade (Pixel 7, iPhone 13 emulado e 320 px):** axe em 60 execuções, 0 violações; sem rolagem lateral; Tab e Shift+Tab pela página inteira; espaçamento 1.4.12 e texto a 200%.
**Cálculos e fontes:** 1.170 distâncias refeitas em Python e 6 casos no limite do raio por outro método; preços conferidos em 28/12 nos sites da Panobianco, das 6 Smart Fit, das 3 Bluefit, da NitroGym, da BlackSheep e da On Force; planos do Wellhub (10) e do TotalPass (11).

**Corrigido** (testes QA30 em `tests/qa-ferramentas.test.ts`):
- Bluefit: as 5 diárias por mês para convidados são só do plano Gold; no Blue e no Premium o item aparece riscado no site, e a leitura por texto puro não mostrava isso. Em Alphaville, a bioimpedância grátis também é só do Gold. Três fichas e três guias corrigidos.
- Smart Fit em Barueri: a pergunta publicada de manhã dizia que o convite de amigos estava "nos planos"; ele é só do Black (no Fit e no outro cartão o item vem marcado como não incluído). Lição: em página de planos, conferir o visual do item, não só o texto.
- Bluefit Alphaville: 1º mês do Gold passa de "promocional" para R$ 9,90, como no site (entra na calculadora de custo).
- Preços: a pergunta de jiu-jitsu e luta dizia que não há valores para comparar, com a On Force na mesma resposta; agora cita R$ 99,90 por modalidade mais matrícula de R$ 25.
- Preços: "planos de uma unidade só são mais baratos" era falso em duas Smart Fit (Fit e Black a R$ 139,90 na promoção); o empate agora sai das fichas.
- Preços: a pista do Wellhub na pergunta da mais cara parava no Gold+ e misturava casas de fora; agora vai até o plano mais alto, só com Alphaville e Tamboré, uma linha por plano.
- Preços: o piso de R$ 99,90 é de uma modalidade só; a resposta direta e as perguntas passaram a avisar.
- Preços: textos que citavam uma tabela que virou lista; `?faixa=__proto__` e `#100%` quebravam o script; filtro sem resultado deixava um traço vazio e contagem confusa; academia sem agregador na ficha agora diz isso; preço desce para a linha de baixo com texto grande; `role="list"` para o VoiceOver.
- Geral: Shift+Tab do topo ao rodapé deixava "Preferências de cookies" atrás da barra do WhatsApp (WCAG 2.4.11); títulos com palavra longa quebram em vez de alargar a página (texto a 200%).

**Reteste:** 260 testes; navegador nos 3 aparelhos e no desktop, 3 vezes: axe 0, foco visível, sem rolagem lateral, sem erro de JavaScript com endereço inválido.

**Pendente:**
- **Resolvido em 29/12/2026 (Renato: usar o site deles):** Global Anual R$ 399,99, Global Mensal R$ 599,99, matrícula de R$ 120 vista na contratação, sem plano de 6 meses, 3 horas de estacionamento grátis. Era: Ironberg R$ 399 × R$ 399,99 (a pergunta da Ironberg diz "a tabela vale para todas as unidades" e inclui o Mensal, que veio do site da unidade).
- Bluefit Barueri, Gold: o site mostra a etiqueta "1º mês grátis" ao lado de "R$ 169,90"; a mesma etiqueta aparece em unidades que cobram o 1º mês. Mantido "promocional" até a rede confirmar.
- Menores: a busca das academias sem preço não avisa quando a academia está na lista com preço, e perde o termo ao voltar; plano Starter+ do Wellhub (R$ 58,99) ainda não está em `planos-agregadores.json`; os 9 links "Ir para" ocupam cerca de 410 px no celular; desktop com fonte dobrada por script tem rolagem lateral (não testado com o zoom do navegador).

### Rodada 31 — 29/12/2026: calculadora de custo e calculadora de preço de personal

**Funcional (Playwright, build local):** custo: 130 fichas e 32 planos contra conta independente (409 verificações) e 68 cenários aleatórios contra uma segunda conta, 0 diferenças; limites, busca, comparação, URL inválida ou injetada, localStorage corrompido. Preço: as 100 combinações por clique e por URL (1.504 verificações), 0 falhas. 51 links internos (200).
**Mobile e acessibilidade (Pixel 7, iPhone 13 emulado, 320 px, 640×400):** 64 estados, axe 0; cerca de 1.700 focos de teclado.
**Cálculos e fontes:** 13 casos de custo e 8 de personal à mão, todos iguais; os planos das 14 fichas com preço conferidos nos sites oficiais em 29/12 e 17 páginas do Wellhub e do TotalPass; faixas do Personal por Perto idênticas.

**Corrigido** (testes QA31):
- Custo: o modo Wellhub/TotalPass ficava preso ao trocar o tipo de local (a Ironberg, sem Wellhub, aparecia como "Acesso pelo wellhub" com a mensalidade direta no campo do benefício).
- Custo: "Aulas com personal" escondido travava o resultado depois de trocar a taxa por aula para "Não" (R$ 1.100,00 virava "R$ 1.100,00 + ?"). Regra única em `pedeAulas()` de `src/lib/custo.ts`.
- Custo: a busca cortava em 8 e anunciava 8; agora "Mostrando 8 de 70".
- Custo: recarregar punha personal ou benefício em opções que não tinham e perdia o plano escolhido. A URL agora guarda em qual opção (`personal=a`, `ben=a`) e o plano (`pa`, `pb`, `pc`); links antigos (`personal=1`) seguem valendo; a mesma academia pode aparecer duas vezes com planos diferentes. Resolve a pendência "plano se perde ao recarregar" da rodada 23.
- Custo: a data ao lado do preço é a da conferência da mensalidade, não a da proveniência (pendência da rodada 23; 11 de 14 saíam com data errada).
- Custo: a pergunta da Smart Fit dizia que algumas unidades cobram adesão (nenhuma das 6) e que todo plano tem versão sem fidelidade (só o Fit); a On Force faltava na lista por tipo; o piso de R$ 99,90 agora diz que é de uma modalidade; saiu "outras não aceitam personal externo", sem base nas fichas; no condomínio sumiu o título vazio "Como você paga o acesso?".
- Custo, visual: a 320 px o "Por treino" e o preço da lista de academias eram cortados; o total parcial saía com 12 px.
- Geral: com o aviso de cookies aberto, "Preferências de cookies" recebia o foco escondida (WCAG 2.4.11); o ícone do WhatsApp encolhia nos botões.
- Bluefit Alphaville: o site da rede mudou o horário para 5h às 23h (dias úteis) e 8h às 17h (sábado, domingo e feriados), igual ao Wellhub. Ficha, 6 artigos e SkyFit ou Bluefit atualizados.
- SkyFit ou Bluefit e Panobianco, Bluefit ou Gaviões diziam que a Bluefit não publica mensalidade; ela publica.

**Reteste:** testes, axe 0 nos 40 estados do custo, os 10 cenários corrigidos no navegador e a conta independente dos planos.

**Pendente:**
- Descrição do artigo de personal na Bluefit Alphaville cita "horários até 23h59": proposta enviada ao Renato.
- Ironberg: a tela de contratação (matrícula de R$ 120) caiu no bloqueio de segurança do site hoje; vale a conferência anterior de 29/12.
- BlackSheep: o site vende o "Blacksheep Fit", R$ 1.500 por mês com personal 3 vezes por semana, fora da ficha: conferir e incluir.
- Menores: validação no meio da digitação; valor reaproveitado ao trocar o modo; impressão sem estilo próprio; "Somar com a mensalidade da academia" (preço) com pouco contraste de botão.

### Rodada 32 — 30/12/2026: calculadora Hyrox e treino na academia do condomínio

**Funcional (Playwright, build local):** Hyrox com 916 planos no navegador contra conta independente (19.639 verificações, 0 divergências), 68 formatos de digitação, 10 divisões, 13 URLs; condomínio com 262.144 casos de regra e 1.500 combinações no navegador (90.636 verificações, 0 divergências), 16 formatos de peso, 13 URLs; 73 links internos (200). Sem erro de console.

**Mobile e acessibilidade (Pixel 7, iPhone 13 emulado, 320 px, 640×400 = zoom 200%, axe):** 76 estados, 3.136 focos; axe 0, contraste 0 falhas, nenhum estouro de largura, controles das ferramentas com 44 px ou mais, foco nunca encoberto.

**Cálculos e fontes:** 13 casos do Hyrox e 9 do condomínio refeitos à mão, mais as 65.536 combinações de equipamento: 0 divergências. Código Civil (arts. 1.334, V, e 1.348, IV), OBox e BlackSheep conferidos na fonte.

**Corrigido:**
- Hyrox: "1h75" virava 2h15 (e "1h99", 2h39); agora dá erro. Passam a valer "1h30min05s" (o formato que a própria página mostra), "6min30s", "6m30" e aspas curvas do celular. Teste QA32.
- Hyrox: "Limpar os tempos das estações" deixava a mensagem de erro e a borda vermelha no campo vazio.
- Hyrox: a troca de categoria sem plano na tela não era anunciada (a região ao vivo ficava dentro do resultado escondido); saiu de lá (WCAG 4.1.3).
- Hyrox: a mensagem de ritmo dizia "não sobra tempo para as estações" quando sobravam minutos; agora diz "não sobra pelo menos 1 minuto para cada uma das 8 estações".
- Hyrox: "têm aula no formato da prova" incluía a OBox, e o Wellhub só diz "Hyrox"; agora "têm aula de Hyrox". Link para o Hyrox em Santana de Parnaíba.
- Condomínio: o texto dizia que todo grupo "bem coberto" tem exercício em que dá para aumentar a carga; não vale para o abdômen (peso do corpo) nem para o cardio. Texto e resumo ajustados; a lógica não mudou.
- Condomínio: na impressão, "Sessão curta." saía branco no branco, e exercícios riscados e links, claros demais.
- Condomínio: ao voltar para a página, "Halteres" marcado e campo de peso escondido.
- Condomínio: peso do halter inválido não era anunciado ao leitor de tela, e a dica seguia cinza; agora anuncia e fica vermelha. O anúncio do resultado diz os dias e a sessão.
- Condomínio: `?eq=halteres,%20banco` perdia o banco por causa do espaço.

**Pendente (decisão do Renato ou dado):**
- Hyrox: trenós "50 m (2 × 25 m)" na calculadora e em `estacoes-do-hyrox.md` e `hyrox-barueri.md`. O resumo de uma busca na web fala em 4 × 12,5 m, mas nenhuma página pôde ser aberta (hyrox.com, hyroxdach.com, redbull.com e puma.com bloqueados). O total de 50 m não muda. Cargas e regras também seguem sem reconferência.
- Hyrox: "45:00" na meta vira 45 horas; "6.5" vale 6:30; ao editar um campo, o plano antigo segue na tela até montar de novo; nome acessível das transições com cerca de 200 caracteres.
- Condomínio: equipamento que só aparece no exercício cortado da sessão curta não é citado em "Marcou e não entrou"; "as pernas são o primeiro limite" segue sem fonte.
- Aviso de cookies: no iPhone 13, na primeira visita, cobre "Individual" e "Dupla" do Hyrox.
- Não testado: iPhone e Android reais com leitor de tela, teclado virtual.

### Rodada 33 — 31/12/2026: academia perto de casa ou do trabalho e buscador Wellhub e TotalPass

**Funcional (Playwright, build local):** cerca de 620 mil verificações contra implementação independente: no caminho, 4.748 buscas e 6.888 com horário (12 relógios, virada do ano e feriados de 2027); no buscador, 828 filtros com "Mostrar mais" até o fim e 22.215 duplas. 608 links internos (200). Sem erro de console. Depois das correções, repetido no build novo.

**Mobile e acessibilidade (Pixel 7, iPhone 13 emulado, 320 px, 640×400 = zoom 200%, axe):** axe 0 em todos os estados, sem estouro de largura, foco sempre visível; "Mostrar mais" e "Limpar filtros" levam o foco ao lugar certo.

**Cálculos e fontes:** 17 casos do caminho e 247 filtros mais 10 duplas refeitos: 0 divergências de conta. As páginas de **todas as 128 unidades com benefício** (162 páginas) foram abertas em 31/12/2026; os 10 planos do Wellhub e os 11 do TotalPass conferem, inclusive Starter, Diamond e Diamond+ (pendentes desde a rodada 26).

**Corrigido:**
- TotalPass mais barato que o publicado no guia: Primax (TP 2 → TP 1+), Forja (TP 1+ → TP GO), Inspire Pilates (TP 2+ → TP 2), Cathéo Fight (TP 2+ → TP 1+), Unika CF (TP 3 → TP 2+). Fichas e guias.
- Wellhub: o buscador aplicava o plano mínimo da unidade a todas as aulas, mas a página do Wellhub separa "Incluso no plano X" de "A partir do plano Y". Campo novo `planos_modalidade` na ficha e `minimoDe` em `src/lib/beneficios.ts`: MaxFit, Primax, Dekster, The Bravus, Studio Cardiobike, Arena Soccer Grass e Pure Pilates Rua da Prata. Stone Studio, Quali e Voll Bethaville passam a Gold (nenhuma atividade entra no plano do cabeçalho). Teste QA33.
- Tecfit, Equilíbrio e Movimento, Liffe e Voll Jardim Silveira: a musculação saiu da lista do Wellhub e das fichas. Wellhub com musculação: 54 → 50.
- Academia Para Mulheres Barueri está no Wellhub (Silver); a ficha dizia que não tinha sido encontrada.
- Listas de atividades de 12 fichas atualizadas (HIIT na Bluefit Alphaville e nas Panobianco, bike na Gaviões; "Treino Híbrido" saiu de 4 academias). "Artes marciais", "capoeira" e "wrestling" contam como lutas. "Cross training" passa a contar no CT Workout e na The Bravus: o Wellhub trocou "Crosstrain" por esse nome. Templo SA no TotalPass: só Hyrox na lista.
- Caminho: o título dizia "Nenhuma academia dentro dessa distância" quando havia, mas fechada no horário. Teste QA33.
- Caminho: ao buscar sem origem, a mensagem aparecia e o campo com erro ficava fora da tela (duas rolagens brigando).
- Caminho: "dia útil" podia cair em feriado municipal; a mensagem de localização continuava depois de escolher um ponto da lista.
- Caminho, condomínio, Hyrox e abertas: a rolagem animada ignorava "reduzir movimento". Teste QA33.
- Buscador: borda dos botões não selecionados de 1,20:1 para mais de 3:1.

**Pendente (decisão do Renato ou dado):**
- Academia Para Mulheres: o Wellhub lista musculação, mas descreve um circuito. Hoje não conta como academia de musculação. S & L Studio Pilates: o texto do Wellhub fala em musculação, e a lista de atividades, não.
- Descrição de `/guias/personal-trainer-tecfit-alphaville/` ainda diz "une musculação" (proposta enviada).
- Templo SA lista Hyrox no TotalPass: avaliar na próxima revisão de `/modalidades/hyrox/`.
- Arena Soccer Grass: beach tennis só no Diamond e futevôlei no Gold+; o filtro junta os dois em "areia", e o cartão explica.
- 24h Premium: as duas fontes mostram quarta das 7h às 15h e quinta e sexta fechadas; parece grade de fim de ano. Reconferir em janeiro.
- Buscador: ao abrir uma ficha e voltar, "Mostrar mais" pode recomeçar em 12 se o navegador não guardar a página. Conferir em celular real.
- Não testado: iPhone e Android reais com leitor de tela; página de planos do Wellhub (403).

### Rodada 34 — 01/01/2027: academias abertas (domingo e 24h) e diária e aula experimental

**Funcional (Playwright, build local):** abertas com 8.760 buscas e 129.803 verificações contra implementação independente (janeiro, Carnaval, todos os feriados de 2027 e vésperas), 0 divergências; diária com 2.783 verificações; relógio simulado em 11 instantes e 4 fusos; 230 links internos (200). Repetido no build novo depois das correções.

**Mobile e acessibilidade (Pixel 7, iPhone 13 emulado, 320 px, 640×400 = zoom 200%, axe):** axe 0, sem estouro, foco sempre visível, contraste acima de 4,5:1.

**Cálculos e fontes:** 25 buscas e 14 telas refeitas. 78 páginas do Wellhub e do TotalPass e 17 sites oficiais abertos em 01/01/2027. Feriados de 2027 conferidos no decreto de Barueri.

**Corrigido:**
- Diária: a comparação com a mensalidade da Ironberg tinha sumido desde 29/12 (o plano virou "Global Mensal" e o código procurava "Sem fidelidade" só no nome). `planoSemFidelidade` em `src/lib/acesso.ts`. Teste QA34.
- Dia fechado aparecia como "a confirmar": 80 fichas tinham o domingo (e, em parte delas, o sábado ou outro dia) vazio, mas todas as fontes da ficha dizem "Fechado" ou "Não abre". Agora `horario_status: fechado`. No domingo, a lista "a confirmar" caiu de 33 para 3 (Gaviões, VoiFit e Forja). Teste QA34. Textos de cinco fichas acertados.
- Preços da Smart Fit mudaram no site (página renderizada, 01/01/2027): Black a R$ 159,90 em todas (acabou a promoção de R$ 139,90); Fit a R$ 149,90 no Parque Shopping e na Estrada das Pitas; Carrefour e Sodimac com primeiro mês grátis e adesão de R$ 9,90. Seis fichas, guias, preços e comparativos. O Plano Smart continua fora da tela (só existe oculto no código da página).
- Calendário: o campo aceitava datas depois de 2027 e tratava 01/01/2028 como dia comum. Limite em 31/12/2027 e feriado incluído. Teste QA34.
- Abertas: página aberta na virada da meia-noite aceitava o dia anterior; texto falava de feriado de 2026; "próximo feriado" vencia entre builds.
- Abertas: em 26/3 e 27/5, avisa que o guia não conferiu o feriado em Santana de Parnaíba.
- Abertas: atalho rola até o resultado; feriado com hora oferece "Dia seguinte"; erro de data deixa o campo inteiro na tela (320 px).
- Diária: "Ver todas" fica logo abaixo do resumo (a 320 px, de 679 px para 227 px); no feriado, diz quantas têm o horário a confirmar; hora sem data pede a data; trocar as idas não repete o anúncio.
- Lista de academias: aspas no endereço do filtro quebravam o script. Teste QA34.
- Ironberg: a citação "inclusive nos feriados" saiu do site da rede; trocada por "24 horas, todos os dias", do site da unidade. SkyFit Romeiros: o cartão passa a citar o Wellhub, fonte do horário usado.

**Pendente (decisão do Renato ou dado):**
- VoiFit: a página da unidade no site da rede dá 404 e ela não aparece nos cartões da home; Wellhub e TotalPass seguem listando. Confirmar se continua na rede.
- 24h Premium: as fontes seguem com grade que parece de fim de ano (qui e sex fechadas). Reconferir depois de 04/01.
- Carnaval (08 e 09/02): é ponto facultativo; a ferramenta trata como dia comum. Avisar que pode haver horário especial?
- Calendário municipal de Santana de Parnaíba: site da prefeitura bloqueado.
- Day Pass da Ironberg (R$ 120) e passe diário da Smart Fit (R$ 29,90): páginas bloquearam a leitura hoje; valem as conferências anteriores.
- Não testado: iPhone e Android reais com leitor de tela.
