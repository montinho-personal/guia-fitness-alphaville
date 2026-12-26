# Análise de experiência e conversão — 26/12/2026

Pedido do Renato: análise completa do site como usuário e como especialista, com tudo o que pode melhorar a experiência e o clique para o Montinho.

**Como foi feita.** Três especialistas usaram o site em produção no celular (Pixel 7 e tela de iPhone 13): jornada do usuário (6 jornadas completas), conversão (42 páginas inventariadas, 9 ferramentas usadas até o resultado, 8 destinos no montinhopersonal.com.br) e conteúdo, busca e velocidade (286 URLs do sitemap, 17 fichas e 12 guias lidos, 8 páginas medidas em 3G e 4G lentos). Nada foi enviado por WhatsApp nem formulário.

**Limites.** Sem dados reais de cliques: o plano do Supermetrics só libera 2 propriedades do Analytics e 2 do Search Console, e o Guia Fitness não está entre elas. YouTube e mapa não carregam no ambiente de teste. iPhone simulado, sem Safari real. Desktop não testado.

**Resumo.** O site é rápido, honesto e tem ferramentas que o mercado não tem. Mas parece um documento, não um app: quem chega com uma pergunta de 5 segundos encontra de 6 a 77 telas de texto. E o convite para falar com o Montinho quase nunca aparece na hora em que a pessoa teria motivo para clicar.

---

## Parte 1 — Conversão: o que faria a pessoa clicar

### Por que hoje se clica pouco

1. **A barra fixa do WhatsApp não aparece para quem não responde ao aviso de cookies.** Mesmo depois do "Aceitar", só aparece numa nova rolagem. Na ficha comum de academia ela é o único contato.
2. **Nenhum contato com o Montinho na primeira tela de nenhuma página.** Na home o primeiro link está 15 telas abaixo; nos guias de personal, entre 74% e 85% da página.
3. **A melhor oferta está escondida.** "Aula experimental grátis" só existe na ficha da Arena 18, como link de texto de 15 px. No resto do site o convite é "conversar" ou "conhecer o atendimento presencial": sem oferta, sem "grátis", sem "sem compromisso".
4. **O momento de maior intenção é desperdiçado.** Depois do resultado da calculadora de preço, do quiz e do comparador, o convite é genérico e a mensagem do WhatsApp não leva o que a pessoa acabou de escolher.
5. **A prova fica longe do botão.** A vitrine de antes e depois é boa e real, mas a barra e o bloco "Quem mantém" não têm foto, número nem frase dele. O visitante lê "Montinho" sem saber quem é.
6. **A origem se perde.** Quem vai do guia ao site dele e clica lá no WhatsApp manda "Vim pelo seu site".

### As 10 mudanças, em ordem de impacto

**1. Aula experimental grátis como oferta padrão do portal.**
- Barra e blocos — ATUAL: "Falar com o Montinho no WhatsApp" / "Conhecer o atendimento presencial" + "Conversar no WhatsApp".
- PROPOSTA A: "Agendar aula experimental grátis". B: "Quero minha primeira aula grátis". C (se a gratuidade for só na Arena 18): "Perguntar horários ao Montinho".
- Linha sob o botão (não existe hoje): "Abre o WhatsApp com a mensagem pronta. Você fala direto com o Montinho, sem compromisso."
- Depende do Renato: a aula grátis vale em condomínio e em casa ou só na Arena 18?

**2. Consertar a barra fixa.**
- Mostrar mesmo com o aviso de cookies aberto (ou logo após a resposta, sem exigir nova rolagem).
- Reduzir de 123–166 px (15% a 20% da tela) para cerca de 60–84 px: uma linha + botão.
- Foto redonda do Montinho de 40 px.
- Esconder quando já há um botão de WhatsApp do conteúdo na tela (hoje aparecem dois botões verdes juntos).
- Texto próprio nas 13 ferramentas, comparativos e Tamboré, que hoje usam o genérico "Quer conversar com o Montinho?".
- Ficha comum — ATUAL: "Vai treinar na Ironberg Alphaville?" / "Pergunte ao Montinho se dá para te acompanhar lá ou em outro lugar". PROPOSTA: "Quer personal na Ironberg Alphaville?" / "O Montinho confirma se pode atender lá; se não, no seu condomínio ou na Arena 18".
- Depois de 2 páginas sem clique, recolher para uma pílula em vez de repetir a barra cheia.

