import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { carga, paraSegundos, relogio, porExtenso, plano, textoPlano, mensagemHyrox, type DadosHyrox } from '../src/lib/hyrox.ts';

const D = JSON.parse(readFileSync(new URL('../src/data/hyrox.json', import.meta.url), 'utf8')) as DadosHyrox;
const E = D.estacoes;
const div = (id: string) => D.divisoes.find((d) => d.id === id)!;

test('dados: 8 estações e 10 divisões, com fonte e data', () => {
  assert.equal(E.length, 8); assert.equal(D.divisoes.length, 10);
  assert.match(D.url, /^https:\/\/hyrox\.com\//); assert.match(D.conferido_em, /^\d{4}-\d\d-\d\d$/);
});
test('cargas oficiais do individual', () => {
  assert.deepEqual(['push', 'pull', 'farmers', 'lunges', 'wall'].map((k) => carga(div('open-f'), k)), ['102 kg', '78 kg', '2 × 16 kg', '10 kg', '4 kg']);
  assert.deepEqual(['push', 'pull', 'farmers', 'lunges', 'wall'].map((k) => carga(div('open-m'), k)), ['152 kg', '103 kg', '2 × 24 kg', '20 kg', '6 kg']);
  assert.deepEqual(['push', 'pull', 'farmers', 'lunges', 'wall'].map((k) => carga(div('pro-m'), k)), ['202 kg', '153 kg', '2 × 32 kg', '30 kg', '9 kg']);
});
test('Pro feminino e dupla mista usam as cargas do Open masculino', () => {
  for (const k of ['push', 'pull', 'farmers', 'lunges', 'wall']) { assert.equal(carga(div('pro-f'), k), carga(div('open-m'), k)); assert.equal(carga(div('dupla-mista'), k), carga(div('open-m'), k)); }
});
test('SkiErg, burpee e remo não têm carga', () => { for (const k of ['ski', 'burpee', 'remo']) assert.equal(carga(div('open-m'), k), null); });
test('revezamento misto separa mulheres e homens', () => { assert.match(carga(div('rev-misto'), 'wall')!, /4 kg \(mulheres\) ou 6 kg \(homens\)/); });

test('paraSegundos: meta de prova', () => {
  assert.equal(paraSegundos('1:30', 'prova'), 5400); assert.equal(paraSegundos('1:30:00', 'prova'), 5400);
  assert.equal(paraSegundos('90', 'prova'), 5400); assert.equal(paraSegundos('1h30', 'prova'), 5400); assert.equal(paraSegundos('2h', 'prova'), 7200);
  assert.equal(paraSegundos('1:15:30', 'prova'), 4530);
});
test('paraSegundos: ritmo', () => { assert.equal(paraSegundos('6:15', 'ritmo'), 375); assert.equal(paraSegundos("5'30", 'ritmo'), 330); assert.equal(paraSegundos('6', 'ritmo'), 360); });
test('paraSegundos: entradas inválidas', () => { for (const t of ['', 'abc', '6:75', '1::3', '-5']) assert.equal(paraSegundos(t, 'ritmo'), null); });
test('relogio e porExtenso', () => {
  assert.equal(relogio(375), '6:15'); assert.equal(relogio(5400), '1:30:00'); assert.equal(porExtenso(5400), '1h30min'); assert.equal(porExtenso(4530), '1h15min30s'); assert.equal(porExtenso(330), '5min30s');
});

test('plano padrão: sobra da meta dividida por igual e total igual à meta', () => {
  const p = plano({ metaSeg: 5400, ritmoSeg: 360 }, E);
  assert.equal(p.ok, true); assert.equal(p.corridaTotal, 2880); assert.equal(p.estacoesTotal, 2520); assert.equal(p.mediaEstacao, 315);
  assert.equal(p.total, 5400); assert.equal(p.diferenca, 0); assert.equal(p.segmentos.length, 16);
  assert.equal(p.segmentos[0].acum, 360); assert.equal(p.segmentos[1].acum, 675); assert.equal(p.segmentos[15].acum, 5400);
});
test('plano com transições: o tempo sai das estações e entra no relógio', () => {
  const p = plano({ metaSeg: 5400, ritmoSeg: 360, transSeg: 480 }, E);
  assert.equal(p.estacoesTotal, 2040); assert.equal(p.mediaEstacao, 255); assert.equal(p.total, 5400);
  assert.equal(p.segmentos[1].acum, 360 + 60 + 255);
});
test('plano com tempos próprios em todas as estações recalcula o total', () => {
  const p = plano({ metaSeg: 5400, ritmoSeg: 360, estacoesSeg: Array(8).fill(300) }, E);
  assert.equal(p.personalizado, true); assert.equal(p.total, 2880 + 2400); assert.equal(p.diferenca, -120);
});
test('plano com parte das estações preenchida: as outras dividem o resto', () => {
  const p = plano({ metaSeg: 5400, ritmoSeg: 360, estacoesSeg: [240, null, null, null, 240, null, null, 480] }, E);
  assert.equal(p.total, 5400); assert.equal(p.segmentos[1].dur, 240); assert.equal(p.segmentos[3].dur, Math.round((2520 - 960) / 5));
});
test('ritmo lento demais para a meta devolve erro com o ritmo-limite', () => {
  const p = plano({ metaSeg: 3600, ritmoSeg: 450 }, E);
  assert.equal(p.ok, false); assert.equal(p.ritmoMaximo, 390); // 1 min por estação desde 23/12/2026: (3600 − 480) ÷ 8 (era 420 com 30 s; 450 até 26/11)
  assert.match(p.erro!, /corrida sozinha leva 1h/);
});
test('limites de entrada', () => {
  assert.equal(plano({ metaSeg: 600, ritmoSeg: 360 }, E).ok, false); assert.equal(plano({ metaSeg: 5400, ritmoSeg: 60 }, E).ok, false); assert.equal(plano({ metaSeg: NaN, ritmoSeg: 360 }, E).ok, false);
});
test('texto do plano e mensagem do WhatsApp', () => {
  const p = plano({ metaSeg: 5400, ritmoSeg: 360 }, E);
  const t = textoPlano(p, div('open-m'), 360);
  assert.match(t, /Hyrox · Individual, Open masculino/); assert.match(t, /1:30:00 {2}Wall Balls/); assert.equal(t.split('\n').length, 18);
  const m = mensagemHyrox(div('dupla-mista'), 5400, 360);
  assert.match(m, /Categoria: Dupla mista\./); assert.match(m, /1h30min, correndo a 6:00 por km/);
  assert.doesNotMatch(mensagemHyrox(null), /Categoria/);
});

// Pacote 5 (26/12/2026): transições visíveis, km/h da esteira e tempo próprio por estação.
import { kmh, fechamento, LIMITES } from '../src/lib/hyrox.ts';
test('P5: ritmo em km/h com 1 casa (3600 ÷ segundos por km)', () => {
  assert.equal(kmh(360), '10,0'); assert.equal(kmh(300), '12,0'); assert.equal(kmh(375), '9,6'); assert.equal(kmh(405), '8,9'); assert.equal(kmh(240), '15,0');
  assert.equal(kmh(0), ''); assert.equal(kmh(NaN), '');
});
test('P5: total = corrida + estações + transições, ao segundo, com e sem tempos próprios', () => {
  for (const meta of [3600, 4530, 5400, 5461, 7200]) for (const ritmo of [270, 333, 360]) for (const trans of [0, 7, 240, 601]) for (const ests of [[], [240], [null, 301, null, null, 97], [300, 300, 300, 300, 300, 300, 300, null]] as (number | null)[][]) {
    const p = plano({ metaSeg: meta, ritmoSeg: ritmo, transSeg: trans, estacoesSeg: ests }, E);
    if (!p.ok) { assert.ok(p.erro && !/-\d|NaN/.test(p.erro), p.erro); continue; }
    assert.equal(p.corridaTotal + p.estacoesTotal + p.transTotal, p.total, `${meta}/${ritmo}/${trans}`);
    assert.equal(p.total, meta); // com estação em branco, o plano fecha na meta
    const est = p.segmentos.filter((s) => s.tipo === 'estacao');
    assert.ok(est.every((s) => s.dur >= LIMITES.estacaoMin));
    est.forEach((s, i) => { const v = ests[i]; assert.equal(s.proprio, typeof v === 'number'); if (typeof v === 'number') assert.equal(s.dur, v); });
    assert.equal(p.segmentos.at(-1)!.acum, p.total);
  }
});
test('P5: tempos próprios que não cabem na meta dão aviso com a soma e quanto falta, sem tempo negativo', () => {
  // corrida 48min + informados 40min = 1h28min; sobram 2min para 4 estações (precisam de 4min): faltam 2min.
  const a = plano({ metaSeg: 5400, ritmoSeg: 360, estacoesSeg: [600, 600, 600, 600] }, E);
  assert.equal(a.ok, false); assert.equal(a.segmentos.length, 0);
  assert.match(a.erro!, /Não cabe na meta de 1h30min/); assert.match(a.erro!, /tempos que você informou \(40min\) somam 1h28min/);
  assert.match(a.erro!, /Sobram 2min para as 4 estações em branco/); assert.match(a.erro!, /Aumente a meta em pelo menos 2min/);
  assert.equal(plano({ metaSeg: 5400 + 120, ritmoSeg: 360, estacoesSeg: [600, 600, 600, 600] }, E).ok, true);
  // Já passa da meta: diz quanto passa, nada de número negativo.
  const b = plano({ metaSeg: 5400, ritmoSeg: 360, transSeg: 300, estacoesSeg: [900, 900, 900] }, E);
  assert.equal(b.ok, false); assert.match(b.erro!, /as transições \(5min\)/); assert.match(b.erro!, /já passa 8min da meta/); assert.match(b.erro!, /pelo menos 13min/);
  assert.doesNotMatch(b.erro!, /-\d/);
  assert.equal(plano({ metaSeg: 5400 + 13 * 60, ritmoSeg: 360, transSeg: 300, estacoesSeg: [900, 900, 900] }, E).ok, true);
  // As 8 preenchidas acima da meta: plano sai, com o aviso de quanto passa.
  const c = plano({ metaSeg: 5400, ritmoSeg: 360, estacoesSeg: Array(8).fill(400) }, E);
  assert.equal(c.ok, true); assert.equal(c.diferenca, 680); assert.match(fechamento(c, 5400), /passa 11min20s da meta/);
});
test('P5: texto copiado e WhatsApp levam km/h, transições e estações informadas', () => {
  const p = plano({ metaSeg: 5400, ritmoSeg: 360, transSeg: 240, estacoesSeg: [300] }, E);
  const t = textoPlano(p, div('open-m'), 360);
  assert.match(t, /corrida a 6:00\/km, 10,0 km\/h · transições: 4min/); assert.equal(t.split('\n').length, 18);
  const m = mensagemHyrox(div('open-f'), 5400, 360, { transSeg: 240, estacoesInformadas: 1 });
  assert.match(m, /Reservei 4min para as transições\. Informei o meu tempo em 1 estação\. Quero ajuda/);
  assert.doesNotMatch(mensagemHyrox(div('open-f'), 5400, 360, { transSeg: 0, estacoesInformadas: 0 }), /Reservei|Informei/);
});
test('P5: página mostra transições fora dos detalhes, com 0:00 explícito, e a nota de ponto de partida', () => {
  const pg = readFileSync(new URL('../src/pages/ferramentas/calculadora-hyrox.astro', import.meta.url), 'utf8');
  const det = pg.slice(pg.indexOf('<details class="hx-det"'), pg.indexOf('</details>'));
  assert.ok(!det.includes('id="hx-trans"')); assert.match(pg, /id="hx-trans" name="trans" type="text" autocomplete="off" value="0:00"/);
  assert.match(pg, /Começa em 0:00 porque a calculadora não estima esse tempo/);
  assert.match(det, /ponto de partida para você ajustar, não uma previsão/); assert.match(pg, /id="hx-kmh"/);
});
