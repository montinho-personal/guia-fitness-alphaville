import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EQUIPAMENTOS, EXERCICIOS, PADROES, cobertura, avaliar, semana, oQueMaisAjuda, mensagemCondominio, possiveis, type EquipId } from '../src/lib/treinoCondominio.ts';

const S = (...x: EquipId[]) => new Set<EquipId>(x);
const niv = (eq: Set<EquipId>) => Object.fromEntries(cobertura(eq).map((c) => [c.padrao, c.nivel]));

test('todo exercício usa equipamento e padrão que existem', () => {
  const eqs = new Set(EQUIPAMENTOS.map((e) => e.id)), ps = new Set(PADROES.map((p) => p.id));
  for (const e of EXERCICIOS) { assert.ok(ps.has(e.padrao), e.nome); for (const r of e.requer) assert.ok(eqs.has(r), `${e.nome}: ${r}`); }
  for (const e of EQUIPAMENTOS) assert.ok(EXERCICIOS.some((x) => x.requer.includes(e.id)), `equipamento sem exercício: ${e.id}`);
});
test('sem equipamento: não dá para puxar; o resto é adaptação, e o abdômen fica coberto', () => {
  assert.deepEqual(niv(S()), { empurrar: 'adaptado', puxar: 'falta', agachar: 'adaptado', quadril: 'adaptado', core: 'bom', cardio: 'adaptado' });
  const r = avaliar([], 3, 'comecando');
  assert.equal(r.veredito, 'incompleto'); assert.match(r.titulo, /Falta equipamento para puxar/); assert.deepEqual(r.faltam, ['puxar']);
});
test('só halteres já cobre a força toda', () => {
  const n = niv(S('halteres'));
  for (const p of ['empurrar', 'puxar', 'agachar', 'quadril', 'core']) assert.equal(n[p], 'bom');
  assert.equal(n.cardio, 'adaptado');
  assert.equal(avaliar(['halteres'], 3, 'treina').veredito, 'completo');
});
test('só cardio e elásticos: treina tudo, com adaptações', () => {
  const r = avaliar(['esteira', 'elasticos'], 3, 'treina');
  assert.equal(r.veredito, 'adaptado'); assert.deepEqual(r.adaptados, ['empurrar', 'puxar', 'agachar', 'quadril']); assert.match(r.resumo, /teto de carga/);
});
test('supino com barra exige barra, banco e suporte', () => {
  assert.ok(!possiveis('empurrar', S('barra', 'banco')).some((e) => e.nome === 'Supino com barra'));
  assert.ok(possiveis('empurrar', S('barra', 'banco', 'rack')).some((e) => e.nome === 'Supino com barra'));
});
test('aviso de pernas aparece com halteres e some com aparelho de perna', () => {
  assert.ok(avaliar(['halteres', 'banco'], 3, 'treina').avisos.some((a) => /Pernas costumam/.test(a)));
  assert.ok(!avaliar(['halteres', 'maquinas-perna'], 3, 'treina').avisos.some((a) => /[Pp]ernas/.test(a)));
  assert.ok(avaliar(['halteres'], 3, 'comecando').avisos.some((a) => /fale com o médico/.test(a)));
});
test('o que mais ajuda: sem nada, halteres vêm primeiro; nunca sugere o que a pessoa já tem', () => {
  const a = oQueMaisAjuda(S());
  assert.equal(a[0].id, 'halteres'); assert.ok(a[0].melhora.includes('puxar'));
  assert.ok(!oQueMaisAjuda(S('halteres')).some((x) => x.id === 'halteres'));
  assert.deepEqual(oQueMaisAjuda(S(...EQUIPAMENTOS.map((e) => e.id))), []);
});
test('semana: número de dias, movimentos da força presentes e exercícios alternados', () => {
  for (const d of [2, 3, 4, 5]) {
    const s = semana(S('halteres', 'banco', 'esteira'), d);
    assert.equal(s.length, d);
    const ps = new Set(s.flatMap((x) => x.itens.map((i) => i.padrao)));
    for (const p of ['empurrar', 'puxar', 'agachar', 'quadril']) assert.ok(ps.has(p as never), `${d} dias sem ${p}`);
  }
  const s4 = semana(S('halteres', 'banco'), 4);
  assert.notEqual(s4[0].itens[0].exercicio, s4[2].itens[1].exercicio);
  assert.equal(semana(S('halteres'), 9).length, 3);
});
test('semana: movimento sem equipamento fica sem exercício, não inventa', () => {
  const s = semana(S(), 2);
  assert.equal(s[0].itens.find((i) => i.padrao === 'puxar')!.exercicio, null);
});
test('mensagem do WhatsApp', () => {
  const m = mensagemCondominio(['halteres', 'banco', 'esteira'], 3, 'condominio', 'Tamboré');
  assert.match(m, /na academia do meu condomínio, no Tamboré, 3 vezes por semana/); assert.match(m, /Tenho: halteres, banco e esteira\./);
  assert.match(mensagemCondominio([], 2, 'casa', ''), /Quero treinar em casa, 2 vezes por semana\. Não tenho equipamento\./);
});