**3. Convite dentro do resultado da calculadora de preço de personal.**
- ATUAL: bloco genérico; mensagem "quero saber como funciona o atendimento presencial".
- PROPOSTA: no cartão do resultado: "Essa é a faixa de referência. O valor do Montinho para o seu caso sai em uma mensagem." Botão: "Pedir o valor para 3× por semana no condomínio". Mensagem com cidade, local e frequência escolhidos.

**4. Cartão do Montinho nas fichas comuns de academia** (hoje só têm a barra; são a maior parte das páginas).
- Logo após "Dados principais", com o rótulo "publicidade da casa".
- Título: "Quer treinar com personal na {academia}?"
- Texto: "O Montinho, que mantém este guia, atende na Arena 18, em condomínios e em casa. Em outras academias, depende das regras do local: pergunte e ele confirma."
- Botão: "Perguntar ao Montinho sobre a {academia}". Mensagem com o nome da academia.

**5. Arena 18: transformar o link de 15 px em cartão principal.**
- Título: "Aula experimental grátis de musculação na Arena 18". Botão: "Agendar minha aula grátis".
- Repetir no cartão "Destaque" das listas, do quiz e do comparador, que hoje não diz por que é destaque nem tem botão.

**6. Home: o Montinho perto do topo.**
- Legenda na foto da capa: "Montinho, personal trainer em Alphaville, mantém este guia".
- Faixa curta após a busca: "Quer ajuda para escolher e começar? [Falar com o Montinho] · 1ª aula experimental grátis".
- No bloco "Quem mantém", inverter a hierarquia: WhatsApp vira o botão grande, o site vira link. Tirar o "Seguir no Instagram" de dentro do bloco (terceira saída que compete).
- Título alternativo, com a história dele: "Eu pesava 40 kg a mais. Hoje ajudo quem mora em Alphaville a não desistir."

**7. Mensagem do bloco "Quem mantém" com o assunto da página.** Hoje manda sempre "atendimento presencial", enquanto a barra da mesma página já usa o tema certo (emagrecer, domicílio, Hyrox). É ajuste de código (`src/lib/cta.ts`).

**8. Guias de personal: convite depois da "Resposta direta", não só no fim.**
- "Procurando personal em Alphaville agora? O Montinho, que mantém este guia, atende em casa, no condomínio e na Arena 18. [Perguntar horários]"
- No bloco do vídeo, o botão principal vira "Falar com o Montinho"; Instagram vira link.
- No guia de personal feminino: trocar a foto do Montinho sem camisa pela transformação de uma aluna e subir o bloco com prova feminina.

**9. Quiz, comparador e calculadora de custo com convite no resultado.**
- Quiz: "Decidiu por uma delas? O Montinho monta seu treino de início e diz se consegue te acompanhar lá. [Enviar meu resultado ao Montinho]"
- Comparador: hoje não tem contato nenhum, nem com a Arena 18 selecionada.
- Modelo a copiar: Hyrox, treino no condomínio, presencial ou online e perto de casa já mandam o contexto na mensagem.

**10. Página /montinho/ como página de venda curta.** Hoje é um índice de links, sem foto, prova nem oferta, com o WhatsApp a 71% da página. Ordem proposta: foto + título + botão na primeira tela; três fatos reais; vitrine de alunos; onde atende; modalidades com botão próprio; perguntas (quanto custa, como é a primeira aula).

