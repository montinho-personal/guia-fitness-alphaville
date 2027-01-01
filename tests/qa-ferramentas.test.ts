// Testes da rotina de QA das ferramentas (26/11/2026): casos achados pelo auditor de cálculos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calcular, cenarioVazio, planosMensais, type Cenario } from '../src/lib/custo.ts';
import { calcular as calcPP, arredonda, type Dados } from '../src/lib/precoPersonal.ts';
const cen = (x: Partial<Cenario>): Cenario => ({ ...cenarioVazio('teste'), ...x });
const D = JSON.parse(readFileSync(new URL('../src/data/preco-personal.json', import.meta.url), 'utf8')) as Dados;

test('custo: frequência fracionária não arredonda duas vezes (ano e custo por treino)', () => {
  const r = calcular(cen({ acessoValor: '150', freqValor: '1', freqPeriodo: 'semana', transporte: 'valor', transporteModo: 'ida', transporteValor: '10' }));
  assert.equal(r.mensal, 19333);
  assert.equal(r.ano, 150 * 12 * 100 + 52 * 1000);
  assert.equal(r.porIda, Math.round(15000 * 12 / 52 + 1000));
  const p = calcular(cen({ acessoModo: 'incluido', freqValor: '7', personal: 'valor', personalModo: 'aula', personalValor: '100', personalAulas: '2', personalAulasPeriodo: 'semana' }));
  assert.equal(p.ano, 104 * 10000);
});

test('custo: aulas guardadas não valem quando o personal é cobrado por mês', () => {
  const r = calcular(cen({ acessoValor: '150', freqValor: '4', freqPeriodo: 'mes', personal: 'valor', personalModo: 'mes', personalValor: '800', personalAulas: '8', personalAulasPeriodo: 'mes' }));
  assert.equal(r.erros.length, 0);
  assert.equal(r.mensal, 95000);
});

test('custo: plano com primeiro mês grátis', () => {
  const [p] = planosMensais([{ nome: 'Black', preco: 'R$ 159,90/mês', condicoes: 'Primeiro mês gratuito, segundo o site. Adesão de R$ 9,90.' }]);
  assert.equal(p.mesGratis, true);
  const r = calcular(cen({ acessoValor: '159,90', mesGratis: true, inicial: 'valor', inicialValor: '9,90', freqValor: '3' }));
  assert.equal(r.primeiroMes, 990);
  assert.equal(r.ano, 15990 * 11 + 990);
  assert.equal(r.mensal, 15990);
});

test('custo: meses do plano à vista precisam ser inteiros e o valor tem teto', () => {
  assert.ok(calcular(cen({ acessoModo: 'avista', acessoValor: '1200', avistaMeses: '0,5', freqValor: '3' })).erros.some((e) => e.campo === 'avistaMeses'));
  assert.ok(calcular(cen({ acessoValor: '99999999999', freqValor: '3' })).erros.some((e) => e.campo === 'acessoValor'));
});

test('preço de personal: limites de frequência e invariantes em todos os locais', () => {
  assert.equal(calcPP(D, 'alphaville', 'academia', 7).freq, 5);
  assert.equal(calcPP(D, 'alphaville', 'academia', 0).freq, 1);
  for (const l of D.locais) {
    const b = D.bases[l.base];
    for (const k of ['avulsa', 'aula_pacote', 'online'] as const) assert.ok(b[k][0] <= b[k][1], `${l.id} ${k}`);
    for (const f of [1, 2, 3, 4, 5]) {
      const r = calcPP(D, l.id, 'domicilio', f);
      assert.equal(r.sessoes, Math.round(f * 52 / 12));
      const n = f === 2 || f === 3 ? 11 : r.sessoes; // 2 a 3×: pacote de referência (aula × 11), como no Personal por Perto
      assert.deepEqual(r.mes, [arredonda(b.aula_pacote[0] * n), arredonda(b.aula_pacote[1] * n)]);
      assert.deepEqual(calcPP(D, l.id, 'online', f).mes, b.online);
    }
  }
  assert.equal(calcPP(D, 'nao-existe', 'academia', 3).local.id, 'alphaville');
});

// Rodada 2 (26/11/2026): calculadora Hyrox e treino no condomínio.
import { plano, paraSegundos, type DadosHyrox } from '../src/lib/hyrox.ts';
import { EQUIPAMENTOS, EXERCICIOS, avaliar, type EquipId } from '../src/lib/treinoCondominio.ts';
const EH = (JSON.parse(readFileSync(new URL('../src/data/hyrox.json', import.meta.url), 'utf8')) as DadosHyrox).estacoes;

test('hyrox: a tabela fecha com o total quando a média por estação é fracionada', () => {
  for (const [metaSeg, transSeg] of [[5460, 0], [5400, 5], [5461, 7]] as const) {
    const p = plano({ metaSeg, ritmoSeg: 360, transSeg }, EH);
    assert.ok(p.ok);
    const est = p.segmentos.filter((s) => s.tipo === 'estacao');
    assert.equal(est.reduce((a, s) => a + s.dur, 0), p.estacoesTotal);
    assert.equal(p.segmentos.at(-1)!.acum, metaSeg);
    if (!transSeg) { let ant = 0; for (const s of p.segmentos) { assert.equal(s.acum - ant, s.dur, s.nome); ant = s.acum; } }
  }
});

test('hyrox: o ritmo-limite da mensagem de erro fica abaixo do ritmo digitado', () => {
  const p = plano({ metaSeg: 5400, ritmoSeg: 660 }, EH);
  assert.equal(p.ok, false);
  assert.ok(p.ritmoMaximo < 660, `sugere ${p.ritmoMaximo}`);
  assert.ok(plano({ metaSeg: 5400, ritmoSeg: p.ritmoMaximo }, EH).ok);
});

test('hyrox: transição grande culpa a transição, não a corrida', () => {
  const p = plano({ metaSeg: 5400, ritmoSeg: 360, transSeg: 3600 }, EH);
  assert.equal(p.ok, false);
  assert.match(p.erro!, /transições/);
});

test('hyrox: entradas com espaço e aspas', () => {
  assert.equal(paraSegundos('1 30', 'prova'), 5400);
  assert.equal(paraSegundos('5\'30"', 'ritmo'), 330);
  assert.equal(paraSegundos('6\'15', 'ritmo'), 375);
});

test('condomínio: nunca mostra exercício sem o equipamento marcado; resumo não fala de carga no cardio', () => {
  const ids = EQUIPAMENTOS.map((e) => e.id), req = new Map(EXERCICIOS.map((e) => [e.nome, e.requer]));
  for (let m = 0; m < 1 << ids.length; m++) {
    const eq = ids.filter((_, i) => m & (1 << i)) as EquipId[], S = new Set(eq), r = avaliar(eq, 2 + (m % 4), 'treina');
    for (const n of [...r.cobertura.flatMap((c) => c.exercicios), ...r.semana.flatMap((d) => d.itens.map((i) => i.exercicio)).filter((x): x is string => !!x)])
      assert.ok(req.get(n)!.every((q) => S.has(q)), `${n} com ${eq.join(',')}`);
    assert.equal(r.semana.length, 2 + (m % 4));
    if (r.veredito === 'adaptado') assert.doesNotMatch(r.resumo, /cardio, a saída é o peso do corpo/, eq.join(','));
  }
});

test('hyrox: tempo digitado no teclado numérico do celular ("6.30", "6,30", "1.30")', () => {
  assert.equal(paraSegundos('6.30', 'ritmo'), 390);
  assert.equal(paraSegundos('6,30', 'ritmo'), 390);
  assert.equal(paraSegundos('1.30', 'prova'), 5400);
  assert.equal(paraSegundos('6,5', 'ritmo'), 390); // um dígito: 6,5 minutos
});

// Rodada 3 (27/11/2026): academia perto de casa ou do trabalho e buscador Wellhub/TotalPass.
import { planoComum, type EntradaBen } from '../src/lib/beneficios.ts';
import { mensagemCaminho } from '../src/lib/caminho.ts';
import { readdirSync } from 'node:fs';

test('benefícios: planoComum não depende da ordem das unidades', () => {
  const W = ['Starter', 'Basic', 'Basic+', 'Silver', 'Silver+', 'Gold', 'Gold+', 'Platinum', 'Diamond'];
  const soAreia: EntradaBen[] = [{ nome: 'Wellhub', plano_minimo: 'Diamond', musculacao: false, atividades: ['Beach tennis'] }];
  const ab = planoComum([], soAreia, 'Wellhub', 'musculacao', W), ba = planoComum(soAreia, [], 'Wellhub', 'musculacao', W);
  assert.equal(ab.tipo, ba.tipo); assert.equal(ab.tipo, 'incompativel');
});

test('caminho: mensagem do WhatsApp com só o destino (origem pela localização)', () => {
  assert.match(mensagemCaminho('', 'Shopping Iguatemi Alphaville'), /Trabalho perto de Shopping Iguatemi Alphaville\./);
});