// Pacote 5 (26/12/2026): equipamento marcado, com exercício no catálogo, precisa aparecer na semana.
const naSemana = (eq: EquipId[], dias: number) => semana(S(...eq), dias).flatMap((d) => d.itens.map((i) => i.exercicio));
test('P5: barra fixa marcada entra na semana (antes ficava de fora com halteres, banco e polia)', () => {
  for (const d of [2, 3, 4, 5]) assert.ok(naSemana(['halteres', 'banco', 'polia', 'barra-fixa'], d).some((x) => x && /[Bb]arra fixa/.test(x)), `${d} dias`);
});
test('P5: barra e suporte marcados entram na semana de 2 dias (antes o agachamento ficava só com halter)', () => {
  assert.ok(naSemana(['halteres', 'barra', 'rack'], 2).includes('Agachamento com barra'));
});
import { foraDaSemana, encurtar, lerKg } from '../src/lib/treinoCondominio.ts';
test('P5: todo equipamento marcado aparece na semana ou é listado como fora, com motivo; nada fora do catálogo', () => {
  const ids = EQUIPAMENTOS.map((e) => e.id), porNome = new Map(EXERCICIOS.map((e) => [e.nome, e]));
  for (let m = 0; m < 1 << ids.length; m += 7) for (const d of [2, 3, 4, 5]) {
    const eq = ids.filter((_, i) => m & (1 << i)) as EquipId[], set = S(...eq), sem = semana(set, d), fora = foraDaSemana(set, d);
    const exs = sem.flatMap((x) => x.itens).filter((i) => i.exercicio).map((i) => ({ ...porNome.get(i.exercicio!)!, vaga: i.padrao }));
    for (const x of exs) { assert.ok(x.requer.every((r) => set.has(r)), x.nome); assert.equal(x.padrao, x.vaga); assert.equal(x.q, possiveis(x.padrao, set)[0].q, x.nome); }
    const usados = new Set(exs.flatMap((x) => x.requer)), foraIds = new Set(fora.map((f) => f.id));
    for (const e of eq) assert.ok(usados.has(e) !== foraIds.has(e), `${e} em ${eq.join(',')} (${d} dias)`);
    for (const f of fora) {
      const pode = EXERCICIOS.filter((x) => x.requer.includes(f.id) && x.requer.every((r) => set.has(r)));
      if (f.motivo === 'par') assert.equal(pode.length, 0);
      if (f.motivo === 'adaptacao') assert.ok(pode.length > 0 && pode.every((x) => x.q < possiveis(x.padrao, set)[0].q));
      if (f.motivo === 'vaga') assert.ok(pode.some((x) => x.q === possiveis(x.padrao, set)[0].q));
      assert.ok(f.detalhe.length > 20);
    }
  }
});
test('P5: quem não tinha o defeito continua com a mesma semana (só halteres e banco)', () => {
  assert.deepEqual(semana(S('halteres', 'banco'), 3).map((d) => d.itens.map((i) => i.exercicio)), [
    ['Agachamento com halter junto ao peito', 'Supino com halteres no banco', 'Remada com halter apoiado no banco', 'Prancha'],
    ['Levantamento terra romeno com halteres', 'Desenvolvimento de ombros com halteres', 'Remada curvada com halteres', 'Caminhada ou corrida nas ruas do condomínio'],
    ['Agachamento búlgaro com halteres', 'Elevação de quadril com halter, apoiado no banco', 'Remada com halter apoiado no banco', 'Caminhada carregando halteres'],
  ]);
  assert.deepEqual(foraDaSemana(S('halteres', 'banco'), 3), []);
});
test('P5: motivos de quem fica de fora (suporte sem barra; elástico com halteres; cardio sem vaga)', () => {
  assert.match(foraDaSemana(S('halteres', 'rack'), 3).find((f) => f.id === 'rack')!.detalhe, /pedem também barra e anilhas/);
  assert.equal(foraDaSemana(S('halteres', 'elasticos'), 3).find((f) => f.id === 'elasticos')!.motivo, 'adaptacao');
  const c = foraDaSemana(S('esteira', 'bicicleta', 'eliptico'), 2);
  assert.deepEqual(c.map((f) => [f.id, f.motivo]), [['bicicleta', 'vaga'], ['eliptico', 'vaga']]); assert.match(c[0].detalhe, /cardio aparece 1 vez na semana/);
});
test('P5: sessão curta só corta o último movimento dos dias com 3 ou mais, sem trocar exercício', () => {
  for (const d of [2, 3, 4, 5]) {
    const cheia = avaliar(['halteres', 'banco', 'esteira'], d, 'treina'), curta = avaliar(['halteres', 'banco', 'esteira'], d, 'treina', { curta: true });
    assert.equal(cheia.curta, false); assert.deepEqual(cheia.cortados, []); assert.ok(cheia.semana.every((x) => x.itens.every((i) => !i.cortado)));
    assert.deepEqual(curta.semana.map((x) => x.itens.map((i) => i.exercicio)), cheia.semana.map((x) => x.itens.map((i) => i.exercicio)));
    curta.semana.forEach((x) => x.itens.forEach((i, k) => assert.equal(!!i.cortado, x.itens.length >= 3 && k === x.itens.length - 1)));
    assert.equal(curta.cortados.length, curta.semana.filter((x) => x.itens.length >= 3).length);
  }
  // 2 dias: abdômen e cardio só aparecem como último movimento, então somem da semana (e isso é dito).
  assert.deepEqual(avaliar(['halteres'], 2, 'treina', { curta: true }).saemDaSemana, ['core', 'cardio']);
  // 5 dias: o dia de cardio (2 movimentos) não é cortado, então o cardio e o abdômen continuam na semana.
  assert.deepEqual(avaliar(['halteres'], 5, 'treina', { curta: true }).saemDaSemana, []);
  assert.equal(encurtar([{ nome: 'x', itens: [{ padrao: 'cardio', exercicio: 'Esteira' }, { padrao: 'core', exercicio: 'Prancha' }] }])[0].itens.some((i) => i.cortado), false);
});
test('P5: halter mais pesado e sessão curta só entram na mensagem do WhatsApp', () => {
  assert.equal(lerKg('20'), 20); assert.equal(lerKg('12,5'), 12.5); assert.equal(lerKg(' 20 kg '), 20);
  for (const t of ['', 'abc', '0', '-5', '201', '1e3', '12,55', '20 30']) assert.equal(lerKg(t), null, t);
  const m = mensagemCondominio(['halteres', 'banco'], 3, 'condominio', '', { halterKg: 12.5, curta: true });
  assert.match(m, /Tenho: halteres e banco\. O halter mais pesado tem 12,5 kg\. Tenho pouco tempo por treino: prefiro sessão curta\. Você atende aqui\?$/);
  assert.doesNotMatch(mensagemCondominio(['banco'], 3, 'condominio', '', { halterKg: 20 }), /halter mais pesado/); // sem halteres marcados, o peso não vai
  assert.equal(mensagemCondominio(['halteres'], 3, 'casa', '', {}), mensagemCondominio(['halteres'], 3, 'casa', ''));
});