### Prova e redução de risco junto ao botão
- Foto de rosto na barra, no bloco e em /montinho/.
- Linha de credenciais reais: "−40 kg na própria transformação · mais de 20 anos de musculação · responde pessoalmente" (confirmar os números).
- Um cartão de antes e depois dentro do bloco "Quem mantém" nas páginas sem a vitrine completa.
- "Sem compromisso. Se não fizer sentido, ele te indica o melhor caminho, inclusive treinar sozinho."
- "Como é a primeira aula", em 3 passos (roteiro real do Renato).
- Iscas de baixo risco que já existem no site dele: revisão de execução grátis por vídeo; diagnóstico.

### Como medir
- Padronizar a referência da mensagem em `{página}:{posição}:{variante}` e incluir em todas (a da aula experimental não tem).
- Eventos novos: barra vista, bloco visto, resultado de ferramenta. Sem "barra vista" não há taxa de clique.
- Planilha simples do Renato: data, referência, virou aula?, virou aluno? É a única medida de aluno, não de clique.
- Um teste por vez, 3 a 4 semanas: (1) texto da barra, (2) cartão na ficha, (3) convite na calculadora de preço.
- No site do Montinho: quando a visita vem do guia, a mensagem do WhatsApp dizer "Vim pelo Guia Fitness Alphaville".

---

## Parte 2 — Experiência do usuário

### Os 10 maiores problemas

1. **Ficha sem foto, mapa, botões nem "aberta agora".** A primeira tela é texto e três linhas de assinatura. "Abrir no Google Maps" é link de texto na 5ª tela; telefone e site da academia quase não aparecem. A ordem põe "As fontes não batem" antes do preço e "Onde fica" depois de "Fontes". Proposta: selo "Aberta agora · fecha às 23h", preço em destaque, 4 botões (Rota, Ligar/WhatsApp da academia, Site, Compartilhar), reordenar e recolher fontes.
2. **Página de preços com a coluna do preço cortada no celular.** E uma tabela de 115 linhas de academias sem preço. Proposta: lista ordenada por preço, valor grande à direita, filtros por região e faixa.
3. **Listas intermináveis e sem ordenação.** `/academias/` tem 77 telas; musculação, 46; personal externo, 47; Wellhub, 33. Só o nome do cartão é clicável. "Mensalidade: não confirmada" em cerca de 90% dos cartões passa sensação de guia vazio. Proposta: cartão compacto inteiro clicável, "mostrar mais" a cada 12, ordenar por distância, preço e horário.
4. **Texto demais antes da ferramenta.** O formulário começa depois de uma tela inteira. Vindo da home com filtro, a lista abre no topo, a 2 telas do primeiro resultado. Proposta: controles logo abaixo do título; "Resposta direta" depois do resultado.
5. **Aviso de cookies e barra de WhatsApp tomam a tela.** O aviso cobre 20% a 25% da primeira tela. Proposta: faixa fina de uma linha.
6. **Comparador não cabe na tela com 2 academias e não conclui.** Sem destaque de quem ganha em cada linha, preço na penúltima linha. Proposta: duas colunas de 50%, preço primeiro, melhor valor em verde, resumo no topo.
7. **Quiz que é filtro.** Resultado em ordem alfabética, sem link nenhum nos cartões. Faltam orçamento, ponto de partida e nível. Proposta: uma pergunta por tela, Top 3 com motivo e botões.
8. **Guia "personal feminino" não entrega uma personal mulher** e mostra foto do Montinho sem camisa na 2ª tela.
9. **Calculadora de preço com faixa larga demais** (R$ 550 a R$ 3.300; 2× e 3× dão o mesmo valor).
10. **Home não ajuda quem chegou agora.** "Com fonte e data" é benefício do editor. Proposta: título de benefício e 4 atalhos (Perto de mim, Abertas agora, Mais baratas, Aceitam meu Wellhub/TotalPass); 6 guias em vez de 29.

