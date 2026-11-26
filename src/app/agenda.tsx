// src/app/agenda.tsx - Tela 5: agenda do mês com as datas das vacinas
// Monta a grade do mês e marca cada dia que tem vacina com a cor do status.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import calendario from '../../data/calendarioVacinas.json';
import { useCriancasStore } from '../../store/useCriancasStore';
import {
  STATUS, calcularStatus, dataParaTexto, dataPrevista, formatarData, textoParaData,
} from '../../utils/vacinas';

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

// Quando um dia tem mais de uma vacina, o ponto mostra o status mais urgente
const PRIORIDADE = ['atrasada', 'proxima', 'futura', 'tomada'];

// Vacina tomada aparece no dia em que foi aplicada; as outras, na data prevista
function dataNaAgenda(vacina, crianca) {
  const tomada = crianca.tomadas[vacina.id];
  return tomada ? textoParaData(tomada) : dataPrevista(vacina, crianca);
}

// Agrupa as vacinas por dia: { '2026-03-14': [vacina, vacina] }
function vacinasPorDia(crianca) {
  const dias = {};
  calendario.forEach((v) => {
    const chave = dataParaTexto(dataNaAgenda(v, crianca));
    if (!dias[chave]) dias[chave] = [];
    dias[chave].push(v);
  });
  return dias;
}

// Dias do mês com espaços vazios antes do dia 1 (a semana começa no domingo)
function montarGrade(ano, mes) {
  const vazios = new Date(ano, mes, 1).getDay();
  const totalDias = new Date(ano, mes + 1, 0).getDate();
  const grade = [];
  for (let i = 0; i < vazios; i++) grade.push(null);
  for (let dia = 1; dia <= totalDias; dia++) grade.push(new Date(ano, mes, dia));
  while (grade.length % 7 !== 0) grade.push(null);
  return grade;
}