test('dados: preço e plano mínimo de cada ficha batem com a tabela oficial dos agregadores', () => {
  const Dd = new URL('../src/data/', import.meta.url);
  const P = JSON.parse(readFileSync(new URL('planos-agregadores.json', Dd), 'utf8'));
  const tab: Record<string, Record<string, string>> = { Wellhub: Object.fromEntries(P.wellhub.planos), TotalPass: Object.fromEntries(P.totalpass.planos) };
  const ord: Record<string, string[]> = { Wellhub: P.wellhub.planos.map((x: string[]) => x[0]), TotalPass: P.totalpass.planos.map((x: string[]) => x[0]) };
  for (const f of readdirSync(new URL('academias/', Dd))) {
    const y = readFileSync(new URL('academias/' + f, Dd), 'utf8');
    for (const [, ben, corpo] of y.matchAll(/- nome: (Wellhub|TotalPass)\n([\s\S]*?)(?=\n- nome:|\n[a-z_]+:)/g)) {
      const min = /plano_minimo: (.+)/.exec(corpo)?.[1].trim(); if (!min) continue;
      const preco = /preco_plano: R\$ (.+)/.exec(corpo)?.[1].trim();
      assert.ok(ord[ben].includes(min), `${f}: ${min} fora da ordem`);
      if (preco) assert.equal(preco, tab[ben][min], `${f} ${ben} ${min}`);
      const lista = /planos: \[(.+)\]/.exec(corpo)?.[1].split(',').map((s) => s.trim().replace(/"/g, ''));
      if (lista) assert.equal(ord[ben].find((p) => lista.includes(p)), min, `${f}: plano_minimo não é o menor da lista`);
    }
  }
});

test('benefícios: filtro de CrossFit pega CrossFit e cross training, não "Cross Fight" nem "Cross Funcional"', async () => {
  const { MODS_BEN } = await import('../src/lib/beneficios.ts');
  const re = MODS_BEN.crossfit.re;
  for (const s of ['CrossFit', 'Crossfit', 'CrossFit infantil', 'Templo SA – CrossFit', 'Cross training', 'WOD']) assert.ok(re.test(s), s);
  for (const s of ['Cross Fight', 'Cross Funcional', 'Crossfoot']) assert.ok(!re.test(s), s);
});

test('benefícios: "Fisiculturismo" no Wellhub conta como musculação (decisão do Renato, 27/11/2026)', async () => {
  const { MODS_BEN } = await import('../src/lib/beneficios.ts');
  assert.ok(MODS_BEN.musculacao.re.test('Fisiculturismo'));
  for (const f of ['forja-academia-jardim-alagoas', 'forth-academia-jardim-sao-luis']) {
    const y = readFileSync(new URL(`../src/data/academias/${f}.yaml`, import.meta.url), 'utf8');
    assert.match(y, /atividades: \[[^\]]*Fisiculturismo[^\]]*\]\n(?:\s*#.*\n)?\s*musculacao: true/, f);
  }
});

// Rodada 4 (28/11/2026): academias abertas e diária/aula experimental.
import { avaliar as avaliarH, situacaoNoDia, e24hTodos, type UnidadeHorario, type Feriado } from '../src/lib/horarios.ts';
import { compararDiaria } from '../src/lib/acesso.ts';
const FER = JSON.parse(readFileSync(new URL('../src/data/feriados.json', import.meta.url), 'utf8'));
const vazioH = { seg: [], ter: [], qua: [], qui: [], sex: [], sab: [], dom: [] };

test('horários: limite do fechamento (sábado 7h-15h)', () => {
  const u: UnidadeHorario = { horario: { ...vazioH, sab: ['07:00-15:00'] }, municipio: 'Barueri' };
  assert.equal(avaliarH(u, '2026-11-28', 840, 60, []).tipo, 'compativel');
  assert.equal(avaliarH(u, '2026-11-28', 899, 30, []).tipo, 'incompativel');
  assert.equal(avaliarH(u, '2026-11-28', 900, 30, []).tipo, 'incompativel');
});

test('feriados.json: ordem, sem duplicata, nacionais de 2027; grade genérica de feriado fica a confirmar; domingo a confirmar não é 24h', () => {
  const ds: string[] = FER.feriados.map((f: Feriado) => f.data);
  assert.deepEqual(ds, [...ds].sort()); assert.equal(new Set(ds).size, ds.length);
  for (const d of ['2026-12-25', '2027-01-01', '2027-04-21', '2027-05-01', '2027-07-09', '2027-09-07', '2027-10-12', '2027-11-02', '2027-11-15', '2027-11-20', '2027-12-25']) assert.ok(ds.includes(d), d);
  const h24 = ['00:00-23:59'];
  const ib = { horario: { seg: h24, ter: h24, qua: h24, qui: h24, sex: h24, sab: h24, dom: h24 }, horario_feriados: { faixas: h24 }, municipio: 'Barueri' };
  assert.equal(situacaoNoDia(ib as any, '2026-12-25', FER.feriados).tipo, 'a-confirmar');
  assert.equal(e24hTodos({ ...ib, horario_status: { dom: 'a-confirmar' } } as any), false);
});

test('diária x mensal: contas da NitroGym e da Ironberg', () => {
  const n = compararDiaria(9000, 7, 58900);
  assert.deepEqual([n.diarias, n.compensaDiaria, n.idasParaEmpatar], [63000, false, 7]);
  assert.equal(compararDiaria(9000, 6, 58900).compensaDiaria, true);
  const i = compararDiaria(12000, 4, 59900, 12000);
  assert.deepEqual([i.diarias, i.primeiroMes, i.idasParaEmpatar, i.compensaDiaria], [48000, 71900, 5, true]);
});

test('horários: "à meia-noite" no singular', async () => {
  const { faixasTexto } = await import('../src/lib/horarios.ts');
  assert.equal(faixasTexto([[300, 1440]]), '5h à meia-noite');
  assert.equal(faixasTexto([[360, 1320]]), '6h às 22h');
});

test('acesso: mês de teste não vira "aula experimental" no botão', async () => {
  const { rotuloBotao } = await import('../src/lib/acesso.ts');
  assert.equal(rotuloBotao({ tipo: 'treino-experimental', nome: 'Mês teste', destino: { tipo: 'consulta' } } as any), 'Consultar o mês de teste');
});

// Rodada 5 (03/12/2026): personal externo e presencial ou online
import { linkCanal } from '../src/lib/personal.ts';
import { avaliar as avaliarFP } from '../src/lib/formatoPersonal.ts';

test('QA5: canal de e-mail vira mailto, não tel:+55 vazio', () => {
  assert.equal(linkCanal('Barueri.centro@panobiancoacademia.com.br'), 'mailto:Barueri.centro@panobiancoacademia.com.br');
  assert.equal(linkCanal('(11) 93419-1818'), 'tel:+5511934191818');
  assert.equal(linkCanal('https://exemplo.com.br/'), 'https://exemplo.com.br/');
  assert.equal(linkCanal('recepção'), '');
});

test('QA5: quem nunca treinou não recebe "online" com resumo de autonomia', () => {
  const r = avaliarFP({ experiencia: 'nunca', execucao: 'segura', dor: 'nao', presenca: 'sozinho', video: 'sim', agenda: 'facil', local: 'casa', precisa: 'plano', orcamento: 'decisivo' });
  assert.notEqual(r.tipo, 'online');
  assert.doesNotMatch(r.resumo, /você tem autonomia/);
});

test('QA5: híbrido por viagem não fala de horário fixo', () => {
  const r = avaliarFP({ experiencia: 'nunca', execucao: 'insegura', dor: 'sim', presenca: 'preciso', video: 'nao', agenda: 'facil', local: 'fora', precisa: 'correcao', orcamento: 'pouco' });
  assert.equal(r.tipo, 'hibrido');
  assert.doesNotMatch(r.resumo, /horário fixo/);
});

// Decisões do Renato em 03/12/2026
import { disponibilidade as dispAV } from '../src/lib/acesso.ts';

test('Decisão 03/12: com dor ou começando, sem rotina contra, o teste aponta presencial (não "os dois")', () => {
  const r = avaliarFP({ experiencia: 'comecando', execucao: 'alguns', dor: 'sim', presenca: 'ajuda', video: 'talvez', agenda: 'as-vezes', local: 'academia', precisa: 'plano', orcamento: 'pesa' });
  assert.equal(r.tipo, 'presencial');
});

test('Decisão 03/12: Day Pass que vale até 23h59 não serve para treino que passa da meia-noite', () => {
  const un = { horario: { seg: ['00:00-23:59'], ter: ['00:00-23:59'], qua: ['00:00-23:59'], qui: ['00:00-23:59'], sex: ['00:00-23:59'], sab: ['00:00-23:59'], dom: ['00:00-23:59'] } } as any;
  const o = { tipo: 'diaria', nome: 'Day Pass', modalidades: [], musculacao: true, preco: { situacao: 'valor' }, regras: [], horario_acesso_confirmado: true, destino: { tipo: 'compra', url: 'https://x.y/' }, situacao: 'confirmada', pendencias: [], vale_ate: '23:59' } as any;
  assert.equal(dispAV(un, o, '2026-12-03', 23 * 60 + 30, 60, []).tipo, 'diaria-vence');
  assert.notEqual(dispAV(un, o, '2026-12-03', 22 * 60, 60, []).tipo, 'diaria-vence');
});

// QA 04/12/2026: qual academia e comparador (casos do auditor de cálculos).
import { abreAntesDas6, fechaApos22, horasSemana, eAcessivel, temEstacionamentoLista, nivelWellhub, planosOferecidos } from '../src/lib/fichaPura.ts';
const sem = (x: Partial<Record<string, string[]>>) => ({ seg: [], ter: [], qua: [], qui: [], sex: [], sab: [], dom: [], ...x }) as any;

test('QA6: "acessórios" não conta como item de acessibilidade', () => {
  assert.equal(eAcessivel(['Loja de suplementos e acessórios']), false);
  assert.equal(eAcessivel(['Estacionamento acessível']), true);
  assert.equal(eAcessivel(['Portas adaptadas para cadeira de rodas']), true);
  assert.equal(eAcessivel(['Itens de acessibilidade']), true);
});

test('QA6: valet conta como estacionamento', () => {
  assert.equal(temEstacionamentoLista(['Valet gratuito para membros']), true);
  assert.equal(temEstacionamentoLista(['Vestiário']), false);
});

test('QA6: horas por semana não somam dia a confirmar (Gaviões 24h, domingo a confirmar = 144)', () => {
  const h = sem({ seg: ['00:00-23:59'], ter: ['00:00-23:59'], qua: ['00:00-23:59'], qui: ['00:00-23:59'], sex: ['00:00-23:59'], sab: ['00:00-23:59'], dom: ['00:00-23:59'] });
  assert.equal(horasSemana(h), 168);
  assert.equal(horasSemana(h, { dom: 'a-confirmar' }), 144);
});

test('QA6: antes das 6h e depois das 22h valem em todos os dias úteis, não só na segunda', () => {
  const fuinha = sem({ seg: ['06:00-23:00'], ter: ['06:00-21:30'], qua: ['06:00-23:00'], qui: ['06:00-21:30'], sex: ['06:00-23:00'] });
  assert.equal(fechaApos22(fuinha), false);
  const romeiros = sem({ seg: ['05:00-23:00'], ter: ['05:00-23:00'], qua: ['05:00-23:00'], qui: ['06:00-23:00'], sex: ['05:00-23:00'] });
  assert.equal(abreAntesDas6(romeiros), false);
  const ok = sem({ seg: ['05:00-23:00'], ter: ['05:00-23:00'], qua: ['05:00-23:00'], qui: ['05:00-23:00'], sex: ['05:00-23:00'] });
  assert.equal(abreAntesDas6(ok), true);
  assert.equal(fechaApos22(ok), true);
  assert.equal(abreAntesDas6(ok, { seg: 'a-confirmar', ter: 'a-confirmar', qua: 'a-confirmar', qui: 'a-confirmar', sex: 'a-confirmar' }), false);
});

test('QA6: o teste oferece Platinum e Diamond quando alguma ficha exige; plano desconhecido quebra o build', () => {
  const planos = planosOferecidos([0, 6, nivelWellhub('Diamond'), null]);
  assert.ok(planos.includes('Platinum') && planos.includes('Diamond'));
  assert.equal(nivelWellhub('Diamond+'), 9);
  assert.throws(() => nivelWellhub('Ouro'));
});

// QA 05/12/2026: Academia perto de... e Checklist
import { fmtDistancia, resumoUteis, domingoTexto, geoAproximado } from '../src/lib/fichaPura.ts';
test('QA7: distância de 975 a 999 m vira "1,0 km", não "1000 m"', () => {
  assert.equal(fmtDistancia(0.9801), '1,0 km');
  assert.equal(fmtDistancia(0.974), '950 m');
  assert.equal(fmtDistancia(0.02), 'no mesmo endereço');
  assert.equal(fmtDistancia(1.6319), '1,6 km');
});
test('QA7: dias úteis diferentes aparecem agrupados, não só a segunda', () => {
  const yogar = { seg: ['07:00-20:30'], ter: ['06:30-19:30'], qua: ['07:00-20:30'], qui: ['06:30-19:30'], sex: [] };
  assert.equal(resumoUteis(yogar), 'seg e qua 7h às 20h30, ter e qui 6h30 às 19h30, sex fechado');
  const igual = { seg: ['06:00-23:00'], ter: ['06:00-23:00'], qua: ['06:00-23:00'], qui: ['06:00-23:00'], sex: ['06:00-23:00'] };
  assert.equal(resumoUteis(igual), 'seg a sex 6h às 23h');
  assert.equal(resumoUteis({ ...igual, sex: ['06:00-22:00'] }), 'seg a qui 6h às 23h, sex 6h às 22h');
});
test('QA7: domingo "a confirmar" não vira "sem domingo"', () => {
  assert.equal(domingoTexto({ dom: ['10:00-14:00'] }, { dom: 'a-confirmar' }), 'domingo a confirmar');
  assert.equal(domingoTexto({ dom: ['10:00-14:00'] }), 'abre no domingo');
  assert.equal(domingoTexto({ dom: [] }), 'sem domingo');
});
test('QA7: posição aproximada vem da proveniência do campo geo', () => {
  assert.equal(geoAproximado([{ campos: ['geo'], fonte: 'Localização aproximada: centro do bairro' }]), true);
  assert.equal(geoAproximado([{ campos: ['endereco'], fonte: 'posição aproximada' }]), false);
});
test('QA7: página perto-de usa as funções testadas, mostra o selo e não usa ponto copiado de ficha', () => {
  const src = readFileSync('src/pages/academias/perto-de.astro', 'utf8');
  for (const f of ['fmtDistancia', 'resumoUteis', 'domingoTexto', 'geoAproximado', 'selo-destaque']) assert.ok(src.includes(f), f);
  const ref = JSON.parse(readFileSync('src/data/referencias.json', 'utf8'));
  const geos = readdirSync('src/data/academias').map((f) => readFileSync(`src/data/academias/${f}`, 'utf8'));
  for (const p of ref.pontos) assert.ok(!geos.some((g) => g.includes(`lat: ${p.lat}`) && g.includes(`lng: ${p.lng}`)), `${p.id} copia a coordenada de uma ficha`);
});
test('QA7: checklist sem item repetido e com falha de cópia tratada', () => {
  const src = readFileSync('src/pages/ferramentas/checklist.astro', 'utf8');
  const itens = [...src.matchAll(/itens: \[([^\]]+)\]/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));
  assert.equal(itens.length, 27);
  assert.equal(new Set(itens).size, 27);
  assert.equal(itens.filter((i) => /ventila/i.test(i)).length, 1);
  assert.ok(/writeText\([^)]*\)\.then\(function \(\) \{[^}]*\}, function/.test(src));
});
test('QA7: rótulo do atalho com contraste e impressão sem o espaço da barra do WhatsApp', () => {
  assert.ok(!readFileSync('src/components/FerramentasContexto.astro', 'utf8').includes('#C24E00'));
  const css = readFileSync('src/styles/global.css', 'utf8');
  assert.ok(/@media print\{\s*body\{padding-bottom:0!important\}/.test(css));
  assert.ok(/\.btn\.peq\{[^}]*min-height:44px/.test(css));
});

// Decisão do Renato (06/12/2026): "De madrugada" aceita 24 horas em parte da semana, dizendo os dias.
import { dias24h, texto24h } from '../src/lib/fichaPura.ts';
test('24 horas em parte da semana entra em "De madrugada" com os dias escritos', () => {
  const t = ['00:00-23:59'];
  const gavioes = { seg: t, ter: t, qua: t, qui: t, sex: t, sab: t, dom: t };
  assert.equal(dias24h(gavioes, { dom: 'a-confirmar' }).length, 6);
  assert.equal(texto24h(gavioes, { dom: 'a-confirmar' }), 'seg a sáb; dom a confirmar');
  assert.equal(texto24h(gavioes), 'todos os dias');
  assert.equal(texto24h({ seg: t, ter: ['06:00-23:00'], qua: t, qui: ['06:00-23:00'], sex: t }), 'seg, qua e sex');
  assert.equal(texto24h({ seg: ['06:00-23:00'] }), '');
  const src = readFileSync('src/pages/ferramentas/qual-academia.astro', 'utf8');
  assert.ok(src.includes('d.h24dias') && src.includes('só em alguns'));
});

// QA8 (06/12/2026): Preços e Custo para treinar.
import { planoRegular, limitePasso } from '../src/lib/custo.ts';
test('QA8: faixa de mensalidade ignora plano só de fim de semana', () => {
  const ps = planosMensais([{ nome: 'Anual', preco: 'R$ 389/mês', condicoes: '' }, { nome: 'Fim de semana', preco: 'R$ 289/mês', condicoes: '' }]);
  assert.equal(ps.length, 2); // o plano continua escolhível na calculadora
  assert.deepEqual(ps.filter(planoRegular).map((p) => p.centavos), [38900]);
  const src = readFileSync('src/pages/ferramentas/custo-para-treinar-em-alphaville.astro', 'utf8');
  assert.ok(src.includes('a.planos.filter(planoRegular)'));
  assert.ok(!src.includes('com fidelidade quando a rede exige'));
});
test('QA8: botão + da frequência trava no teto (14 por semana, 62 por mês)', () => {
  assert.equal(limitePasso({ freqPeriodo: 'semana', personalAulasPeriodo: 'mes' }, 'freqValor'), 14);
  assert.equal(limitePasso({ freqPeriodo: 'mes', personalAulasPeriodo: 'semana' }, 'personalAulas'), 14);
  assert.equal(limitePasso({ freqPeriodo: 'mes', personalAulasPeriodo: 'mes' }, 'freqValor'), 62);
  const r = calcular(cen({ acessoValor: '100', freqValor: '15', freqPeriodo: 'semana' }));
  assert.ok(r.erros.some((e) => e.campo === 'freqValor'));
  assert.ok(readFileSync('src/pages/ferramentas/custo-para-treinar-em-alphaville.astro', 'utf8').includes('Math.min(limitePasso(it.c, k)'));
});
test('QA8: página de preços calcula a faixa do Wellhub, separa Gold das que publicam preço e usa a data do TotalPass', () => {
  const src = readFileSync('src/pages/academias/precos.astro', 'utf8');
  assert.ok(!src.includes('R$ 39,99 a R$ 439,99'));
  assert.ok(src.includes('const planosAltos = ') && src.includes('nomes: semPreco.filter')); // QA30: a pista vai do Gold ao plano mais alto
  assert.ok(src.includes('dataLonga(confTP)'));
  assert.ok(!src.includes('nenhuma academia publica preço abaixo da Smart Fit'));
  assert.ok(/eDestaque\(x\) \? -1 : 1/.test(src) && src.includes('selo-destaque'));
});
test('QA8: calculadora acessível (Tab no 1º passo, erro na descrição, tabela sem quebrar valor)', () => {
  const src = readFileSync('src/pages/ferramentas/custo-para-treinar-em-alphaville.astro', 'utf8');
  assert.ok(src.includes(`[role="radio"][aria-checked="true"]`));
  assert.equal((src.match(/c\$\{i\}-\$\{k\}-e"><\/small>/g) || []).length, 2);
  assert.ok(!src.includes('role="alert"'));
  assert.equal((src.match(/aria-describedby="\$\{dica \? `c\$\{i\}-\$\{k\}-d ` : ''\}c\$\{i\}-\$\{k\}-e"/g) || []).length, 2);
  assert.ok(!/tab-cmp\{[^}]*table-layout:fixed/.test(src) && src.includes('.calc .tab-cmp td{white-space:nowrap}'));
  assert.ok(src.includes('id="resumo-tab" class="rolagem"'));
  assert.ok(src.includes('grid-template-columns:minmax(0,1fr) auto'));
  assert.ok(!src.includes(`: ''}</th>`));
});

// QA9 (07/12/2026): preço de personal e Hyrox.
import { plano as planoHx } from '../src/lib/hyrox.ts';
const HX = JSON.parse(readFileSync(new URL('../src/data/hyrox.json', import.meta.url), 'utf8'));
test('QA9: Hyrox com parte das estações preenchida diz a média das livres (5:12), não a das 8 (5:15)', () => {
  const p = planoHx({ metaSeg: 5400, ritmoSeg: 360, estacoesSeg: [240, null, null, null, 240, null, null, 480] }, HX.estacoes);
  assert.equal(p.mediaLivres, 312);
  assert.equal(p.mediaEstacao, 315);
  assert.ok(readFileSync('src/lib/hyrox.ts', 'utf8').includes('relogio(p.mediaLivres)')); // a frase saiu da página para fechamento() na rodada 24
});
test('QA9: erro de ritmo lento diz "em até" o ritmo-limite, que é aceito', () => {
  const p = planoHx({ metaSeg: 3600, ritmoSeg: 391 }, HX.estacoes);
  assert.equal(p.ok, false);
  assert.match(p.erro!, /em até 6:30 por km/); // era 7:00 com o piso de 30 s (mudou em 23/12/2026)
  assert.equal(planoHx({ metaSeg: 3600, ritmoSeg: 390 }, HX.estacoes).ok, true);
});
test('QA9: contorno de foco legível no resultado escuro e campos de tempo do Hyrox sem teclado decimal', () => {
  const pp = readFileSync('src/pages/ferramentas/calculadora-preco-personal-alphaville.astro', 'utf8');
  const hx = readFileSync('src/pages/ferramentas/calculadora-hyrox.astro', 'utf8');
  assert.ok(/\.pp-res a:focus-visible[^{]*\{ outline: 3px solid #FF8A33/.test(pp));
  assert.ok(/\.hx-bt:focus-visible \{ outline: 3px solid #FF8A33/.test(hx));
  assert.ok(!hx.includes('inputmode="decimal"'));
});
test('QA9: perguntas do preço de personal sem "entre ... a ..." e sem maiúscula depois de ponto e vírgula', () => {
  const pp = readFileSync('src/pages/ferramentas/calculadora-preco-personal-alphaville.astro', 'utf8');
  assert.ok(!/entre \$\{faixaTxt/.test(pp));
  assert.ok(pp.includes("${i ? 'a' : 'A'} ${x.a.data.nome}"));
});
test('QA9: transições que comem a meta inteira culpam as transições, não pedem ritmo "0:00"', () => {
  const p = planoHx({ metaSeg: 3600, ritmoSeg: 450, transSeg: 3600 }, HX.estacoes);
  assert.equal(p.ok, false);
  assert.match(p.erro!, /transições/);
  assert.ok(!/0:00|-\d/.test(p.erro!));
});
test('QA9: Hyrox ressincroniza a divisão ao voltar, grava o plano calculado e abre os detalhes no erro', () => {
  const hx = readFileSync('src/pages/ferramentas/calculadora-hyrox.astro', 'utf8');
  assert.ok(/id="hx-form"[^>]*autocomplete="off"/.test(hx));
  assert.ok(/addEventListener\('pageshow'[\s\S]{0,200}formato\(r\.value, true\)/.test(hx));
  const salva = hx.slice(hx.indexOf('const salvaUrl'), hx.indexOf('const inicio'));
  assert.ok(!/meta\.value|ritmo\.value|trans\.value/.test(salva) && /ultimo\.txt/.test(salva));
  const erro = hx.slice(hx.indexOf('function mostraErro'), hx.indexOf('function render'));
  assert.ok(/closest\('details'\)[\s\S]*\.open = true[\s\S]*campo\.focus\(/.test(erro));
});

// QA10 (08/12/2026): condomínio e academia perto de casa ou do trabalho.
test('QA10: sem resultado, só manda aumentar a distância quando a academia cabe no maior raio', async () => {
  const { dicaSemResultado } = await import('../src/lib/caminho.ts');
  assert.equal(dicaSemResultado(2.1, 0.4, false), 'Aumente a distância para vê-la.');
  assert.match(dicaSemResultado(9.8, 0.4, true), /Mesmo na maior distância[\s\S]*Tire um dos filtros/);
  assert.match(dicaSemResultado(9.8, 0.4, false), /Fica além de 5,0 km|Fica além de 5 km/);
  assert.match(dicaSemResultado(4, 5, true), /^Já está na maior distância: tire um dos filtros/);
  assert.doesNotMatch(dicaSemResultado(5.5, 3, false), /Aumente/);
});

test('QA10: caminho limpa a URL no erro e com localização; os dois resultados acompanham o formulário', () => {
  const cm = readFileSync('src/pages/ferramentas/academia-perto-de-casa-ou-do-trabalho.astro', 'utf8');
  const falha = cm.slice(cm.indexOf('function falha'), cm.indexOf('function buscar'));
  assert.ok(/replaceState\(null, '', location\.pathname\)/.test(falha), 'erro limpa a busca anterior do endereço');
  assert.ok(/aria-invalid[\s\S]*aria-describedby', `[^`]*cm-erro`/.test(falha)  /* desde a rodada 25, soma cm-erro à dica do campo */ && /closest\('\.campo'\)!\.append\(erro\)/.test(falha));
  assert.ok(/A\.id === 'geo' \? location\.pathname/.test(cm), 'com localização, não grava ?b= sozinho');
  assert.ok(/addEventListener\('change', \(\) => \{ if \(!res\.hidden\) buscar\(false\)/.test(cm));
  assert.ok(/\.cm-check input \{[^}]*flex-shrink: 0/.test(cm));
  const tc = readFileSync('src/pages/ferramentas/treino-academia-do-condominio.astro', 'utf8');
  assert.ok(/addEventListener\('change'[^\n]*if \(!res\.hidden\) \{? ?calcular\(false\)/.test(tc));
  assert.ok(/\.tc-res \.tc-bt:focus-visible \{ outline-color: #FF8A33/.test(tc));
});

// QA11 (09/12/2026): buscador Wellhub e TotalPass e academias abertas.
test('QA11: hora com a preposição certa ("à meia-noite", não "às meia-noite")', async () => {
  const { asHora } = await import('../src/lib/horarios.ts');
  assert.equal(asHora(1440), 'à meia-noite');
  assert.equal(asHora(1380), 'às 23h');
  assert.equal(asHora(1410), 'às 23h30');
  const src = readFileSync('src/pages/ferramentas/academias-abertas-alphaville.astro', 'utf8');
  assert.doesNotMatch(src, /às \$\{fimTxt\}|termina às \$\{hora\(/);
});

test('QA11: plano mínimo do Wellhub não fica abaixo do plano em que a nota da ficha diz que as aulas aparecem', () => {
  const ORDEM = ['Starter', 'Basic', 'Basic+', 'Silver', 'Silver+', 'Gold', 'Gold+', 'Platinum', 'Diamond', 'Diamond+'];
  const dir = 'src/data/academias/';
  for (const f of readdirSync(dir)) {
    const y = readFileSync(dir + f, 'utf8');
    const bloco = y.split(/\n- nome: /).find((b) => b.startsWith('Wellhub'));
    if (!bloco) continue;
    const nota = /nota: .*a partir do plano (\w+\+?)/.exec(bloco);
    if (!nota) continue;
    const min = /plano_minimo: (\S+)/.exec(bloco)![1];
    assert.ok(ORDEM.indexOf(min) >= ORDEM.indexOf(nota[1]), `${f}: plano_minimo ${min}, mas a nota diz ${nota[1]}`);
  }
});

test('QA11: TotalPass com a própria data de conferência; foco volta ao resumo depois de um ajuste', () => {
  const wt = readFileSync('src/pages/academias/wellhub-totalpass.astro', 'utf8');
  assert.match(wt, /planos\.totalpass\.conferido_em/);
  assert.match(wt, /url: planos\.totalpass\.url, data: dataLonga\(confTP\)/);
  const ab = readFileSync('src/pages/ferramentas/academias-abertas-alphaville.astro', 'utf8');
  assert.match(ab, /id="ab-resumo" aria-live="polite" tabindex="-1"/);
  assert.match(ab, /buscar\('ajuste'\);[\s\S]{0,200}resumo\.focus\(\)/);
});

test('QA11: hora livre no formulário, região da URL filtra e benefício sem lista de atividades fica a confirmar', () => {
  const ab = readFileSync('src/pages/ferramentas/academias-abertas-alphaville.astro', 'utf8');
  assert.doesNotMatch(ab, /name="hora" step="900"/);
  assert.match(ab, /buscar\('link:regiao'\)/);
  assert.match(ab, /el\('regiao'\)\.addEventListener\('change'/);
  const wt = readFileSync('src/pages/academias/wellhub-totalpass.astro', 'utf8');
  assert.match(wt, /modsConf: Object\.keys\(MODS_BEN\)\.filter\(\(m\) => cobreModalidade\(e, m\) === null\)/);
  assert.match(wt, /não detalha as atividades/);
});

// QA12 (10/12/2026): diária e aula experimental e academias que aceitam personal externo.
test('QA12: WhatsApp só afirma o lugar onde o Montinho atende; nas demais academias que aceitam personal, pergunta', async () => {
  const { mensagemWhatsapp } = await import('../src/lib/acesso.ts');
  assert.match(mensagemWhatsapp({ nome: 'Smart Fit Sodimac Alphaville', personal: 'aceita-com-condicoes' }), /Você consegue me atender lá\?/);
  assert.match(mensagemWhatsapp({ nome: 'Ironberg Alphaville', personal: 'aceita-com-condicoes' }), /Você consegue me atender lá\?/);
  assert.match(mensagemWhatsapp({ nome: 'Arena 18', personal: 'aceita-com-condicoes', atende: true }), /Quero treinar na Arena 18\./);
  const pag = readFileSync(new URL('../src/pages/ferramentas/academias-diaria-aula-experimental-alphaville.astro', import.meta.url), 'utf8');
  assert.match(pag, /atende: !!a\.data\.montinho_atende/);
});

test('QA12: data da URL precisa existir no calendário; empate entre diárias e plano não vira "plano mais em conta"', async () => {
  const { dataValidaFutura, compararDiaria } = await import('../src/lib/acesso.ts');
  assert.equal(dataValidaFutura('2027-02-30', '2026-12-10'), false);
  assert.equal(dataValidaFutura('2026-13-45', '2026-12-10'), false);
  assert.equal(dataValidaFutura('2026-12-09', '2026-12-10'), false);
  assert.equal(dataValidaFutura('2026-12-10', '2026-12-10'), true);
  assert.equal(dataValidaFutura('2028-02-29', '2026-12-10'), true);
  const r = compararDiaria(10000, 5, 50000);
  assert.equal(r.empatam, true); assert.equal(r.compensaDiaria, false);
  const pag = readFileSync(new URL('../src/pages/ferramentas/academias-diaria-aula-experimental-alphaville.astro', import.meta.url), 'utf8');
  assert.match(pag, /r\.empatam \?/);
  assert.match(pag, /qm\.set\('mod'/);
  assert.match(pag, /p\.get\('mod'\)/);
  assert.match(pag, /dataValidaFutura\(dv/);
});

test('QA12: personal externo guarda busca, região e situação na URL e lê ?st=', () => {
  const pag = readFileSync(new URL('../src/pages/ferramentas/academias-que-aceitam-personal-externo.astro', import.meta.url), 'utf8');
  assert.match(pag, /history\.replaceState/);
  assert.match(pag, /por\('st', st\)/);
  assert.match(pag, /get\('st'\)/);
  assert.match(pag, /replace\(\/\\s\+\/g, ' '\)/);
});

test('QA12: prazo do Day Pass da Ironberg conta o dia da compra (fonte: site da unidade)', () => {
  const pag = readFileSync(new URL('../src/pages/ferramentas/academias-diaria-aula-experimental-alphaville.astro', import.meta.url), 'utf8');
  const ficha = readFileSync(new URL('../src/data/academias/ironberg-alphaville.yaml', import.meta.url), 'utf8');
  assert.doesNotMatch(pag + ficha, /7 dias depois da compra/);
});

test('QA12: aviso do filtro de modalidade fica fora das seções que se escondem; busca com rótulo visível e borda com contraste', () => {
  const pag = readFileSync(new URL('../src/pages/ferramentas/academias-diaria-aula-experimental-alphaville.astro', import.meta.url), 'utf8');
  const i = pag.indexOf('id="av-anuncio"'), s = pag.indexOf('id="av-diaria"');
  assert.ok(i > 0 && s > 0 && i < s, '#av-anuncio deve vir antes da seção #av-diaria, fora dela');
  const pe = readFileSync(new URL('../src/pages/ferramentas/academias-que-aceitam-personal-externo.astro', import.meta.url), 'utf8');
  assert.doesNotMatch(pe, /\.pe-busca input\{[^}]*#E3DDCF/);
  assert.match(pe, /class="pe-rotulo"/);
});
// QA13 (11/12/2026): personal presencial ou online e qual academia combina com você.
test('QA13: quem está começando e tem a rotina contra recebe híbrido, nunca online puro', async () => {
  const { avaliar } = await import('../src/lib/formatoPersonal.ts');
  const base = { experiencia: 'comecando', execucao: 'alguns', dor: 'nao', presenca: 'ajuda', video: 'talvez', agenda: 'impossivel', local: 'fora', precisa: 'motivacao', orcamento: 'pesa' };
  const r = avaliar(base); assert.equal(r.tipo, 'hibrido'); assert.ok(r.conflitos.some((c) => /necessidade aponta para o presencial/.test(c)));
  assert.notEqual(avaliar({ ...base, precisa: 'plano', agenda: 'facil', orcamento: 'decisivo' }).tipo, 'online');
});
test('QA13: aviso do valor não diz "sem autonomia" a quem marcou que treina bem sozinho', async () => {
  const { avaliar } = await import('../src/lib/formatoPersonal.ts');
  const r = avaliar({ experiencia: 'nunca', execucao: 'segura', dor: 'nao', presenca: 'sozinho', video: 'sim', agenda: 'facil', local: 'academia', precisa: 'plano', orcamento: 'decisivo' });
  assert.ok(r.orcamentoIgnorado); assert.ok(r.conflitos.every((c) => !/sem autonomia/.test(c)));
});
test('QA13: contraste das bordas e erro junto da pergunta; concordância de "critério"', () => {
  const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /\.chip span\{[^}]*var\(--linha\)/);
  const po = readFileSync(new URL('../src/pages/ferramentas/personal-presencial-ou-online.astro', import.meta.url), 'utf8');
  assert.doesNotMatch(po, /#9aa3b2/i); assert.match(po, /po-falta-msg/); assert.match(po, /aria-invalid/);
  const qa = readFileSync(new URL('../src/pages/ferramentas/qual-academia.astro', import.meta.url), 'utf8');
  assert.match(qa, /' critério'/);
});
test('QA13: qual academia lê o plano do Wellhub da URL e grava as respostas nela', () => {
  const qa = readFileSync(new URL('../src/pages/ferramentas/qual-academia.astro', import.meta.url), 'utf8');
  assert.match(qa, /sel\('wellhub', p\.get\('wellhub'\)\)/); assert.match(qa, /history\.replaceState/);
});
test('QA13: quem diz que não treina sozinho, sem a rotina contra, recebe presencial, não "os dois"', async () => {
  const { avaliar } = await import('../src/lib/formatoPersonal.ts');
  const r = avaliar({ experiencia: 'regular', execucao: 'segura', dor: 'nao', presenca: 'preciso', video: 'sim', agenda: 'facil', local: 'condominio', precisa: 'motivacao', orcamento: 'decisivo' });
  assert.equal(r.tipo, 'presencial');
});
test('QA13: o teste oferece o Diamond+ mesmo sem ficha que o exija; resumo diz quando corta a lista de empatadas', async () => {
  const { planosOferecidos } = await import('../src/lib/fichaPura.ts');
  assert.ok(planosOferecidos([0, 8, null]).includes('Diamond+'));
  const J = JSON.parse(readFileSync(new URL('../src/data/planos-agregadores.json', import.meta.url), 'utf8'));
  assert.ok(J.wellhub.planos.some(([n]: [string]) => n === 'Diamond+'));
  const qa = readFileSync(new URL('../src/pages/ferramentas/qual-academia.astro', import.meta.url), 'utf8');
  assert.match(qa, /empatam mais perto/);
  const po = readFileSync(new URL('../src/pages/ferramentas/personal-presencial-ou-online.astro', import.meta.url), 'utf8');
  assert.doesNotMatch(po, /fica entre \$\{faixaTxt/);
});
// QA14 (12/12/2026): comparador de academias e checklist de visita.
test('QA14: comparador mostra domingo "a confirmar" e avisa que a soma de horas deixa o dia de fora', async () => {
  const { domingoTexto } = await import('../src/lib/fichaPura.ts');
  const h = { seg: ['00:00-23:59'], ter: ['00:00-23:59'], qua: ['00:00-23:59'], qui: ['00:00-23:59'], sex: ['00:00-23:59'], sab: ['00:00-23:59'], dom: [] };
  assert.equal(domingoTexto(h as any, { dom: 'a-confirmar' } as any), 'domingo a confirmar');
  const dados = readFileSync(new URL('../src/lib/dados.ts', import.meta.url), 'utf8');
  assert.match(dados, /domingoTxt: domingoTexto\(/); assert.match(dados, /diasAConfirmar:/);
  const cmp = readFileSync(new URL('../src/pages/ferramentas/comparador.astro', import.meta.url), 'utf8');
  assert.match(cmp, /domingoTxt === 'domingo a confirmar'/); assert.match(cmp, /a confirmar\)/);
});
test('QA14: comparador marca o destaque da casa e não grava academia repetida na URL', () => {
  const cmp = readFileSync(new URL('../src/pages/ferramentas/comparador.astro', import.meta.url), 'utf8');
  assert.match(cmp, /destaque da casa/); assert.match(cmp, /Destaque · publicidade da casa/);
  assert.match(cmp, /ids\.forEach\(function \(id, i\) \{ q\.set\('abc'\[i\], id\); \}\)/);
  assert.match(cmp, /A mesma academia foi escolhida mais de uma vez/);
});
test('QA14: CTA padrão dos guias não diz que o Montinho atende em academias sem a ressalva', () => {
  const g = readFileSync(new URL('../src/components/GuiaPagina.astro', import.meta.url), 'utf8');
  assert.doesNotMatch(g, /atende em academias e condomínios/); assert.match(g, /dependendo das regras do local/);
});
test('QA14: Gaviões com endereço do site oficial e telefone com proveniência própria', () => {
  const y = readFileSync(new URL('../src/data/academias/gavioes-24h-alphaville.yaml', import.meta.url), 'utf8');
  assert.match(y, /^endereco: Rua Juruá, 253/m); assert.match(y, /- campos:\n  - telefone\n/); assert.doesNotMatch(y, /segundo a ficha do guia/);
});
test('QA14: tabela do comparador cabe em 320 px, avisa a rolagem, aria-live só no resumo e impressão sem corte', () => {
  const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  assert.match(css, /@media \(max-width:400px\)\{table\.tab-cmp/); assert.match(css, /scroll-padding-left/);
  assert.match(css, /\.rolagem\{overflow:visible!important/); assert.match(css, /fieldset\{break-inside:avoid\}/);
  const cmp = readFileSync(new URL('../src/pages/ferramentas/comparador.astro', import.meta.url), 'utf8');
  assert.doesNotMatch(cmp, /<section class="bloco fino" aria-live/); assert.match(cmp, /id="cmp-aviso"/); assert.match(cmp, /id="cmp-dica"/);
});

// QA rodada 15 (13/12/2026): página de preços com texto fixo que não acompanhava as fichas.
import { precoPlanoRede, adesaoPlanoRede, empatadasNoMenor, adesao } from '../src/lib/precos.ts';
import { parse as parseYaml } from 'yaml';
const fichaSF = (id: string) => { const d = parseYaml(readFileSync(`src/data/academias/${id}.yaml`, 'utf8')); return { nome: d.nome as string, planos: d.mensalidade.planos }; };
const SF = ['smart-fit-barueri-av-zelia', 'smart-fit-barueri-centro', 'smart-fit-carrefour-tambore', 'smart-fit-estrada-das-pitas', 'smart-fit-parque-shopping-barueri', 'smart-fit-sodimac-alphaville'].map(fichaSF);
test('QA15: Plano Black da Smart Fit sai das fichas (R$ 159,90 em todas desde 01/01/2027, QA34; promoção continua descrita quando existir)', () => {
  const b = precoPlanoRede(SF, 'Plano Black');
  assert.equal(b.texto, 'custa R$ 159,90 em todas');
  const promo = precoPlanoRede([{ nome: 'A', planos: [{ nome: 'Plano Black', preco: 'R$ 139,90/mês', condicoes: 'Promoção; depois, R$ 159,90 por mês.' }] }, { nome: 'B', planos: [{ nome: 'Plano Black', preco: 'R$ 159,90/mês', condicoes: '' }] }], 'Plano Black');
  assert.ok(promo.texto.startsWith('custa R$ 139,90 na A (promoção; depois, R$ 159,90)'), promo.texto);
  assert.ok(!readFileSync('src/pages/academias/precos.astro', 'utf8').includes('Em todas, o Plano Black custa R$ 159,90'));
});
test('QA15: adesão do Plano Black agrupada pelas fichas', () => {
  assert.equal(adesao('Com fidelidade. Adesão grátis.'), 'grátis');
  assert.equal(adesao('Adesão de R$ 29,90. Primeiro mês'), 'R$ 29,90');
  assert.equal(adesao('Com fidelidade.'), null);
  const a = adesaoPlanoRede(SF, 'Plano Black');
  const gratis = a.grupos.find(([k]) => k === 'grátis')![1];
  // Conferido em 01/01/2027 (QA34): Carrefour e Sodimac voltaram a cobrar adesão, de R$ 9,90.
  assert.deepEqual([...gratis].sort(), ['Smart Fit Barueri Av. Zélia', 'Smart Fit Barueri Centro', 'Smart Fit Estrada das Pitas', 'Smart Fit Parque Shopping Barueri']);
  assert.deepEqual([...a.grupos.find(([k]) => k === 'R$ 9,90')![1]].sort(), ['Smart Fit Carrefour Hiper Tamboré', 'Smart Fit Sodimac Alphaville']);
  assert.equal(a.grupos.find(([k]) => k === 'R$ 29,90'), undefined);
});
test('QA15: empate no menor preço cita todas, e a faixa de Alphaville não afirma fidelidade para todas', () => {
  const xs = [{ n: 'Bluefit Tamboré', v: 129.9 }, { n: 'Smart Fit Carrefour', v: 129.9 }, { n: 'Smart Fit Sodimac', v: 129.9 }, { n: 'Ironberg', v: 399 }];
  assert.deepEqual(empatadasNoMenor(xs, (x) => x.v).map((x) => x.n), ['Bluefit Tamboré', 'Smart Fit Carrefour', 'Smart Fit Sodimac']);
  assert.deepEqual(empatadasNoMenor([], (x: number) => x), []);
  const src = readFileSync('src/pages/academias/precos.astro', 'utf8');
  assert.ok(!src.includes('(${alpha[0].data.nome}) a ${brl'));
  assert.ok(!src.includes('em planos com fidelidade'));
  assert.ok(!src.includes("a mais barata com preço publicado é a ${alpha[0]"));
});
test('QA15: "Leia também" não repete URL e a SIX é comparada com o plano certo', () => {
  const lt = readFileSync('src/components/LeiaTambem.astro', 'utf8');
  assert.ok(lt.includes('[...new Set(explicitos ?? RELACIONADOS[url] ?? [])]'));
  const src = readFileSync('src/pages/academias/precos.astro', 'utf8');
  assert.ok(!src.includes('cerca de dez vezes o preço das academias mais caras'));
  // 3.900 / 599 ≈ 6,5 (plano mensal); 3.900 / 399 ≈ 9,8 (plano de entrada)
  assert.ok(3900 / 599 > 6 && 3900 / 599 < 7 && Math.round(3900 / 399) === 10);
});
test('QA16: calculadora de preço explica o pacote de 2 a 3× sobre SESSOES_REF e liga a calculadora de custo', () => {
  const src = readFileSync('src/pages/ferramentas/calculadora-preco-personal-alphaville.astro', 'utf8');
  assert.ok(src.includes('base de ${SESSOES_REF} sessões'));
  assert.ok(src.includes('id="pp-anuncio" aria-live="polite"'));
  assert.ok(!src.includes('<section class="pp-res" id="pp-res" aria-live'));
  assert.ok(src.includes('a <a href="/ferramentas/custo-para-treinar-em-alphaville/?personal=1&amp;de=preco-personal">calculadora de custo</a> faz essa conta'));
});
test('QA16: calculadora de custo — origem do analytics, exemplo sem eventos falsos, faixa de baixo custo com Bluefit', () => {
  const src = readFileSync('src/pages/ferramentas/custo-para-treinar-em-alphaville.astro', 'utf8');
  assert.ok(src.includes("de && /^[a-z-]{1,30}$/.test(de) ? de"));
  assert.ok(src.includes('if (!carregando && !jaSimulou') && src.includes('if (!carregando && !jaComparou'));
  assert.ok(src.includes("['smart-fit-', 'panobianco-', 'bluefit-']"));
  assert.ok(!src.includes('O guia não publica preço de personal'));
  assert.ok(src.includes('@media (max-width:374px){.calc .linha2{grid-template-columns:1fr}'));
});
test('QA16: textos do site acompanham os preços conferidos em 14/12 (Platinum R$ 154,90; sem Plano Smart no Centro)', () => {
  for (const f of ['src/content/guias/personal-trainer-panobianco-barueri-centro.md', 'src/content/guias/academia-centro-barueri.md', 'src/content/guias/danca.md', 'src/pages/guias/panobianco-bluefit-ou-gavioes.astro'])
    assert.ok(!/Platinum[^.]{0,30}139,90|R\$ 139,90 \(sem fidelidade\)|R\$ 119,90 e R\$ 139,90/.test(readFileSync(f, 'utf8')), f);
  assert.ok(!readFileSync('src/content/guias/personal-trainer-smart-fit-barueri-centro.md', 'utf8').includes('| Plano Smart |'));
});

// QA rodada 17 (15/12/2026): calculadora Hyrox e treino no condomínio.
import { avaliar as avaliarTC } from '../src/lib/treinoCondominio.ts';
test('QA17: veredito adaptado só cita o elástico quando ele foi marcado', () => {
  const r = avaliarTC(['barra', 'banco'], 3, 'treina');
  assert.equal(r.veredito, 'adaptado');
  assert.ok(!r.resumo.includes('elástico'), r.resumo);
  const e = avaliarTC(['elasticos'], 3, 'treina');
  assert.ok(e.resumo.includes('(como o elástico)'), e.resumo);
});
test('QA17: FAQs do condomínio não contradizem a ferramenta (puxar com kettlebell ou polia; halteres e kettlebell no topo)', () => {
  const src = readFileSync('src/pages/ferramentas/treino-academia-do-condominio.astro', 'utf8');
  assert.ok(!src.includes('sem um elástico, uma fita de suspensão, uma barra fixa ou um par de halteres'));
  assert.ok(src.includes('halteres, kettlebell, polia ou barra com anilhas'));
  assert.ok(src.includes('um jogo de halteres com várias cargas ou um kettlebell'));
});
import { LIMITES as LIM_HX } from '../src/lib/hyrox.ts';
test('QA17: Hyrox recusa estação e transições acima de 30:00 (antes saía plano de 1667h)', () => {
  assert.equal(LIM_HX.estacaoMax, 1800);
  const a = plano({ metaSeg: 5400, ritmoSeg: 360, transSeg: 0, estacoesSeg: [99999, 1, 1, 1, 1, 1, 1, 1] }, EH);
  assert.equal(a.ok, false); assert.match(a.erro!, /no máximo 30 minutos. Confira os tempos das estações/);
  const b = plano({ metaSeg: 5400, ritmoSeg: 360, transSeg: 1e21 }, EH);
  assert.equal(b.ok, false); assert.match(b.erro!, /transições, somadas/);
  assert.equal(plano({ metaSeg: 5400, ritmoSeg: 360, transSeg: 1800 }, EH).ok, true);
});
test('QA17: erro na Hyrox limpa o plano antigo; dias da URL do condomínio validados', () => {
  const hx = readFileSync('src/pages/ferramentas/calculadora-hyrox.astro', 'utf8');
  assert.ok(hx.includes("if (ultimo) { ultimo = null; history.replaceState"));
  const tc = readFileSync('src/pages/ferramentas/treino-academia-do-condominio.astro', 'utf8');
  assert.ok(!tc.includes("[value=\"${p0.get('dias')}\"]"));
  assert.ok(tc.includes('(DIAS_OK as readonly number[]).includes(dv)'));
});
test('QA17: acessibilidade da Hyrox e do condomínio (erro junto ao campo, sem região ao vivo gigante, anúncio no condomínio)', () => {
  const hx = readFileSync('src/pages/ferramentas/calculadora-hyrox.astro', 'utf8');
  assert.ok(!hx.includes('id="hx-cargas" aria-live'));
  assert.ok(hx.includes("(campo.closest('label') ?? campo).after(erro)"));
  assert.ok(hx.includes('e.preventDefault(); limpaErro();'));
  assert.ok(!hx.includes('aria-describedby="hx-meta-a"'));
  const tc = readFileSync('src/pages/ferramentas/treino-academia-do-condominio.astro', 'utf8');
  assert.ok(tc.includes('id="tc-anuncio" aria-live="polite"'));
  assert.match(readFileSync('src/styles/global.css', 'utf8'), /input\[type=search\]\{[^}]*border:1px solid #8A8170/);
});

// ---------- QA 18 (16/12/2026): academia perto de casa ou do trabalho e buscador Wellhub e TotalPass ----------
import { analisar as analisarQA18, dicaSemResultado as dicaQA18 } from '../src/lib/caminho.ts';

test('QA18: sem resultado com dois pontos, a dica olha o ponto mais perto de uma academia (não só a saída)', () => {
  const casa = { lat: -23.40, lng: -46.95 }, trab = { lat: -23.50, lng: -46.85 };
  const lugares = [{ id: 'x', nome: 'X', lat: -23.503, lng: -46.853 }, { id: 'y', nome: 'Y', lat: -23.39, lng: -46.96 }] as any;
  const an = analisarQA18(casa as any, trab as any, lugares, 0.2);
  assert.equal(an.casa.length + an.trabalho.length + an.caminho.length, 0);
  assert.equal(an.maisPertoRota!.item.lugar.id, 'x');
  assert.equal(an.maisPertoRota!.onde, 'trabalho');
  assert.ok(an.maisPertoRota!.d < 0.5);
  assert.equal(dicaQA18(an.maisPertoRota!.d, 0.2, true), 'Aumente a distância para vê-la.');
  // Sem destino, continua sendo a mais próxima da saída.
  const so = analisarQA18(casa as any, null, lugares, 0.2);
  assert.equal(so.maisPertoRota!.onde, 'casa');
  assert.equal(so.maisPertoRota!.item.lugar.id, 'y');
  const pg = readFileSync('src/pages/ferramentas/academia-perto-de-casa-ou-do-trabalho.astro', 'utf8');
  assert.ok(pg.includes('an.maisPertoRota') && !pg.includes('dicaSemResultado(an.maisPertoCasa'));
});

test('QA18: buscador de benefícios ignora mod com nome de propriedade e explica academia sem benefício vinda do comparador', () => {
  const wt = readFileSync('src/pages/academias/wellhub-totalpass.astro', 'utf8');
  assert.ok(wt.includes("Object.hasOwn(J.mods, p.get('mod')!)") && !wt.includes("J.mods[p.get('mod')!]"));
  assert.ok(wt.includes('avisoSem') && wt.includes('não ${sem.length > 1'));
  assert.ok(!/<th scope="row">\{planos\.\w+\.planos\[i\]\?\.\[0\] \?\? ''\}<\/th>/.test(wt), 'cabeçalho de linha vazio na tabela de planos');
  assert.ok(wt.includes('<div class="par-card"><h3>'), 'cartão do modo par sem pular de h2 para h4');
});

test('QA18: acessibilidade do caminho (anúncio da busca refeita, erro some ao corrigir) e seletor sem corte', () => {
  const pg = readFileSync('src/pages/ferramentas/academia-perto-de-casa-ou-do-trabalho.astro', 'utf8');
  assert.ok(pg.includes('id="cm-anuncio" aria-live="polite"'));
  assert.ok(pg.includes('else if (!erro.hidden) limparErro()'));
  const css = readFileSync('src/styles/global.css', 'utf8');
  const sv = css.match(/\n\.sel-valor\{[^}]*\}/)![0];
  assert.ok(!sv.includes('nowrap') && sv.includes('line-clamp:3'));
});

test('QA18: unidade que o benefício lista com musculação, mas a ficha não conta, não vira "não lista musculação"', async () => {
  const { planoComum, listaMasNaoConta } = await import('../src/lib/beneficios.ts');
  const estudio = [{ nome: 'Wellhub', situacao: 'confirmada', plano_minimo: 'Silver+', atividades: ['Musculação', 'Pilates'], musculacao: false }] as any;
  const academia = [{ nome: 'Wellhub', situacao: 'confirmada', plano_minimo: 'Silver', atividades: ['Musculação'], musculacao: true }] as any;
  assert.equal(listaMasNaoConta(estudio[0], 'musculacao'), true);
  assert.equal(listaMasNaoConta(estudio[0], 'pilates'), false);
  assert.equal(listaMasNaoConta({ ...estudio[0], atividades: ['Pilates'] }, 'musculacao'), false);
  const r = planoComum(estudio, academia, 'Wellhub', 'musculacao', ['Starter', 'Basic', 'Basic+', 'Silver', 'Silver+', 'Gold'], ['Estúdio', 'Academia']);
  assert.equal(r.tipo, 'incompativel');
  assert.ok(r.tipo === 'incompativel' && /cita musculação/.test(r.motivo) && !/não lista/.test(r.motivo));
  const wt = readFileSync('src/pages/academias/wellhub-totalpass.astro', 'utf8');
  assert.ok(wt.includes("listaMasNaoConta(l.e, 'musculacao')") && wt.includes('listaMasNaoConta(c.e, mod)'));
});

// ---------- QA 19 (17/12/2026): academias abertas e diária e aula experimental ----------
import { avaliar as avaliarQA19, min as minQA19, type Feriado as FeriadoQA19 } from '../src/lib/horarios.ts';

test('QA19: véspera de feriado às 23h30, quem fecha à meia-noite e só reabre de manhã "fecha antes" (não "a confirmar")', () => {
  const sem = { seg: ['05:00-23:59'], ter: ['05:00-23:59'], qua: ['05:00-23:59'], qui: ['05:00-23:59'], sex: ['05:00-23:59'], sab: ['08:00-17:00'], dom: ['08:00-14:00'] };
  const NATAL: FeriadoQA19[] = [{ data: '2026-12-25', nome: 'Natal', abrangencia: 'nacional' }];
  const comGrade = { horario: sem, municipio: 'Barueri', horario_feriados: { faixas: ['08:00-14:00'] } } as any;
  const r1 = avaliarQA19(comGrade, '2026-12-24', minQA19('23:30'), 60, NATAL);
  assert.equal(r1.tipo, 'incompativel'); assert.equal(r1.tipo === 'incompativel' && r1.motivo, 'fecha-antes');
  const semGrade = { horario: sem, municipio: 'Barueri' } as any;
  const r2 = avaliarQA19(semGrade, '2026-12-24', minQA19('23:30'), 60, NATAL);
  assert.equal(r2.tipo === 'incompativel' && r2.motivo, 'fecha-antes');
  // 24 horas: o feriado pode manter a madrugada aberta; continua "a confirmar".
  const h24 = { horario: Object.fromEntries(Object.keys(sem).map((d) => [d, ['00:00-23:59']])), municipio: 'Barueri' } as any;
  assert.equal(avaliarQA19(h24, '2026-12-24', minQA19('23:30'), 60, NATAL).tipo, 'a-confirmar');
  // Dentro do horário, na véspera, continua compatível.
  assert.equal(avaliarQA19(comGrade, '2026-12-24', minQA19('22:00'), 60, NATAL).tipo, 'compativel');
});

test('QA19: feriados municipais de Barueri em 2027 (Decreto 10.507/2026) e textos sem "decreto não publicado"', () => {
  const F = JSON.parse(readFileSync('src/data/feriados.json', 'utf8'));
  const bar = F.feriados.filter((f: any) => f.municipio === 'Barueri' && f.data.startsWith('2027')).map((f: any) => f.data);
  assert.deepEqual(bar, ['2027-03-26', '2027-05-27', '2027-06-24']);
  assert.ok(!F.municipais_pendentes.some((x: any) => x.municipio === 'Barueri'));
  assert.ok(!readFileSync('src/pages/ferramentas/academias-abertas-alphaville.astro', 'utf8').includes('entra quando a prefeitura publicar'));
});

test('QA19: acessibilidade e região nas duas ferramentas; empate da diária sem contradição', () => {
  const ab = readFileSync('src/pages/ferramentas/academias-abertas-alphaville.astro', 'utf8');
  assert.ok(ab.includes('d.checkValidity()) buscar(\'regiao\')'));
  assert.ok(/@media \(max-width: 359px\) \{ \.ab \.ab-campos/.test(ab));
  const av = readFileSync('src/pages/ferramentas/academias-diaria-aula-experimental-alphaville.astro', 'utf8');
  assert.ok(av.includes('id="av-resumo" aria-live="polite" tabindex="-1"') && av.includes('aplicar(); resumo.focus();'));
  assert.ok(av.includes('r.empatam ? r.idasParaEmpatar + 1'));
  const css = readFileSync('src/styles/global.css', 'utf8');
  assert.ok(/\n\.sel-valor\{[^}]*overflow-wrap:break-word/.test(css));
});

test('QA19: véspera de feriado — diária que vence às 23h59 diz "não cabe" antes do "a confirmar"; motivo próprio da madrugada', async () => {
  const { disponibilidade } = await import('../src/lib/acesso.ts');
  const { avaliar, textoMotivo } = await import('../src/lib/horarios.ts');
  const h24 = { horario: Object.fromEntries(['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'].map((d) => [d, ['00:00-23:59']])), municipio: 'Barueri', horario_feriados: { faixas: ['00:00-23:59'] } } as any;
  const NATAL = [{ data: '2026-12-25', nome: 'Natal', abrangencia: 'nacional' }] as any;
  const r = avaliar(h24, '2026-12-24', 23 * 60 + 15, 60, NATAL);
  assert.equal(r.tipo === 'a-confirmar' && r.motivo, 'madrugada-a-confirmar');
  assert.match(textoMotivo('madrugada-a-confirmar'), /dia seguinte/);
  const d = disponibilidade(h24, { vale_ate: '23:59' } as any, '2026-12-24', 23 * 60 + 15, 60, NATAL);
  assert.equal(d.tipo, 'diaria-vence');
  // Sem limite de diária, continua a confirmar.
  assert.equal(disponibilidade(h24, {} as any, '2026-12-24', 23 * 60 + 15, 60, NATAL).tipo, 'a-confirmar');
});

test('QA19: academias abertas — data inexistente vira hoje, data passada barrada em toda busca, filtro do link visível, 45 min só quando encurta', () => {
  const ab = readFileSync('src/pages/ferramentas/academias-abertas-alphaville.astro', 'utf8');
  assert.ok(ab.includes('dataValidaFutura(dv, agoraSP().data)'));
  assert.ok(ab.includes("(el('data') as HTMLInputElement).checkValidity()) { (el('data') as HTMLInputElement).reportValidity()"));
  assert.ok(ab.includes('class="ab-filtro"') && /ids = \[\];( idsFora = 0;)? \/\/ QA 19/.test(ab));
  assert.ok(ab.includes("(dur > 45 ? '<button type=\"button\" data-aj=\"curto\">"));
  const av = readFileSync('src/pages/ferramentas/academias-diaria-aula-experimental-alphaville.astro', 'utf8');
  assert.ok(av.includes("el('idas').value === '1' ? 'ida' : 'idas'"));
});

test('QA20: personal externo lê região e situação da URL antes de aplicar (aplicar() regrava a URL)', () => {
  const src = readFileSync(new URL('../src/pages/ferramentas/academias-que-aceitam-personal-externo.astro', import.meta.url), 'utf8');
  const ini = src.slice(src.indexOf("chips('st'"));
  const leSt = ini.search(/get\('st'\)|st0 = p0\.get\('st'\)/);
  const primeiroAplicar = ini.search(/^\s*(if \(mudou\) )?aplicar\(\);$/m);
  assert.ok(leSt >= 0 && primeiroAplicar >= 0);
  assert.ok(leSt < primeiroAplicar, 'o parâmetro st precisa ser lido antes do primeiro aplicar()');
});

test('QA20: presencial ou online esconde o resultado antigo quando uma resposta muda', () => {
  const src = readFileSync(new URL('../src/pages/ferramentas/personal-presencial-ou-online.astro', import.meta.url), 'utf8');
  assert.match(src, /f\.addEventListener\('change', \(\) => \{[^\n]*res\.hidden = true/);
});

test('QA20: textos da regra (presencial com diferença pequena) e da origem da informação do Montinho', () => {
  const po = readFileSync(new URL('../src/pages/ferramentas/personal-presencial-ou-online.astro', import.meta.url), 'utf8');
  assert.match(po, /a diferença pequena vira indicação do presencial/);
  assert.match(po, /de 2 a 3× por semana/);
  const pe = readFileSync(new URL('../src/pages/ferramentas/academias-que-aceitam-personal-externo.astro', import.meta.url), 'utf8');
  assert.doesNotMatch(pe, /ou por quem atende na unidade\{/);
  assert.match(pe, /Ironberg Alphaville, confirmada por ele em 10\/12\/2026/);
});

test('QA21: Bodytech no Wellhub Silver+ leva a ressalva de horário restrito (ficha, dados, comparador e teste)', () => {
  const y = readFileSync(new URL('../src/data/academias/bodytech-iguatemi-alphaville.yaml', import.meta.url), 'utf8');
  assert.match(y, /plano_minimo: Silver\+\n[\s\S]*todos_horarios_a_partir: Gold/);
  const dados = readFileSync(new URL('../src/lib/dados.ts', import.meta.url), 'utf8');
  assert.match(dados, /wellhubTodos: agregador\(a, 'Wellhub'\)\?\.todos_horarios_a_partir/);
  const cmp = readFileSync(new URL('../src/pages/ferramentas/comparador.astro', import.meta.url), 'utf8');
  assert.match(cmp, /horário restrito; todos os horários a partir do/);
  const qa = readFileSync(new URL('../src/pages/ferramentas/qual-academia.astro', import.meta.url), 'utf8');
  assert.match(qa, /só em horários restritos/);
});

test('QA21: o resumo do qual academia conta o cartão do destaque quando ele fica fora da contagem', () => {
  const qa = readFileSync(new URL('../src/pages/ferramentas/qual-academia.astro', import.meta.url), 'utf8');
  assert.match(qa, /as 6 primeiras em ordem alfabética' \+ \(dest && mostra\.indexOf\(dest\) < 0 \? ', depois do destaque da casa' : ''\)/);
  assert.match(qa, /O primeiro cartão é o destaque da casa, fora dessa conta/);
});

test('QA21: o comparador rola até o item focado dentro da tabela', () => {
  const cmp = readFileSync(new URL('../src/pages/ferramentas/comparador.astro', import.meta.url), 'utf8');
  assert.match(cmp, /res\.addEventListener\('focusin'[^\n]*scrollIntoView\(\{ block: 'nearest', inline: 'nearest' \}\)/);
});

test('QA21: o comparador marca "(preço da rede)" quando a mensalidade é da rede', () => {
  const cmp = readFileSync(new URL('../src/pages/ferramentas/comparador.astro', import.meta.url), 'utf8');
  assert.match(cmp, /d\.mensalidadeRede && !\/rede\/i\.test\(d\.mensalidade\) \? ' <span class="incerto">\(preço da rede\)<\/span>'/);
  const dados = readFileSync(new URL('../src/lib/dados.ts', import.meta.url), 'utf8');
  assert.match(dados, /mensalidadeRede: a\.data\.mensalidade\?\.abrangencia === 'rede'/);
});

test('QA22: o checklist relê o armazenamento antes de gravar, recusa array e compartilha o endereço limpo', () => {
  const ck = readFileSync(new URL('../src/pages/ferramentas/checklist.astro', import.meta.url), 'utf8');
  assert.match(ck, /Array\.isArray\(v\) \|\| typeof v !== 'object'/);
  assert.match(ck, /addEventListener\('change', function \(\) \{ salvo = ler\(\);/);
  assert.match(ck, /window\.addEventListener\('storage'/);
  assert.match(ck, /var limpo = location\.origin \+ location\.pathname;/);
  assert.doesNotMatch(ck, /location\.href/);
});

test('QA22: a FAQ da perto-de diz que a Bodytech fica no Shopping Iguatemi Alphaville, como a ficha', () => {
  const pd = readFileSync(new URL('../src/pages/academias/perto-de.astro', import.meta.url), 'utf8');
  assert.match(pd, /No Shopping Iguatemi Alphaville fica a Bodytech/);
  const bt = readFileSync(new URL('../src/data/academias/bodytech-iguatemi-alphaville.yaml', import.meta.url), 'utf8');
  assert.match(bt, /Shopping Iguatemi Alphaville/);
});

test('QA22: o aviso do compartilhar quebra o endereço, não vira maiúsculas e fica na tela; limpar pede confirmação', () => {
  const ck = readFileSync(new URL('../src/pages/ferramentas/checklist.astro', import.meta.url), 'utf8');
  assert.match(ck, /<span id="ck-ok" class="cor-marca"[^>]*overflow-wrap:anywhere/);
  assert.match(ck, /avisa\('Não deu para copiar\. O endereço é ' \+ limpo, true\)/);
  assert.match(ck, /if \(n && !window\.confirm\(/);
});

test('QA23: "Primeiro mês a R$ X" entra no 1º mês e no ano; "Matrícula grátis" vira R$ 0; "+" dos meses para em 36', async () => {
  const { planosMensais, calcular, cenarioVazio, limitePasso } = await import('../src/lib/custo.ts');
  const [p] = planosMensais([{ nome: 'Plano Gold', preco: 'R$ 169,90/mês', condicoes: 'Fidelidade de 12 meses. Primeiro mês a R$ 9,90, segundo a página. Matrícula grátis.' }]);
  assert.equal(p.mesPromo, 990);
  assert.equal(p.inicial, 0);
  const c = { ...cenarioVazio('x'), acessoValor: '169,90', mesPromo: 990, freqValor: '3' };
  const r = calcular(c);
  assert.equal(r.primeiroMes, 990);
  assert.equal(r.ano, 990 + 16990 * 11);
  assert.equal(limitePasso({ freqPeriodo: 'semana', personalAulasPeriodo: 'semana' }, 'avistaMeses'), 36);
});

test('QA23: preços sem valor fixo de adesão do Carrefour nem fidelidade fixa na mais barata', () => {
  const pr = readFileSync(new URL('../src/pages/academias/precos.astro', import.meta.url), 'utf8');
  assert.doesNotMatch(pr, /o Carrefour cobra adesão de R\$ 29,90/);
  assert.match(pr, /const fidelidade = \(a: Academia\)/);
  assert.match(pr, /empatadasTopo/);
  assert.doesNotMatch(pr, /não tem fichas de Alliance e Gracie Barra/);
});

test('QA23: a calculadora anuncia erros de valor e o número de academias da busca', () => {
  const ck = readFileSync(new URL('../src/pages/ferramentas/custo-para-treinar-em-alphaville.astro', import.meta.url), 'utf8');
  assert.match(ck, /anuncio\.textContent = \[\.\.\.erros, \.\.\.partes/);
  assert.match(ck, /academias encontradas/);
  assert.match(ck, /\.moeda:has\(input:focus-visible\)/);
  assert.match(ck, /a\.planos\.filter\(planoRegular\)/);
  assert.match(ck, /Destaque · publicidade da casa/);
});

// Rodada 24 (22/12/2026): calculadora Hyrox e calculadora de preço de personal.
import { fechamento as fechamentoHx, textoPlano as textoPlanoHx, rotuloDivisao as rotuloHx, type DadosHyrox as DHx } from '../src/lib/hyrox.ts';
const JHX = JSON.parse(readFileSync(new URL('../src/data/hyrox.json', import.meta.url), 'utf8')) as DHx;

test('QA24 hyrox: 8 estações preenchidas que fecham na meta não falam de "estações em branco"', () => {
  const p = planoHx({ metaSeg: 5400, ritmoSeg: 360, estacoesSeg: Array(8).fill(315) }, JHX.estacoes);
  assert.ok(p.ok); assert.equal(p.diferenca, 0); assert.equal(p.livres, 0);
  const f = fechamentoHx(p, 5400);
  assert.doesNotMatch(f, /em branco|0:00/);
  assert.match(f, /fecha exatamente na meta de 1h30min/);
  // Com estações em branco, a frase continua a mesma de antes.
  const q = planoHx({ metaSeg: 5400, ritmoSeg: 360, estacoesSeg: [300] }, JHX.estacoes);
  assert.match(fechamentoHx(q, 5400), /deixou em branco precisam sair em/);
});

test('QA24 hyrox: texto copiado sem parênteses duplos no nome da estação', () => {
  const p = planoHx({ metaSeg: 5400, ritmoSeg: 360 }, JHX.estacoes);
  const t = textoPlanoHx(p, JHX.divisoes[0], 360);
  assert.doesNotMatch(t, /\)\s*\(/);
  assert.ok(rotuloHx(JHX.divisoes[0]).length > 0);
});

test('QA24 hyrox: URL com meta ou ritmo inválidos é limpa e não monta plano padrão', () => {
  const pg = readFileSync(new URL('../src/pages/ferramentas/calculadora-hyrox.astro', import.meta.url), 'utf8');
  assert.match(pg, /metaOk && ritmoOk/);
  assert.match(pg, /history\.replaceState\(null, '', d0 \?/);
  assert.match(pg, /\.hx-res:focus-visible/);
  assert.doesNotMatch(pg, /hx-op span \{[^}]*#9aa3b2/i);
});

test('QA24b hyrox: piso de 1 minuto por estação (decisão do Renato, 23/12/2026)', () => {
  // Antes: 1:00:00 a 7:00 deixava 30 s por estação e passava; uma estação de 0:10 preenchida também passava.
  assert.equal(planoHx({ metaSeg: 3600, ritmoSeg: 420 }, JHX.estacoes).ok, false);
  const curta = planoHx({ metaSeg: 5400, ritmoSeg: 360, estacoesSeg: [10] }, JHX.estacoes);
  assert.equal(curta.ok, false); assert.match(curta.erro!, /pelo menos 1 minuto/);
  assert.equal(planoHx({ metaSeg: 5400, ritmoSeg: 360, estacoesSeg: [60] }, JHX.estacoes).ok, true);
  // Distribuição automática nunca fica abaixo de 1 minuto.
  const p = planoHx({ metaSeg: 3600, ritmoSeg: 390 }, JHX.estacoes);
  assert.ok(p.ok); assert.ok(p.segmentos.filter((s) => s.tipo === 'estacao').every((s) => s.dur >= 60));
});

// Rodada 25 (23/12/2026): treino no condomínio e academia perto de casa ou do trabalho.
import { textoMais as textoMaisCm } from '../src/lib/caminho.ts';
test('QA25 caminho: no raio mínimo (400 m) o "E mais N" não manda diminuir a distância', () => {
  assert.doesNotMatch(textoMaisCm(18, 0.4), /diminua a distância/);
  assert.match(textoMaisCm(18, 0.4), /E mais 18: use os filtros/);
  assert.match(textoMaisCm(3, 1.6), /diminua a distância/);
});
test('QA25 caminho: "Usar minha localização" refaz a busca que está na tela; dica do destino ligada ao botão', () => {
  const pg = readFileSync('src/pages/ferramentas/academia-perto-de-casa-ou-do-trabalho.astro', 'utf8');
  const geo = pg.slice(pg.indexOf("$('cm-geo').addEventListener"), pg.indexOf('// Link com estado'));
  assert.match(geo, /selA\.value = 'geo';[\s\S]*if \(!res\.hidden\) buscar\(false\)/);
  assert.match(pg, /aria-describedby="cm-b-dica"/);
  assert.match(readFileSync('src/scripts/seletor.ts', 'utf8'), /sel\.getAttribute\('aria-describedby'\)/);
  assert.match(pg, /\.cm-check input \{ width: 24px; height: 24px;/);
});
test('QA25 condomínio: grupos de equipamentos com rótulo ligado e FAQ do regimento com a fonte', () => {
  const pg = readFileSync('src/pages/ferramentas/treino-academia-do-condominio.astro', 'utf8');
  assert.match(pg, /role="group" aria-labelledby=\{`tc-g\$\{gi\}`\}/);
  assert.match(pg, /art\. 1\.334, V\), que o síndico faz cumprir/);
  assert.doesNotMatch(pg, /ou por regra do síndico/);
  assert.doesNotMatch(pg, /tc-op span \{[^}]*#9aa3b2/i);
});
test('QA25 caminho: o cabeçalho Permissions-Policy deixa o próprio site pedir a localização', () => {
  // No ar, "geolocation=()" bloqueava o botão "Usar minha localização" (erro só em produção; o preview local não manda o cabeçalho).
  const v = readFileSync('vercel.json', 'utf8');
  assert.match(v, /geolocation=\(self\)/);
  assert.doesNotMatch(v, /geolocation=\(\)/);
});

// Rodada 26 (24/12/2026): buscador Wellhub e TotalPass e academias abertas.
import { cobreModalidade as cobreModQA26, type EntradaBen as EBQA26 } from '../src/lib/beneficios.ts';
test('QA26 buscador: "Fit Dance", "Dance Mix", "Ballet Fitness" contam como dança; "Cycling indoor" como bike', () => {
  const e = (atividades: string[]) => ({ nome: 'TotalPass', situacao: 'confirmada', atividades } as unknown as EBQA26);
  assert.equal(cobreModQA26(e(['Fit Dance']), 'danca'), true);
  assert.equal(cobreModQA26(e(['Ballet Fitness', 'Dance Mix']), 'danca'), true);
  assert.equal(cobreModQA26(e(['Cycling indoor']), 'bike'), true);
  assert.equal(cobreModQA26(e(['Musculação']), 'danca'), false);
});
test('QA26 buscador: resumo separa "cita musculação mas não conta"; frase das Smart Fit vem das fichas; abas com Home/End', () => {
  const pg = readFileSync('src/pages/academias/wellhub-totalpass.astro', 'utf8');
  assert.match(pg, /data-nc=\{listaMasNaoConta\(l\.e, 'musculacao'\)/);
  assert.match(pg, /naoConta\.length \? `<strong>Aceitam o/);
  assert.match(pg, /\{smartTxt\}, só no TotalPass; a Gaviões 24h e a Ironberg, nos dois/);
  assert.match(pg, /e\.key === 'Home' \|\| e\.key === 'End'/);
  assert.match(pg, /id="par-anuncio" class="sr-only" aria-live="polite"/);
  assert.doesNotMatch(pg, /id="par-res" class="par-res" aria-live/);
});
test('QA26 abertas: atalho desconhecido é ignorado; lugar do link que não é academia de musculação é avisado', () => {
  const pg = readFileSync('src/pages/ferramentas/academias-abertas-alphaville.astro', 'utf8');
  assert.match(pg, /p\.get\('atalho'\) && f\.querySelector\(`\[data-atalho=/);
  assert.match(pg, /idsFora = idsLink\.length - ids\.length/);
  assert.match(pg, /esta busca lista só academias de musculação/);
  assert.match(pg, /aria-describedby="ab-dica"/);
});

// Rodada 27 (25/12/2026): diária e aula experimental e academias que aceitam personal externo.
test('QA27 diária: passe diário da Smart Fit segue o artigo citado (a partir de R$ 29,90) em todas as fichas e textos', () => {
  for (const f of readdirSync('src/data/academias').filter((x) => x.startsWith('smart-fit-'))) {
    const y = readFileSync(`src/data/academias/${f}`, 'utf8');
    if (y.includes('Passe diário')) { assert.match(y, /valor: 'R\$ 29,90', centavos: 2990/, f); assert.doesNotMatch(y, /24,90/, f); }
  }
  for (const f of ['src/pages/ferramentas/academias-diaria-aula-experimental-alphaville.astro', 'src/pages/academias/smart-fit-barueri.astro']) assert.doesNotMatch(readFileSync(f, 'utf8'), /24,90/, f);
  assert.match(readFileSync('src/pages/ferramentas/academias-diaria-aula-experimental-alphaville.astro', 'utf8'), /precoTexto\(x\.o\)\.replace\(\/\^A \/, 'a '\)/);
});
test('QA27 personal externo: FAQ sem "contrato com o aluno"; chip focado rola para a vista; link do CTA com 24 px', () => {
  const pg = readFileSync('src/pages/ferramentas/academias-que-aceitam-personal-externo.astro', 'utf8');
  assert.doesNotMatch(pg, /contrato com o aluno|limitam horários/);
  assert.match(pg, /\.pe-chips button'\)\.forEach\(\(b\) => b\.addEventListener\('focus', \(\) => b\.scrollIntoView\(\{ inline: 'nearest'/);
  assert.match(pg, /\.pe-cta a\{display:inline-block;min-height:24px/);
});
test('QA27: hora da URL só de 00:00 a 23:59; matrícula avisada na conclusão; link do personal externo limpo de parâmetro inválido', () => {
  const av = readFileSync('src/pages/ferramentas/academias-diaria-aula-experimental-alphaville.astro', 'utf8');
  const re = /\^\(\[01\]\\d\|2\[0-3\]\):\[0-5\]\\d\$/; assert.match(av, re);
  const hv = /^([01]\d|2[0-3]):[0-5]\d$/; assert.ok(hv.test('23:59') && !hv.test('25:99') && !hv.test('24:00'));
  assert.match(av, /do segundo mês em diante, sem a matrícula/);
  assert.match(readFileSync('src/pages/ferramentas/academias-que-aceitam-personal-externo.astro', 'utf8'), /else if \(location\.search\) history\.replaceState\(null, '', location\.pathname\)/);
});

// Pacote 1 de conversão (26/12/2026): convites contextuais do Montinho e barra fixa.
const ctaSrcP1 = readFileSync('src/lib/cta.ts', 'utf8');
test('P1 conversão: barra convive com o aviso de cookies, sai com convite na tela e mede "vista"', () => {
  const b = readFileSync('src/components/BarraWhatsapp.astro', 'utf8');
  assert.doesNotMatch(b, /if \(consent && !consent\.hidden\) return/);
  assert.match(b, /consent\.style\.bottom = h \?/);
  assert.match(b, /main a\[href\*="wa\.me"\]/);
  assert.match(b, /barra_whatsapp_vista/);
});
test('P1 conversão: ficha comum pergunta (não afirma) o atendimento; só a Arena 18 oferece a aula experimental grátis', () => {
  const f = readFileSync('src/pages/academias/[id].astro', 'utf8');
  assert.match(f, /d\.tipo === 'academia' && !d\.montinho_atende\) return <ConviteMontinho/);
  assert.match(f, /Você consegue me acompanhar lá\? Se não, onde poderia ser\?/);
  assert.match(f, /d\.montinho_atende && exp\) return <ConviteMontinho/);
  assert.match(ctaSrcP1, /titulo: `Quer personal na \$\{nome\}\?`, sub: 'O Montinho confirma se pode atender lá/);
  assert.doesNotMatch(ctaSrcP1, /se dá para te acompanhar lá ou em outro lugar/);
});
test('P1 conversão: ferramentas têm barra própria e convite no resultado com referência na mensagem', () => {
  for (const p of ['calculadora-preco-personal-alphaville', 'qual-academia', 'comparador', 'treino-academia-do-condominio', 'checklist'])
    assert.ok(ctaSrcP1.includes(`'ferramentas/${p}': { titulo:`), p);
  assert.match(readFileSync('src/pages/ferramentas/calculadora-preco-personal-alphaville.astro', 'utf8'), /\(ref: preco-personal:resultado\)/);
  assert.match(readFileSync('src/pages/ferramentas/qual-academia.astro', 'utf8'), /\(ref: quiz:resultado\)/);
  assert.match(readFileSync('src/pages/ferramentas/comparador.astro', 'utf8'), /\(ref: comparador:resultado\)/);
  assert.match(readFileSync('src/components/ConviteMontinho.astro', 'utf8'), /\(ref: \$\{referencia\}\)/);
  assert.doesNotMatch(readFileSync('src/components/ConviteMontinho.astro', 'utf8'), /CREF|CONFEF|dieta/i);
});
test('P3 conversão: WhatsApp é a ação principal do bloco, convite no topo dos guias de personal e da home, /sobre/ sem "no máximo uma vez"', () => {
  const ler = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
  assert.match(ler('../src/components/Mantem.astro'), /class="convite-btn" href=\{wa\}[^>]*>Agendar aula experimental grátis/);
  assert.match(ler('../src/components/GuiaPagina.astro'), /\{ePersonal && <ConviteMontinho referencia=\{`guia-\$\{g\.id\}:topo`\}/);
  assert.match(ler('../src/pages/index.astro'), /<ConviteMontinho referencia="home:topo"/);
  assert.doesNotMatch(ler('../src/pages/sobre.astro'), /no máximo uma vez por página/);
  const m = ler('../src/pages/montinho.astro');
  assert.match(m, /data-ref="montinho:topo"/);
  assert.doesNotMatch(m, /CREF|CONFEF|dieta personalizada/);
  assert.match(m, /O Montinho passa dieta\?', r: 'Não\./);
});
test('P5 busca: tolera erro de digitação e aceita um termo faltando quando o outro está no título', async () => {
  const { buscar, normalizar, distancia } = await import('../src/scripts/busca.ts');
  const it = (t: string, k = '', d = '', c = 'Academia') => ({ t, u: '/' + t, c, d, k, nt: normalizar(t), nk: normalizar(k), nd: normalizar(d) });
  const itens = [it('Ironberg Alphaville', 'musculação preço mensalidade'), it('CrossFit Barueri', 'crossfit box', '', 'Box'), it('Academias com diária e aula experimental', 'diaria day use', '', 'Ferramenta'), it('Gaviões 24h Alphaville', 'musculação')];
  assert.equal(distancia('crosfit', 'crossfit', 1), 1);
  assert.equal(buscar(itens, 'crosfit')[0].t, 'CrossFit Barueri');
  assert.equal(buscar(itens, 'ironberg diária')[0].t, 'Ironberg Alphaville');
  assert.equal(buscar(itens, 'ironberg preço')[0].t, 'Ironberg Alphaville');
  assert.equal(buscar(itens, 'gavioes').length, 1);
  assert.equal(buscar(itens, 'xyzabc').length, 0);
});

// Rodada 28 (26/12/2026): quiz e teste presencial ou online, no celular e com leitor de tela.
test('QA28: barra não cobre o quiz, aviso de cookies quebra linha, foco e região viva visíveis', () => {
  const b = readFileSync('src/components/BarraWhatsapp.astro', 'utf8');
  const q = readFileSync('src/pages/ferramentas/qual-academia.astro', 'utf8');
  const p = readFileSync('src/pages/ferramentas/personal-presencial-ou-online.astro', 'utf8');
  const css = readFileSync('src/styles/global.css', 'utf8');
  // A barra sai enquanto o quiz (uma pergunta por tela) está na tela.
  assert.match(q, /id="quiz" data-sem-barra/);
  assert.match(b, /rolou && !fechada && !conviteNaTela && !ferramentaNaTela/);
  assert.match(b, /\[data-sem-barra\]/);
  // O foco do teclado não para atrás da pilha fixa.
  assert.match(b, /scrollPaddingBottom/);
  // A região viva fica fora do painel que some no resultado.
  const fimQuiz = q.indexOf('<p class="qz-nota">'), vivo = q.indexOf('id="qz-vivo"'), res = q.indexOf('id="resultado"');
  assert.ok(fimQuiz > 0 && vivo > fimQuiz && vivo < res);
  assert.match(q.slice(fimQuiz, vivo), /<\/div>\s*<p class="sr-only"/);
  // Contorno de foco visível sobre o fundo escuro do resultado.
  assert.doesNotMatch(p, /\.po-res a:focus-visible[^}]*outline: 3px solid #111827/);
  // Aviso de cookies quebra a linha com texto ampliado; botões da barra com 44 px.
  assert.match(css, /\.consent\{[^}]*flex-wrap:wrap/);
  assert.match(b, /\.barra-wa-fechar \{[^}]*width: 44px; height: 44px/);
  assert.match(b, /\.barra-wa-btn \{[^}]*min-height: 44px/);
  // O botão do vídeo tem como nome o texto visível.
  assert.doesNotMatch(readFileSync('src/components/VideoClique.astro', 'utf8'), /class="vc-btn" aria-label/);
  // O texto do critério descreve o que o código faz.
  assert.match(q, /Domingo sem horário na ficha conta como não atende/);
  assert.match(q, /entra como mais um critério de 2 pontos/);
});

test('QA28: quiz ignora o segundo toque de um toque duplo, some com o aviso de rede lenta e recusa ponto inválido', () => {
  const q = readFileSync('src/pages/ferramentas/qual-academia.astro', 'utf8');
  assert.match(q, /travaAte = Date\.now\(\) \+ 400/);
  assert.match(q, /if \(!b \|\| indo \|\| Date\.now\(\) < travaAte\) return/);
  assert.match(q, /bCont\.addEventListener\('click', function \(\) \{\s*if \(Date\.now\(\) < travaAte\) return/);
  assert.match(q, /if \(Date\.now\(\) < travaAte\) \{ e\.stopPropagation\(\); e\.preventDefault\(\); \} \}, true\)/);
  assert.match(q, /iniciado = true;\s*document\.getElementById\('qz-falha'\)\.hidden = true/);
  // ?casa=constructor não pode achar propriedade herdada de objeto.
  assert.match(q, /var PT = Object\.create\(null\)/);
  const PT = Object.create(null) as Record<string, unknown>;
  assert.equal(PT['constructor'], undefined); assert.equal(PT['toString'], undefined);
  assert.match(q, /nF === 0 \? 'Nenhuma academia pontua'/);
  assert.match(q, /S\.wellhub = ''; resp\.wellhub = false;/);
});

// Rodada 29 (27/12/2026): comparador e checklist (auditor de dados).
test('QA29: comparador não dá sinal a agregador nem a preço da rede, e avisa dias sem horário na soma', async () => {
  const cmp = readFileSync('src/pages/ferramentas/comparador.astro', 'utf8');
  // Não constar no Wellhub/TotalPass não é "não aceita" (docs/beneficios.md): sem ✓ e sem "Só X aceita".
  assert.doesNotMatch(cmp, /'Aceita Wellhub'\]|'Aceita TotalPass'\]/);
  assert.doesNotMatch(cmp, /'Só ' \+ pl\(a\[1\], 'aceita'/);
  assert.match(cmp, /o que não quer dizer que não aceite/);
  // Preço da rede, não confirmado na unidade, não ganha "menor valor publicado".
  assert.match(cmp, /if \(xs\.some\(function \(d\) \{ return d\.mensalidadeRede; \}\)\) return null;/);
  // Nome com vírgula ("Soul Warriors, Chute Boxe United Barueri") não vira três academias.
  assert.doesNotMatch(cmp, /\.join\(', '\)\.replace\(\/, \(\[\^,\]\*\)\$\//);
  const lista = (ns: string[]) => (ns.length < 2 ? ns.join('') : ns.slice(0, -1).join(', ') + ' e ' + ns[ns.length - 1]);
  assert.equal(lista(['Arena 18', 'Soul Warriors, Chute Boxe United Barueri']), 'Arena 18 e Soul Warriors, Chute Boxe United Barueri');
  // Dia sem horário na ficha e sem status fica de fora da soma, com aviso.
  const { diasNaoListados } = await import('../src/lib/fichaPura.ts');
  const h = { seg: ['06:00-22:00'], ter: ['06:00-22:00'], qua: ['06:00-22:00'], qui: ['06:00-22:00'], sex: ['06:00-22:00'], sab: ['08:00-12:00'] } as any;
  assert.equal(diasNaoListados(h, undefined), 1);
  assert.equal(diasNaoListados(h, { dom: 'fechado' }), 0);
  assert.equal(diasNaoListados(h, { dom: 'a-confirmar' }), 0);
  assert.match(cmp, /sem horário na ficha/);
});
test('QA29: checklist pergunta no singular com 1 item marcado', () => {
  assert.match(readFileSync('src/pages/ferramentas/checklist.astro', 'utf8'), /n === 1 \? 'Desmarcar o item conferido\?'/);
});
test('QA29: comparador sem estouro em 320 px com 3 colunas, critério preso ao rolar, botão de diferenças com rótulo fixo', () => {
  const cmp = readFileSync('src/pages/ferramentas/comparador.astro', 'utf8');
  const css = readFileSync('src/styles/global.css', 'utf8');
  // O texto só para leitor de tela (position:absolute) escapava do recorte da tabela e alargava a página.
  assert.match(css, /\.rolagem\{position:relative;overflow-x:auto/);
  assert.match(cmp, /\.cmp-crit-t\{position:sticky;left:12px;display:inline-block\}/);
  assert.match(cmp, /@media \(max-height:480px\)\{\.rolagem\.cmp-cabe table\.cmp-t thead th\{position:static\}\}/);
  assert.doesNotMatch(cmp, /'Mostrar todas as linhas'/);
  assert.match(cmp, /linhas: só as diferenças\./);
  // O espaço no fim da página cobre barra + aviso de cookies.
  assert.match(readFileSync('src/components/BarraWhatsapp.astro', 'utf8'), /paddingBottom = h \+ hc \?/);
  assert.match(readFileSync('src/scripts/seletor.ts', 'utf8'), /class="sel-vazio" role="status"/);
});
test('QA29: folha do seletor ignora o segundo toque de um toque duplo', () => {
  const s = readFileSync('src/scripts/seletor.ts', 'utf8');
  assert.match(s, /if \(Date\.now\(\) < abertaEm \+ 400\) \{ e\.stopPropagation\(\); e\.preventDefault\(\); \} \}, true\)/);
  assert.match(s, /abertaEm = Date\.now\(\);\s*d\.showModal\(\)/);
});
test('QA30: Bluefit dá diárias para convidados só no Gold (item riscado no Blue e no Premium no site)', () => {
  for (const f of ['bluefit-alphaville', 'bluefit-barueri', 'bluefit-tambore']) {
    const y = readFileSync(`src/data/academias/${f}.yaml`, 'utf8') + readFileSync(`src/content/guias/personal-trainer-${f}.md`, 'utf8');
    assert.doesNotMatch(y, /(Os (dois|três) planos (da rede )?(incluem|dão)[^.;]*5 diárias|Gold e Premium incluem 5 diárias|gr[áa]tis e 5 diárias)/, f);
    assert.match(y, /[Ss]ó (o Gold|do Gold)/, f);
  }
  assert.match(readFileSync('src/pages/academias/smart-fit-barueri.astro', 'utf8'), /O plano Fit não inclui o convite/);
});
test('QA30: primeiro mês da Bluefit Alphaville no Gold entra com o valor do site', () => {
  const y = readFileSync('src/data/academias/bluefit-alphaville.yaml', 'utf8');
  const cond = y.match(/nome: Plano Gold\n\s+preco: (.*)\n\s+condicoes: (.*)/)!;
  const [p] = planosMensais([{ nome: 'Plano Gold', preco: cond[1], condicoes: cond[2] }]);
  assert.match(cond[2], /Primeiro mês a R\$ 9,90/);
  assert.ok(p);
});
test('QA30: página de preços não cita tabela que virou lista nem diz que toda unidade única é mais barata', () => {
  const s = readFileSync('src/pages/academias/precos.astro', 'utf8');
  assert.doesNotMatch(s, /está na tabela|tabela acima|Planos de uma unidade só são mais baratos|não há valores diretos para comparar/);
  assert.match(s, /empateFitBlack/);
});
test('QA30: barra do WhatsApp não cobre o link focado ao aparecer', () => {
  assert.match(readFileSync('src/components/BarraWhatsapp.astro', 'utf8'), /foco\.scrollIntoView\(\{ block: 'nearest', behavior: 'instant' \}\)/);
});
test('QA30: preços aguenta parâmetro e âncora inválidos e a pista do Wellhub vai até o plano mais alto', () => {
  const s = readFileSync('src/pages/academias/precos.astro', 'utf8');
  assert.match(s, /Object\.hasOwn\(FAIXAS, /);
  assert.match(s, /try \{ id = decodeURIComponent/);
  assert.doesNotMatch(s, /\['Gold', 'Gold\+'\]\.includes/);
  assert.match(s, /ordemWh\.slice\(ordemWh\.indexOf\('Gold'\)\)/);
});
test('Ironberg: preços do site da unidade (decisão do Renato, 28/12/2026), sem a tabela antiga da rede', async () => {
  const { readdirSync } = await import('node:fs');
  const arquivos = ['src/content/guias', 'src/pages/guias', 'src/pages/academias', 'src/data/academias'].flatMap((d) => readdirSync(d).map((f) => `${d}/${f}`)).filter((f) => /\.(md|astro|yaml)$/.test(f));
  for (const f of arquivos) {
    // A anotação de divergência da ficha guarda a tabela antiga como histórico.
    const s = readFileSync(f, 'utf8').split('\n').filter((l) => !l.startsWith("- 'Planos: até novembro")).join('\n');
    assert.doesNotMatch(s, /R\$ (399|499|599)(,00)?(?![\d,])/, f);
  }
  const y = readFileSync('src/data/academias/ironberg-alphaville.yaml', 'utf8');
  assert.match(y, /nome: Global Anual\n\s+preco: R\$ 399,99\/mês/);
  assert.match(y, /nome: Global Mensal\n\s+preco: R\$ 599,99\/mês/);
});

// ---------- Rodada 31 (29/12/2026): custo para treinar e preço de personal ----------
test('QA31: aulas com personal só travam a conta quando algo é cobrado por aula', async () => {
  const { calcular, cenarioVazio } = await import('../src/lib/custo.ts');
  const base = { ...cenarioVazio('t'), acessoValor: '200', freqValor: '3', freqPeriodo: 'semana' as const, personalAulas: '5', personalAulasPeriodo: 'semana' as const };
  // Taxa por aula escolhida e depois trocada por "não": o campo some e não pode mais travar.
  const a = calcular({ ...base, personal: 'valor', personalModo: 'mes', personalValor: '900', taxaExterno: 'nao', taxaExternoModo: 'aula' });
  assert.equal(a.mensal, 110000); assert.deepEqual(a.erros, []);
  // Personal por aula e depois "já está incluído".
  assert.deepEqual(calcular({ ...base, personal: 'incluido', personalModo: 'aula', taxaExterno: 'nao' }).erros, []);
  // Com cobrança por aula de verdade, o limite continua valendo.
  assert.equal(calcular({ ...base, personal: 'valor', personalModo: 'aula', personalValor: '100', taxaExterno: 'nao' }).erros.length, 1);
});
test('QA31: calculadora de custo — benefício, busca, URL, data do preço e tipos', async () => {
  const s = readFileSync('src/pages/ferramentas/custo-para-treinar-em-alphaville.astro', 'utf8');
  assert.ok(s.includes("it.busca = ''; it.beneficio = undefined;"), 'trocar o tipo sai do benefício');
  assert.ok(s.includes("it.plano = ''; it.beneficio = undefined;"), 'escolher academia sai do benefício');
  assert.ok(s.includes('Mostrando ${xs.length} de ${todas.length}'), 'a busca avisa quando corta a lista');
  assert.ok(s.includes('dataCurta(m?.conferido_em ??'), 'a data do preço é a da mensalidade');
  assert.ok(!s.includes('informa R$ 20 a mais por mês, e algumas unidades cobram adesão'));
  // Toda ficha com mensalidade entra em algum tipo da lista "por tipo".
  const prefixos = [...s.matchAll(/f: faixa\(\[([^\]]+)\]\)/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));
  const comPreco = readdirSync('src/data/academias').filter((f) => /^mensalidade:\s*\n/m.test(readFileSync(`src/data/academias/${f}`, 'utf8'))).map((f) => f.replace('.yaml', ''));
  assert.ok(comPreco.length >= 14);
  assert.deepEqual(comPreco.filter((id) => !prefixos.some((p) => id.startsWith(p))), []);
});
test('QA31: horário novo da Bluefit Alphaville não convive com o antigo', () => {
  const y = readFileSync('src/data/academias/bluefit-alphaville.yaml', 'utf8');
  assert.ok(!/23:59|07:00-19:00/.test(y));
  for (const f of ['src/content/guias/personal-trainer-bluefit-alphaville.md', 'src/content/guias/bike.md', 'src/pages/guias/skyfit-ou-bluefit.astro']) assert.ok(!/7h às 19h/.test(readFileSync(f, 'utf8')), f);
});
test('QA31: foco não para atrás do aviso de cookies e ícone do WhatsApp não encolhe', () => {
  const b = readFileSync('src/components/BarraWhatsapp.astro', 'utf8');
  assert.ok(b.includes('consent && !consent.hidden ? consent.getBoundingClientRect().top : Infinity') && b.includes('r.bottom > topo'));
  assert.ok(b.includes('.barra-wa-btn svg { flex: none; }'));
  assert.ok(readFileSync('src/styles/global.css', 'utf8').includes('.convite-btn svg{flex:none}'));
  // O total parcial ("R$ 199,90 + ?") não pode herdar o estilo pequeno do rótulo.
  assert.ok(readFileSync('src/pages/ferramentas/custo-para-treinar-em-alphaville.astro', 'utf8').includes('.calc .res-hero>span,.calc .res-sec div>span{'));
});
test('QA32: textos do Hyrox e do condomínio dizem só o que a fonte e a lógica sustentam', async () => {
  const { avaliar } = await import('../src/lib/treinoCondominio.ts');
  // O abdômen conta como bem coberto só com o peso do corpo: o resumo não pode prometer carga em todos os grupos.
  const r = avaliar(['kettlebell'], 3, 'treina');
  assert.ok(!/aumentar a carga/.test(r.resumo), r.resumo);
  assert.ok(readFileSync('src/pages/ferramentas/treino-academia-do-condominio.astro', 'utf8').includes('o abdômen conta como bem coberto mesmo sem equipamento'));
  // A OBox lista aulas de Hyrox, mas nenhuma fonte descreve "formato da prova".
  assert.ok(!readFileSync('src/pages/ferramentas/calculadora-hyrox.astro', 'utf8').includes('aula no formato da prova'));
});
test('QA32: Hyrox lê "1h30min05s", "6min30s" e aspas curvas, e recusa 1h75', async () => {
  const { paraSegundos, porExtenso } = await import('../src/lib/hyrox.ts');
  for (const x of ['1h75', '1h99', '1h30min75s', '6min75s', '1h3075']) assert.equal(paraSegundos(x, 'prova'), null, x);
  assert.equal(paraSegundos('1h30', 'prova'), 5400);
  assert.equal(paraSegundos('1h', 'prova'), 3600);
  assert.equal(paraSegundos('1h 30min 05s', 'prova'), 5405);
  assert.equal(paraSegundos('6min30s', 'ritmo'), 390);
  assert.equal(paraSegundos('6m30', 'ritmo'), 390);
  assert.equal(paraSegundos('90min', 'prova'), 5400);
  assert.equal(paraSegundos('6’15”', 'ritmo'), 375);
  // O que a página escreve, a página lê.
  for (const s of [2400, 4868, 5400, 5405, 14400]) assert.equal(paraSegundos(porExtenso(s), 'prova'), s, porExtenso(s));
});
test('QA32: limpar estações apaga o erro delas; peso do halter volta com a página; impressão legível', () => {
  const hx = readFileSync('src/pages/ferramentas/calculadora-hyrox.astro', 'utf8'), tc = readFileSync('src/pages/ferramentas/treino-academia-do-condominio.astro', 'utf8');
  assert.ok(/getAttribute\('aria-invalid'\) === 'true'\)\) limpaErro\(\)/.test(hx));
  assert.ok(tc.includes("addEventListener('pageshow', () => { halterKg(); })"));
  assert.ok(/@media print \{.*#tc-notas \.tc-av strong.*color: #000/.test(tc));
});
test('QA32: anúncios para leitor de tela ficam fora do resultado escondido', () => {
  const hx = readFileSync('src/pages/ferramentas/calculadora-hyrox.astro', 'utf8'), tc = readFileSync('src/pages/ferramentas/treino-academia-do-condominio.astro', 'utf8');
  // Dentro da seção hidden, "Cargas: Dupla feminina" nunca era lido.
  assert.ok(hx.indexOf('id="hx-anuncio"') < hx.indexOf('id="hx-res"'));
  assert.equal(hx.split('id="hx-anuncio"').length, 2);
  assert.ok(tc.includes('avisoHalter()') && tc.includes('input[aria-invalid=true] + small { color: #B42318'));
});
test('Ironberg no Wellhub (31/12/2026): nenhuma página diz que ela não está lá', () => {
  assert.match(readFileSync('src/data/academias/ironberg-alphaville.yaml', 'utf8'), /nome: Wellhub\n\s+situacao: confirmada[\s\S]*?plano_minimo: Platinum/);
  for (const f of ['src/pages/guias/ironberg-ou-bodytech.astro', 'src/pages/guias/ironberg-ou-nitrogym.astro', 'src/pages/guias/ironberg-ou-smart-fit.astro', 'src/pages/guias/gavioes-ou-ironberg.astro', 'src/content/guias/musculacao.md', 'src/content/guias/hyrox-alphaville.md'])
    assert.doesNotMatch(readFileSync(f, 'utf8'), /Nenhuma das duas aparece no Wellhub|nenhuma das duas consta|Ironberg (só aparece|aparece só) no TotalPass|Ironberg não aparece no Wellhub|e não (aparece|consta) no Wellhub/, f);
});
test('QA33 caminho: título sem resultado cita o horário; dia útil pula feriado municipal; mensagem de localização some', async () => {
  const { tituloVazio } = await import('../src/lib/caminho.ts');
  assert.equal(tituloVazio(1, true), 'Nenhuma academia aberta nesse horário dentro dessa distância');
  assert.equal(tituloVazio(0, true), 'Nenhuma academia dentro dessa distância');
  assert.equal(tituloVazio(2, false), 'Nenhum lugar aberto nesse horário dentro dessa distância');
  assert.equal(tituloVazio(0, false), 'Nenhum lugar dentro dessa distância');
  const pg = readFileSync('src/pages/ferramentas/academia-perto-de-casa-ou-do-trabalho.astro', 'utf8');
  assert.match(pg, /tituloVazio\(foraHorario, musc\)/);
  assert.doesNotMatch(pg, /fer = J\.feriados\.some\(\(x\) => x\.data === d && x\.abrangencia/);
  assert.match(pg, /selA\.value !== 'geo' && selB\.value !== 'geo'\) geoMsg\.textContent = ''/);
});
test('QA33 rolagem: nenhuma ferramenta força rolagem suave (o CSS já respeita "reduzir movimento"); erro do caminho rola o campo inteiro', () => {
  for (const f of ['academia-perto-de-casa-ou-do-trabalho', 'treino-academia-do-condominio', 'calculadora-hyrox', 'academias-abertas-alphaville'])
    assert.doesNotMatch(readFileSync(`src/pages/ferramentas/${f}.astro`, 'utf8'), /behavior: 'smooth'/, f);
  assert.match(readFileSync('src/pages/ferramentas/academia-perto-de-casa-ou-do-trabalho.astro', 'utf8'), /c\.focus\(\{ preventScroll: true \}\); sel\.closest\('\.campo'\)!\.scrollIntoView\(\{ block: 'center' \}\)/);
});
test('QA33 buscador: plano próprio da modalidade (Wellhub libera a aula acima do mínimo da unidade)', async () => {
  const { minimoDe, planosQueAcessam, planoComum, cobreModalidade } = await import('../src/lib/beneficios.ts');
  const W = ['Starter', 'Basic', 'Basic+', 'Silver', 'Silver+', 'Gold'];
  const max = { nome: 'Wellhub', situacao: 'confirmada', plano_minimo: 'Basic', musculacao: true, atividades: ['Musculação', 'Pilates'], planos_modalidade: { pilates: 'Basic+' } } as any;
  assert.equal(minimoDe(max, 'pilates'), 'Basic+');
  assert.equal(minimoDe(max, 'musculacao'), 'Basic');
  assert.deepEqual(planosQueAcessam(max, W, 'pilates')![0], 'Basic+');
  assert.deepEqual(planosQueAcessam(max, W)![0], 'Basic');
  const r = planoComum([max], [{ ...max, planos_modalidade: undefined }], 'Wellhub', 'pilates', W);
  assert.equal(r.tipo === 'comum' && r.plano, 'Basic+');
  assert.equal(cobreModalidade({ nome: 'Wellhub', plano_minimo: 'Silver', atividades: ['Capoeira', 'Artes marciais'] } as any, 'lutas'), true);
  // Toda exceção das fichas usa modalidade e plano conhecidos e fica acima do mínimo da unidade.
  const { MODS_BEN, ORDEM_W } = { MODS_BEN: (await import('../src/lib/beneficios.ts')).MODS_BEN, ORDEM_W: (await import('../src/lib/fichaPura.ts')).ORDEM_WELLHUB };
  let n = 0;
  for (const f of readdirSync('src/data/academias')) {
    const b = readFileSync(`src/data/academias/${f}`, 'utf8').split(/\n- nome: /).find((x) => x.startsWith('Wellhub') && /planos_modalidade/.test(x)); if (!b) continue;
    const min = /plano_minimo: (\S+)/.exec(b)![1];
    for (const [, m, p] of /planos_modalidade: \{(.*)\}/.exec(b)![1].matchAll(/(\w+): ([\w+]+)/g)) { n++; assert.ok(MODS_BEN[m], `${f}: ${m}`); assert.ok(ORDEM_W.indexOf(p) > ORDEM_W.indexOf(min), `${f}: ${m} ${p}`); }
  }
  assert.ok(n >= 9);
});

// QA rodada 34 (01/01/2027): academias abertas e diária.
test('QA34 diária: a comparação com o plano mensal volta na Ironberg real (plano "Global Mensal")', async () => {
  const { planoSemFidelidade } = await import('../src/lib/acesso.ts');
  const ib = parseYaml(readFileSync('src/data/academias/ironberg-alphaville.yaml', 'utf8'));
  const p = planoSemFidelidade(ib.mensalidade.planos as { nome: string; preco: string; condicoes: string }[]);
  assert.equal(p?.nome, 'Global Mensal'); assert.equal(p?.preco, 'R$ 599,99/mês');
  const r = compararDiaria(12000, 4, 59999, 12000); assert.equal(r.compensaDiaria, true); assert.equal(r.idasParaEmpatar, 5);
  const sf = parseYaml(readFileSync('src/data/academias/smart-fit-barueri-centro.yaml', 'utf8'));
  assert.equal(planoSemFidelidade(sf.mensalidade.planos), null); // "Com fidelidade; sem fidelidade, mais R$ 20" não é plano sem fidelidade
  assert.match(readFileSync('src/pages/ferramentas/academias-diaria-aula-experimental-alphaville.astro', 'utf8'), /planoSemFidelidade\(pl\)/);
});
test('QA34 horário: dia que as duas fontes dão como fechado não fica "a confirmar"', () => {
  const ler = (id: string) => parseYaml(readFileSync(`src/data/academias/${id}.yaml`, 'utf8'));
  for (const id of ['xandu-barueri', 'fast-treino-alphaville', 'on-force-regina-alice', 'mattos-fitness-fazendinha', 'z3-fitness-jardim-silveira']) assert.equal(situacaoNoDia(ler(id), '2027-01-03', FER.feriados).tipo, 'fechada', id);
  for (const id of ['forja-academia-jardim-alagoas', 'voifit-alphaville']) assert.equal(situacaoNoDia(ler(id), '2027-01-03', FER.feriados).tipo, 'a-confirmar', id); // as fontes divergem
});
test('QA34 calendário: 01/01/2028 é feriado, a data não passa do calendário e a página avisa Santana na Paixão e no Corpus Christi', () => {
  assert.ok(FER.feriados.some((f: Feriado) => f.data === '2028-01-01')); assert.equal(FER.calendario_ate, '2027-12-31');
  const ab = readFileSync('src/pages/ferramentas/academias-abertas-alphaville.astro', 'utf8'), di = readFileSync('src/pages/ferramentas/academias-diaria-aula-experimental-alphaville.astro', 'utf8');
  for (const s of [ab, di]) { assert.match(s, /max=\{FER\.calendario_ate\}/); assert.match(s, /<= J\.ate/); }
  assert.doesNotMatch(ab, /não há mais feriado municipal em 2026/); assert.match(ab, /semCalendario/);
  assert.ok(di.indexOf('id="av-vazio"') < di.indexOf('<div class="resposta">')); // "Ver todas" perto do resumo
});
test('QA34 lista de academias: filtro com aspas no endereço não quebra o script', () => {
  const s = readFileSync('src/pages/academias/index.astro', 'utf8');
  assert.doesNotMatch(s, /\[value="' \+ (?!CSS\.escape)/); assert.equal((s.match(/\[value="' \+ CSS\.escape/g) ?? []).length, 3);
});