### Detalhes menores
- **Navegação:** cabeçalho não é fixo; "Mapa", "Preços" e "Wellhub/TotalPass" fora do menu; sem índice nas páginas longas; sem compartilhar nem favoritos.
- **Busca:** "ironberg preço" e "ironberg diária" não acham a ficha (exige todos os termos); "crosfit" dá nada (sem tolerância a erro); ferramentas saem com etiqueta "Guia"; dica de teclado de desktop no celular.
- **Ficha:** tabela "Quanto custa" corta a coluna de condições na Ironberg; "O que ainda não confirmamos" aparece vazio; guia relacionado repetido na Ironberg; Smart Fit Sodimac cita o plano Smart no texto e não na tabela; "Outras opções" em ordem alfabética (CrossFit Barueri sugere clínica de fisioterapia).
- **Abertas:** falta atalho "Agora"; "Feriados" escolhe o feriado de hoje; Arena 18 no topo quebra a ordem "fecha mais tarde".
- **Perto de casa:** Arena 18 (1,5 km) antes de academia a 800 m; cartões sem preço, horário nem "Rota".
- **Mapa:** exige toque para carregar; sem filtros; tabela de 128 endereços abaixo.
- **Wellhub/TotalPass:** seletor de plano sem o preço do plano.
- **Home:** dois convites quase iguais colados ("Ver onde dá" e "Quero testar…"); "Conferido em 22.12" no topo e cartões com "13 nov".
- **Toque e leitura:** 60 a 200 alvos com menos de 32 px por página; muito texto em 12–13 px.

---

## Parte 3 — Conteúdo, do ponto de vista de quem treina

1. **Falta a sala de musculação.** Nenhuma das 128 fichas cita rack, gaiola, halter mais pesado, leg press ou marca de aparelho. Todas as 191 fontes são "fonte pública"; o nível "visita" nunca foi usado. Proposta: bloco "Sala de musculação" por visita datada do Montinho, começando pela Arena 18 e pela Ironberg.
2. **A Arena 18 é a vitrine e uma das fichas mais fracas:** mensalidade não confirmada, sem foto da sala, regras das quadras pendentes. Com a ficha fraca, o destaque parece só anúncio.
3. **Lotação por horário**, que o próprio site admite faltar. Fonte: observação datada.
4. **"Treinei lá" / opinião do Montinho** em 3 linhas nas fichas grandes: para quem serve, pico, o que ele faria lá. É o que agregador nenhum copia e leva ao WhatsApp naturalmente.
5. **Enchimento:** "O que observar" repete endereço e horário; frases-molde em 10 a 19 fichas; até 34% de semelhança entre pares.
6. **Guias:** respondem logo e os bons têm números próprios. Mas 71 dos 117 são de personal trainer (parece fazenda de captação), a mesma foto de antes e depois está em 89 guias (até gestantes e idosos), e falta opinião "de sala".
7. **Calculadora Hyrox:** divide o tempo igual entre as 8 estações, transições escondidas em zero, sem conversão para km/h da esteira.
8. **Treino no condomínio:** raso para quem já treina (barra fixa marcada não entrou; dia 1 com halter mesmo havendo barra e suporte); não pergunta o halter mais pesado nem o tempo por sessão.
9. **Coerência editorial:** "Sobre" promete publicidade "no máximo uma vez por página" (são 5 na Arena 18); a política diz "não publicamos depoimentos" (a vitrine tem); "revisão humana" sem revisor nomeado. Proposta: ajustar os textos e assinar "Revisado por Renato Montinho, personal trainer", com foto e mini-bio (sem citar conselho).

### Ideias novas, em ordem de valor
1. "Aberta agora" em todo cartão e ficha (os dados já existem).
2. "Perto de mim" na home e na lista (a conta já existe na ferramenta de caminho).
3. Botões de ação na ficha.
4. Fotos: pelo menos uma por ficha.
5. Lista/Mapa com filtros.
6. Ordenar por preço e "mais baratas da região".
7. Opinião do Montinho por ficha.
8. "Tem o aparelho?" (busca por equipamento; depende do inventário).
9. Wellhub/TotalPass ou plano direto: o que sai mais barato (os dados já estão no site).
10. Favoritos e "comparar" direto do cartão, sem cadastro.
11. Treino do condomínio e plano do Hyrox enviados por WhatsApp.
12. Roteiro "teste 3 academias em uma semana" com as diárias e experimentais.
13. Custo de sair antes (multa de fidelidade por rede).
14. Guias: estacionamento por academia; quem treina às 5h; contrato e cancelamento por rede.