export default function AgendaScreen() {
  const router = useRouter();
  const criancas = useCriancasStore((s) => s.criancas);
  const selecionadaId = useCriancasStore((s) => s.selecionadaId);
  const selecionar = useCriancasStore((s) => s.selecionar);

  const hoje = dataParaTexto(new Date());
  const [mes, setMes] = useState(new Date().getMonth());
  const [ano, setAno] = useState(new Date().getFullYear());
  const [diaSelecionado, setDiaSelecionado] = useState(hoje);

  const crianca = criancas.find((c) => c.id === selecionadaId);

  if (!crianca) return (
    <View style={s.centro}>
      <Text style={s.vazioIcone}>📅</Text>
      <Text style={s.vazio}>Cadastre uma criança para ver a agenda.</Text>
      <Pressable
        style={({ pressed }) => [s.btn, pressed && s.btnPressionado]}
        onPress={() => router.push('/')}
      >
        <Text style={s.btnTexto}>Cadastrar criança</Text>
      </Pressable>
    </View>
  );

  const dias = vacinasPorDia(crianca);
  const grade = montarGrade(ano, mes);
  const vacinasDoDia = dias[diaSelecionado] || [];

  function mudarMes(passo) {
    const novo = new Date(ano, mes + passo, 1);
    setMes(novo.getMonth());
    setAno(novo.getFullYear());
  }

  function irParaHoje() {
    setMes(new Date().getMonth());
    setAno(new Date().getFullYear());
    setDiaSelecionado(hoje);
  }

  // Cor do ponto do dia: o status mais urgente entre as vacinas daquele dia
  function corDoDia(chave) {
    const lista = dias[chave];
    if (!lista) return null;
    const status = lista.map((v) => calcularStatus(v, crianca));
    const maisUrgente = PRIORIDADE.find((p) => status.includes(p));
    return STATUS[maisUrgente].cor;
  }

  return (
    <ScrollView style={s.tela} contentContainerStyle={s.conteudo}>
      {/* Troca de criança (só aparece se tiver mais de uma) */}
      {criancas.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
          {criancas.map((c) => (
            <Pressable
              key={c.id}
              style={[s.chip, c.id === crianca.id && s.chipAtivo]}
              onPress={() => selecionar(c.id)}
            >
              <Text style={[s.chipTexto, c.id === crianca.id && s.chipTextoAtivo]}>
                {c.nome}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      <View style={s.card}>
        {/* Cabeçalho: mês anterior / nome do mês / próximo mês */}
        <View style={s.cabecalho}>
          <Pressable style={s.seta} onPress={() => mudarMes(-1)} hitSlop={8}>
            <Text style={s.setaTexto}>‹</Text>
          </Pressable>
          <Text style={s.mesTitulo}>{MESES[mes]} {ano}</Text>
          <Pressable style={s.seta} onPress={() => mudarMes(1)} hitSlop={8}>
            <Text style={s.setaTexto}>›</Text>
          </Pressable>
        </View>

        <View style={s.linha}>
          {SEMANA.map((d, i) => (
            <Text key={i} style={s.semana}>{d}</Text>
          ))}
        </View>

        <View style={s.linha}>
          {grade.map((data, i) => {
            if (!data) return <View key={i} style={s.dia} />;
            const chave = dataParaTexto(data);
            const cor = corDoDia(chave);
            const selecionado = chave === diaSelecionado;
            return (
              <Pressable key={i} style={s.dia} onPress={() => setDiaSelecionado(chave)}>
                <View style={[
                  s.diaCirculo,
                  chave === hoje && s.diaHoje,
                  selecionado && s.diaSelecionado,
                ]}>
                  <Text style={[s.diaNumero, selecionado && s.diaNumeroSelecionado]}>
                    {data.getDate()}
                  </Text>
                </View>
                {cor && <View style={[s.ponto, { backgroundColor: cor }]} />}
              </Pressable>
            );
          })}
        </View>

        <Pressable onPress={irParaHoje}>
          <Text style={s.hojeLink}>Voltar para hoje</Text>
        </Pressable>
      </View>

      {/* Legenda das cores */}
      <View style={s.legenda}>
        {Object.keys(STATUS).map((chave) => (
          <View key={chave} style={s.legendaItem}>
            <View style={[s.ponto, { backgroundColor: STATUS[chave].cor }]} />
            <Text style={s.legendaTexto}>{STATUS[chave].rotulo}</Text>
          </View>
        ))}
      </View>

      {/* Vacinas do dia tocado */}
      <Text style={s.secao}>{formatarData(diaSelecionado)}</Text>
      {vacinasDoDia.length === 0 ? (
        <Text style={s.semVacina}>Nenhuma vacina neste dia.</Text>
      ) : (
        vacinasDoDia.map((v) => {
          const cfg = STATUS[calcularStatus(v, crianca)];
          return (
            <Pressable
              key={v.id}
              style={({ pressed }) => [
                s.item, { borderLeftColor: cfg.cor }, pressed && s.itemPressionado,
              ]}
              onPress={() => router.push(`/vacina/${v.id}`)}
            >
              <Text style={s.itemIcone}>{cfg.icone}</Text>
              <View style={s.itemInfo}>
                <Text style={s.itemNome}>{v.nome_vacina}</Text>
                <Text style={s.itemDose}>{v.dose}</Text>
              </View>
              <View style={[s.badge, { backgroundColor: cfg.fundo }]}>
                <Text style={[s.badgeTexto, { color: cfg.cor }]}>{cfg.rotulo}</Text>
              </View>
            </Pressable>
          );
        })
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#f0f4f8' },
  conteudo: { padding: 16 },
  centro: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#f0f4f8', padding: 24,
  },
  vazioIcone: { fontSize: 48, marginBottom: 12 },
  vazio: { textAlign: 'center', color: '#64748b', fontSize: 15 },
  btn: {
    backgroundColor: '#0891b2', borderRadius: 8, paddingVertical: 12,
    paddingHorizontal: 20, marginTop: 16,
  },
  btnPressionado: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  btnTexto: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  chips: { gap: 8, marginBottom: 12 },
  chip: {
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6,
    backgroundColor: '#fff',
  },
  chipAtivo: { backgroundColor: '#0891b2' },
  chipTexto: { color: '#64748b', fontWeight: '600' },
  chipTextoAtivo: { color: '#fff' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12 },
  cabecalho: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 8,
  },
  seta: { paddingHorizontal: 12, paddingVertical: 4 },
  setaTexto: { fontSize: 28, color: '#0891b2', fontWeight: 'bold' },
  mesTitulo: { fontSize: 18, fontWeight: 'bold', color: '#1a1a2e' },
  linha: { flexDirection: 'row', flexWrap: 'wrap' },
  semana: {
    width: '14.28%', textAlign: 'center', color: '#94a3b8',
    fontWeight: 'bold', fontSize: 13, marginBottom: 4,
  },
  dia: { width: '14.28%', height: 48, alignItems: 'center', justifyContent: 'center' },
  diaCirculo: {
    width: 34, height: 34, borderRadius: 17,
    alignItems: 'center', justifyContent: 'center',
  },
  diaHoje: { borderWidth: 2, borderColor: '#0891b2' },
  diaSelecionado: { backgroundColor: '#0891b2' },
  diaNumero: { fontSize: 15, color: '#1a1a2e' },
  diaNumeroSelecionado: { color: '#fff', fontWeight: 'bold' },
  ponto: { width: 7, height: 7, borderRadius: 4, marginTop: 2 },
  hojeLink: {
    textAlign: 'center', color: '#0891b2', fontWeight: '600',
    marginTop: 8, paddingVertical: 4,
  },
  legenda: {
    flexDirection: 'row', justifyContent: 'space-around',
    marginTop: 12, marginBottom: 4,
  },
  legendaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendaTexto: { fontSize: 12, color: '#64748b' },
  secao: {
    fontSize: 16, fontWeight: 'bold', color: '#0891b2',
    marginTop: 16, marginBottom: 8,
  },
  semVacina: { color: '#94a3b8', textAlign: 'center', marginTop: 8 },
  item: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#fff', borderRadius: 10, padding: 12, marginBottom: 8,
    borderLeftWidth: 5,
  },
  itemPressionado: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  itemIcone: { fontSize: 20 },
  itemInfo: { flex: 1 },
  itemNome: { fontSize: 15, fontWeight: 'bold', color: '#1a1a2e' },
  itemDose: { fontSize: 13, color: '#64748b' },
  badge: { borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3 },
  badgeTexto: { fontSize: 11, fontWeight: 'bold' },
});
