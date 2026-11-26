// src/app/sobre.tsx - Tela 4: informações sobre as vacinas
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { STATUS } from '../../utils/vacinas';

// Links oficiais do Ministério da Saúde
const LINKS = [
  {
    titulo: 'Calendário Nacional de Vacinação',
    descricao: 'Calendário oficial do Ministério da Saúde',
    url: 'https://www.gov.br/saude/pt-br/vacinacao/calendario',
  },
  {
    titulo: 'e-SUS Vacinas / Meu SUS Digital',
    descricao: 'Caderneta digital com as vacinas registradas no SUS',
    url: 'https://meususdigital.saude.gov.br',
  },
];

export default function SobreScreen() {
  return (
    <ScrollView style={s.tela} contentContainerStyle={s.conteudo}>
      <View style={s.card}>
        <Text style={s.titulo}>💉 Por que vacinar?</Text>
        <Text style={s.texto}>
          As vacinas ensinam o corpo da criança a se defender de doenças graves,
          como sarampo, poliomielite, meningite e coqueluche, antes que ela
          tenha contato com elas.
        </Text>
        <Text style={s.texto}>
          Quando a maioria das crianças está vacinada, a doença tem dificuldade
          de circular. Isso também protege quem ainda não pode tomar a vacina,
          como os recém-nascidos. É a chamada imunidade coletiva.
        </Text>
        <Text style={s.texto}>
          Todas as vacinas do Calendário Nacional são gratuitas e aplicadas nas
          UBS (Unidades Básicas de Saúde) e postos de saúde de todo o Brasil.
        </Text>
      </View>

      <View style={s.card}>
        <Text style={s.titulo}>📋 Como o app calcula o status</Text>
        <Text style={s.texto}>
          A partir da data de nascimento, o app calcula a data prevista de cada
          vacina e compara com a data de hoje:
        </Text>
        {Object.keys(STATUS).map((chave) => (
          <View key={chave} style={s.legenda}>
            <View style={[s.legendaBadge, { backgroundColor: STATUS[chave].fundo }]}>
              <Text style={[s.legendaRotulo, { color: STATUS[chave].cor }]}>
                {STATUS[chave].icone} {STATUS[chave].rotulo}
              </Text>
            </View>
            <Text style={s.legendaTexto}>
              {chave === 'tomada' && 'Você marcou a vacina como aplicada.'}
              {chave === 'proxima' && 'Faltam até 30 dias, ou passou há menos de 30 dias.'}
              {chave === 'atrasada' && 'Passou mais de 30 dias da data prevista.'}
              {chave === 'futura' && 'Ainda falta mais de 30 dias.'}
            </Text>
          </View>
        ))}
      </View>

      <View style={s.card}>
        <Text style={s.titulo}>⚠️ Atrasou alguma vacina?</Text>
        <Text style={s.texto}>
          Não é preciso recomeçar o esquema. Leve a caderneta até a UBS e a
          equipe de saúde vai colocar as vacinas em dia.
        </Text>
        <Text style={s.aviso}>
          Este app serve para organização e não substitui a caderneta oficial
          nem a orientação dos profissionais de saúde.
        </Text>
      </View>

      <Text style={s.secao}>Links oficiais</Text>
      {LINKS.map((link) => (
        <Pressable
          key={link.url}
          style={({ pressed }) => [s.link, pressed && s.linkPressionado]}
          onPress={() => Linking.openURL(link.url)}
        >
          <View style={{ flex: 1 }}>
            <Text style={s.linkTitulo}>{link.titulo}</Text>
            <Text style={s.linkDescricao}>{link.descricao}</Text>
          </View>
          <Text style={s.linkSeta}>↗</Text>
        </Pressable>
      ))}

      <Text style={s.rodape}>
        Fonte dos dados: Calendário Nacional de Vacinação 2026 - PNI / Ministério da Saúde
      </Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#f0f4f8' },
  conteudo: { padding: 16, gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  titulo: { fontSize: 18, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 8 },
  texto: { fontSize: 15, color: '#334155', lineHeight: 22, marginBottom: 8 },
  aviso: {
    fontSize: 13, color: '#64748b', backgroundColor: '#f1f5f9',
    borderRadius: 8, padding: 10, marginTop: 4,
  },
  legenda: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  legendaBadge: { borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4, width: 104 },
  legendaRotulo: { fontSize: 12, fontWeight: 'bold' },
  legendaTexto: { flex: 1, fontSize: 13, color: '#334155' },
  secao: { fontSize: 16, fontWeight: 'bold', color: '#0891b2', marginTop: 8 },
  link: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 10, padding: 14,
  },
  linkPressionado: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  linkTitulo: { fontSize: 15, fontWeight: 'bold', color: '#1a1a2e' },
  linkDescricao: { fontSize: 13, color: '#64748b', marginTop: 2 },
  linkSeta: { fontSize: 20, color: '#0891b2', marginLeft: 8 },
  rodape: { fontSize: 12, color: '#94a3b8', textAlign: 'center', marginTop: 8 },
});