---

## Parte 4 — Velocidade

Excelente. Tela principal carregada em menos de 1,7 s mesmo em 3G, sem saltos de layout, 140 a 180 KB por página, nenhum rastreador antes do aceite.

Três ganhos possíveis:
1. **Fontes:** 100 KB, de 55% a 70% do peso de cada página, e o texto pisca ao trocar de fonte. Pré-carregar ou usar fonte do sistema no corpo.
2. **YouTube:** player inteiro carregado em 104 guias. Trocar por imagem com botão; o player só entra no clique.
3. **Listas e vitrine:** paginar as listas; recomprimir as fotos da vitrine (uma tem 184 KB).

---

## O que manter (melhor que o mercado)

- Fonte e data em cada dado, "as fontes não batem", "não confirmada" em vez de chute.
- Plano mínimo do Wellhub e do TotalPass por unidade e "qual plano cobre as duas".
- Regras de personal externo, diária e experimental com preço e regra.
- "Aberta até o fim do meu treino", com feriados.
- Ferramentas sem cadastro, com o estado no endereço.
- Mensagens de WhatsApp com contexto nas ferramentas Hyrox, condomínio, presencial ou online e perto de casa.
- A vitrine de transformações e a publicidade sempre rotulada.

---

## O que só o Renato pode dar

1. A aula experimental grátis vale em condomínio e em casa, ou só na Arena 18?
2. Foto de rosto (barra e blocos) e 2 ou 3 fotos atendendo, com autorização.
3. Confirmar os números do site dele antes de repetir aqui: "+20 anos de musculação", "−40 kg", "100+ alunos".
4. Roteiro real da primeira aula e tempo típico de resposta.
5. Nota e número de avaliações no Google, e se pode citar.
6. Decisão sobre "no máximo uma publicidade por página" em /sobre/ (já não é verdade; precisa mudar antes de somar convites).
7. Destaque da Arena 18 fora de ordem nas listas por distância e por horário: manter no topo ou só marcar o selo?
8. Visitas para o inventário de sala (Arena 18 e Ironberg primeiro) e fotos da Arena 18.
9. Se aceita publicar um "a partir de" do próprio preço na calculadora.
10. Se aceita mudar a mensagem do WhatsApp no site dele quando a visita vem do guia.

---

## Ordem sugerida de trabalho

- **Pacote 1 — conversão sem depender de dado novo:** barra fixa (cookies, altura, colisão, texto por ferramenta); cartão do Montinho na ficha comum; convite no resultado da calculadora de preço, do quiz e do comparador; mensagem do bloco com o assunto da página; referência em todas as mensagens; eventos de "visto".
- **Pacote 2 — ficha e listas:** "aberta agora", botões de ação, reordenar seções, cartão compacto com "mostrar mais", preços em lista, comparador em duas colunas.
- **Pacote 3 — com material do Renato:** oferta da aula grátis em todo o site, foto e credenciais, página /montinho/, home, textos de /sobre/.
- **Pacote 4 — conteúdo de sala:** inventário de musculação, lotação, opinião do Montinho, fotos.
- **Pacote 5 — polimento:** busca tolerante, fontes, YouTube sob clique, quiz de verdade, Hyrox e condomínio mais fundos.

---

## Andamento

