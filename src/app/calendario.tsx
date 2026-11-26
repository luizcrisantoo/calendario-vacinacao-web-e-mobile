// src/app/calendario.tsx - Tela 2: calendário de vacinas da criança
// As vacinas vêm do JSON local e o status é calculado pela data de nascimento.
import { useRouter } from 'expo-router';
import {
  Pressable, ScrollView, SectionList, StyleSheet, Text, View,
} from 'react-native';
import calendario from '../../data/calendarioVacinas.json';
import { useCriancasStore } from '../../store/useCriancasStore';
import {
  STATUS, agruparPorIdade, calcularStatus, contarStatus,
  dataPrevista, descreverIdade, formatarData, idadeEmMeses,
} from '../../utils/vacinas';

// Agrupado uma vez só, porque o JSON não muda
const secoes = agruparPorIdade(calendario);

function VacinaItem({ vacina, crianca }) {
  const router = useRouter();
  const status = calcularStatus(vacina, crianca);
  const cfg = STATUS[status];

  return (
    <Pressable
      style={({ pressed }) => [
        s.item, { borderLeftColor: cfg.cor }, pressed && s.itemPressionado,
      ]}
      onPress={() => router.push(`/vacina/${vacina.id}`)}
    >
      <Text style={s.itemIcone}>{cfg.icone}</Text>
      <View style={s.itemInfo}>
        <Text style={s.itemNome}>{vacina.nome_vacina}</Text>
        <Text style={s.itemDose}>{vacina.dose}</Text>
        <Text style={s.itemData}>
          {status === 'tomada'
            ? `Tomada em ${formatarData(crianca.tomadas[vacina.id])}`
            : `Prevista para ${formatarData(dataPrevista(vacina, crianca))}`}
        </Text>
      </View>
      <View style={[s.badge, { backgroundColor: cfg.fundo }]}>
        <Text style={[s.badgeTexto, { color: cfg.cor }]}>{cfg.rotulo}</Text>
      </View>
    </Pressable>
  );
}

export default function CalendarioScreen() {
  const router = useRouter();
  const criancas = useCriancasStore((s) => s.criancas);
  const selecionadaId = useCriancasStore((s) => s.selecionadaId);
  const selecionar = useCriancasStore((s) => s.selecionar);

  const crianca = criancas.find((c) => c.id === selecionadaId);

  // Nenhuma criança cadastrada ainda
  if (!crianca) return (
    <View style={s.centro}>
      <Text style={s.vazioIcone}>👶</Text>
      <Text style={s.vazio}>Cadastre uma criança para ver o calendário.</Text>
      <Pressable
        style={({ pressed }) => [s.btn, pressed && s.btnPressionado]}
        onPress={() => router.push('/')}
      >
        <Text style={s.btnTexto}>Cadastrar criança</Text>
      </Pressable>
    </View>
  );

  const total = contarStatus(calendario, crianca);

  return (
    <View style={s.tela}>
      {/* Troca de criança (só aparece se tiver mais de uma) */}
      {criancas.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={s.chips}
          contentContainerStyle={s.chipsConteudo}
        >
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

      <SectionList
        sections={secoes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.lista}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={() => (
          <View style={s.resumo}>
            <Text style={s.resumoNome}>{crianca.nome}</Text>
            <Text style={s.resumoIdade}>
              {descreverIdade(idadeEmMeses(crianca.nascimento))}
            </Text>
            <View style={s.resumoLinha}>
              {Object.keys(STATUS).map((chave) => (
                <View key={chave} style={[s.resumoBox, { backgroundColor: STATUS[chave].fundo }]}>
                  <Text style={[s.resumoNumero, { color: STATUS[chave].cor }]}>
                    {total[chave]}
                  </Text>
                  <Text style={s.resumoRotulo}>
                    {STATUS[chave].icone} {STATUS[chave].rotulo}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
        renderSectionHeader={({ section }) => (
          <Text style={s.secao}>{section.title}</Text>
        )}
        renderItem={({ item }) => <VacinaItem vacina={item} crianca={crianca} />}
      />
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#f0f4f8' },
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
  chips: { flexGrow: 0, backgroundColor: '#fff' },
  chipsConteudo: { padding: 12, gap: 8 },
  chip: {
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6,
    backgroundColor: '#f1f5f9',
  },
  chipAtivo: { backgroundColor: '#0891b2' },
  chipTexto: { color: '#64748b', fontWeight: '600' },
  chipTextoAtivo: { color: '#fff' },
  lista: { padding: 16 },
  resumo: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 8 },
  resumoNome: { fontSize: 20, fontWeight: 'bold', color: '#1a1a2e' },
  resumoIdade: { fontSize: 14, color: '#64748b', marginBottom: 12 },
  resumoLinha: { flexDirection: 'row', gap: 6 },
  resumoBox: { flex: 1, borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  resumoNumero: { fontSize: 20, fontWeight: 'bold' },
  resumoRotulo: { fontSize: 11, color: '#1a1a2e', marginTop: 2 },
  secao: {
    fontSize: 16, fontWeight: 'bold', color: '#0891b2',
    marginTop: 16, marginBottom: 8,
  },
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
  itemData: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  badge: { borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3 },
  badgeTexto: { fontSize: 11, fontWeight: 'bold' },
});