**Pacote 1 — feito em 26/12/2026** (o Renato disse "pode começar"):
- Barra fixa: aparece mesmo com o aviso de cookies aberto (o aviso sobe para cima dela); altura no celular caiu de 123–166 px para cerca de 97 px; sai da tela enquanto um botão de WhatsApp do conteúdo está visível; texto próprio nas 13 ferramentas e no Tamboré; evento `barra_whatsapp_vista`.
- Componente `ConviteMontinho` (publicidade da casa, botão verde, nota "sem compromisso", referência na mensagem): ficha comum de academia ("Quer treinar com personal na {academia}?", pergunta se ele consegue acompanhar lá); Arena 18 ("Aula experimental grátis de musculação na Arena 18", dado da ficha); resultado da calculadora de preço (mensagem com local, formato e frequência), do quiz (com as academias do resultado) e do comparador (com as academias comparadas).
- Bloco "Quem mantém": a mensagem do WhatsApp leva o assunto da página; referência `{página}:bloco`; evento `convite_montinho_visto` para todos os convites.
- Não feito no pacote 1, por depender do Renato: "grátis" fora da Arena 18, foto e credenciais, frase de /sobre/ ("no máximo uma vez por página").

**Aula experimental grátis — confirmado pelo Renato em 26/12/2026: vale em todo lugar** (casa, condomínio e Arena 18). Entrou na nota de todos os convites, no bloco "Quem mantém" e na barra padrão.

**Pacote 2 — feito em 26/12/2026:**
- Selo "Aberta agora · fecha às 23h" (`src/lib/agora.ts`, `AbertaAgora.astro`), calculado no aparelho com o mesmo motor do buscador de abertas; em feriado sem grade confirmada diz "Feriado hoje: confirme o horário".
- Ficha: selo, mensalidade em destaque e botões Rota, Ligar (só com DDD), Site, Horários e Compartilhar no topo; planos em blocos no celular (a coluna "Condições" não corta); "As fontes não batem" depois do preço; fontes recolhidas em "Fontes desta ficha (N)"; guia relacionado repetido removido; "Outras opções" prioriza o mesmo tipo de lugar.
- Lista `/academias/`: cartão compacto e inteiro clicável (mediana de 354 px para 181 px), 12 por vez com "Mostrar mais", ordenar (padrão, abertas agora, menor mensalidade), chip "Aberta agora", comparativo em tabela recolhido. De 77 para 9,9 telas ao abrir.
- Preços: lista por menor preço com o valor grande à direita, filtros de região e faixa, as 114 sem preço recolhidas com busca. De 27 para 17,9 telas.
- Comparador: cabe no celular com 2 academias, critério em faixa, mensalidade primeiro, ✓ só em diferença objetiva (nunca quando um lado é "a confirmar"), resumo em até 3 frases, "Mostrar só as diferenças", rola até o resultado.
- Pendências deste pacote: a prosa e o FAQ de preços ainda dizem "tabela" (agora é lista); a ferramenta de diária ainda diz que "local, horário e valor são combinados na conversa"; mapa na ficha e foto ficam para o pacote 3/4.

**Pacote 3 — feito em 26/12/2026, com o material que já existia no repositório** (o Renato disse "pode seguir"):
- Rosto do Montinho (recorte da foto da capa, `montinho-rosto.jpg`) na barra, em todos os convites e no bloco "Quem mantém".
- Bloco "Quem mantém": o botão principal virou o WhatsApp ("Agendar aula experimental grátis"); o site e o Instagram ficaram como links.
- Home: convite logo depois do bloco de diária ("Quer ajuda para escolher e começar?", ref `home:topo`).
- Guias de personal (todos os `personal-trainer-*`): convite depois da "Resposta direta", com a cidade ou a academia no título (ref `guia-{id}:topo`).
- `/montinho/`: foto na Arena 18, três fatos, botão na primeira tela, vitrine de alunos, 5 perguntas (grátis, preço, academia do aluno, dieta, online) e botão no fim.
- `/sobre/` e política editorial: saiu "no máximo uma vez por página" e "não publicamos depoimentos"; entrou o que vale hoje (toda chamada identificada; relatos só na vitrine do Montinho).
- Ferramenta de diária: a nota agora diz que a aula experimental é grátis.
- Continua dependendo do Renato: foto de rosto melhor (a atual é um recorte), números ("+20 anos", "−40 kg", "100+ alunos"), roteiro da primeira aula e tempo de resposta, nota do Google, troca da foto no guia de personal feminino.

**Pacote 5 — feito em 26/12/2026** (o Renato disse "pode seguir para o pacote 5"):
- Busca: tolera erro de digitação ("crosfit", "pilatis"); com dois termos ou mais, um pode faltar se o outro está no título ("ironberg diária" acha a ficha); fichas indexadas com "preço", "diária" e "horário" quando têm o dado; ferramentas com a etiqueta "Ferramenta".
- Vídeo sob clique (`VideoClique.astro`): capa local com botão; o YouTube só é chamado depois do toque. Política de privacidade ajustada.
- Fontes: as duas fontes latinas pré-carregadas.
- Quiz "Qual academia": uma pergunta por tela (região, modalidade, horário, orçamento, agregador), Top 3 por pontuação com motivos e ressalvas, "Comparar as 3", link do resultado. Empate segue ordem alfabética (os testes antigos exigem); a Arena 18 segue em primeiro com o selo.
- Calculadora Hyrox: transições visíveis (começam em 0:00, sem padrão inventado), km/h da esteira ao lado do ritmo, tempo próprio por estação aberto, aviso com números quando não cabe na meta.
- Treino no condomínio: corrigidos dois defeitos (barra fixa marcada não entrava; barra com suporte não entrava no agachamento); "Marcou e não entrou na semana" com o motivo; sessão curta; halter mais pesado só na mensagem do WhatsApp.
- Para o Renato decidir: no quiz, se a região vira exigência e como desempatar; no condomínio, agachamento com barra no dia 1 e o que a sessão curta corta (hoje sai o último movimento, em geral abdômen e cardio); rótulo "Transições (Roxzone)" no Hyrox.
- Não atualizado: docs/calculadora-hyrox.md, docs/treino-condominio.md e o texto de `src/lib/ferramentas.ts` que ainda diz "o teste filtra".

**Quiz, rodada 2 — 26/12/2026** (pedido do Renato: "Deixa claro as academias da região e deixa as outras por ordem de mais próximas" e "algo sobre o trajeto de casa para trabalho... e vice versa"):
- A região deixou de dar pontos e virou divisor: "Na sua região: {região}" (por pontuação) e "Fora da sua região, da mais próxima para a mais distante" (só por distância em linha reta, com a distância no cartão).
- Trajeto opcional na pergunta 1 (de onde sai, para onde vai; mesmos pontos de `academia-perto-de-casa-ou-do-trabalho`): selos "Perto de casa", "Perto do trabalho", "No caminho · desvio de X" ou "Fora do trajeto", pela `analisar()` de `src/lib/caminho.ts`, raio de 1,6 km; vale 2 pontos; link para a ferramenta de trajeto já preenchida.
- Sem ponto de casa, a distância parte do centro das academias da região (a tela diz). Arena 18 fora da região escolhida fica no topo do bloco "Fora da sua região", com o selo.

**Itens soltos da análise — 26/12/2026** (o Renato disse "pode seguir": listas longas, texto antes da ferramenta, aviso de cookies):
- Listas de cartões de modalidades e de regiões: cartão compacto e "Mostrar mais" (atributo `data-limite`, script em `Base.astro`). Musculação de 46 para 21 telas; Barueri de 43 para 29.
- Personal externo (47 para 18 telas) e Wellhub/TotalPass (33 para 16): ferramenta na primeira tela, lista de 12 em 12, alvos de 44 px.
- Oito ferramentas com o primeiro controle na primeira tela do celular (de 1,1–1,3 tela para 0,56–0,74); a "Resposta direta" foi para depois do resultado (em abertas e diária, logo abaixo do formulário).
- Aviso de cookies em faixa: de 155 px para 73 px.
- Ainda não feito: cabeçalho fixo e menu; atalho "Agora" nas abertas; cartões de "perto de casa" com preço e rota; filtros no mapa; preço do plano no seletor do Wellhub; faixa da calculadora de preço; frases repetidas nas fichas; textos de 12–13 px; barra em pílula.
