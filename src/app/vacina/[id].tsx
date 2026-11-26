// src/app/vacina/[id].tsx - Tela 3: detalhe da vacina
// O id vem da URL (/vacina/bcg) e a vacina é buscada no JSON local.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import CampoData from '../../../components/CampoData';
import calendario from '../../../data/calendarioVacinas.json';
import { useCriancasStore } from '../../../store/useCriancasStore';
import {
  STATUS, calcularStatus, dataParaTexto, dataPrevista,
  formatarData, textoParaData, tituloFaixa,
} from '../../../utils/vacinas';

// Aviso que funciona no celular (Alert) e no navegador (window.alert)
function avisar(titulo, mensagem) {
  if (Platform.OS === 'web') {
    window.alert(`${titulo}\n\n${mensagem}`);
    return;
  }
  Alert.alert(titulo, mensagem);
}

// Confirmação (Cancelar / Desmarcar)
function confirmar(titulo, mensagem, aoConfirmar) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${titulo}\n\n${mensagem}`)) aoConfirmar();
    return;
  }
  Alert.alert(titulo, mensagem, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Desmarcar', style: 'destructive', onPress: aoConfirmar },
  ]);
}

function InfoLinha({ label, valor }) {
  return (
    <View style={s.infoBloco}>
      <Text style={s.infoLabel}>{label}</Text>
      <Text style={s.infoValor}>{valor}</Text>
    </View>
  );
}

export default function DetalheVacina() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const crianca = useCriancasStore((s) =>
    s.criancas.find((c) => c.id === s.selecionadaId)
  );
  const marcarTomada = useCriancasStore((s) => s.marcarTomada);
  const desmarcar = useCriancasStore((s) => s.desmarcar);

  const [dataAplicacao, setDataAplicacao] = useState(new Date());
  const [campoKey, setCampoKey] = useState(0);

  // Com Tabs a tela continua montada: ao abrir outra vacina, volta a data para hoje
  useEffect(() => {
    setDataAplicacao(new Date());
    setCampoKey((k) => k + 1);
  }, [id]);

  const vacina = calendario.find((v) => v.id === id);

  if (!vacina) return (
    <View style={s.centro}>
      <Text>Vacina não encontrada.</Text>
    </View>
  );

  const status = crianca ? calcularStatus(vacina, crianca) : null;
  const cfg = status ? STATUS[status] : null;

  function handleMarcar() {
    if (!dataAplicacao) {
      avisar('Atenção', 'Informe uma data válida.');
      return;
    }
    if (dataAplicacao < textoParaData(crianca.nascimento)) {
      avisar('Atenção', 'A data não pode ser antes do nascimento da criança.');
      return;
    }
    if (dataAplicacao > new Date()) {
      avisar('Atenção', 'A data não pode ser no futuro.');
      return;
    }
    marcarTomada(crianca.id, vacina.id, dataParaTexto(dataAplicacao));
    avisar('Vacina registrada!', `${vacina.nome_vacina} (${vacina.dose}) marcada como tomada.`);
  }

  function handleDesmarcar() {
    confirmar(
      'Desmarcar vacina',
      'Deseja remover o registro desta vacina?',
      () => desmarcar(crianca.id, vacina.id)
    );
  }

  // Abre o mapa buscando UBS perto de onde a pessoa está
  function abrirMapa() {
    Linking.openURL('https://www.google.com/maps/search/UBS+posto+de+saúde');
  }

  return (
    <ScrollView style={s.tela} contentContainerStyle={s.conteudo}>
      <Pressable style={s.btnVoltar} onPress={() => router.back()}>
        <Text style={s.btnVoltarTexto}>← Voltar</Text>
      </Pressable>

      <View style={s.card}>
        <View style={s.badgeLinha}>
          <View style={s.badge}>
            <Text style={s.badgeTexto}>{tituloFaixa(vacina.idade_meses)}</Text>
          </View>
          {cfg && (
            <View style={[s.badge, { backgroundColor: cfg.fundo }]}>
              <Text style={[s.badgeTexto, { color: cfg.cor }]}>
                {cfg.icone} {cfg.rotulo}
              </Text>
            </View>
          )}
        </View>

        <Text style={s.nome}>{vacina.nome_vacina}</Text>
        <Text style={s.dose}>{vacina.dose}</Text>

        <View style={s.separador} />

        <InfoLinha label="Idade recomendada" valor={tituloFaixa(vacina.idade_meses)} />
        {crianca && (
          <InfoLinha
            label={`Data prevista para ${crianca.nome}`}
            valor={formatarData(dataPrevista(vacina, crianca))}
          />
        )}
        <InfoLinha label="Doenças que previne" valor={vacina.doencas_previne} />
        <InfoLinha label="Esquema de doses" valor={vacina.doses} />
        {vacina.observacoes !== '' && (
          <InfoLinha label="Observações" valor={vacina.observacoes} />
        )}
      </View>

      {/* Onde tomar */}
      <View style={s.card}>
        <Text style={s.cardTitulo}>📍 Onde tomar</Text>
        <Text style={s.texto}>{vacina.onde_tomar}</Text>
        <Text style={s.textoMenor}>
          A vacina é gratuita pelo SUS. Leve a caderneta de vacinação e um
          documento da criança.
        </Text>
        <Pressable
          style={({ pressed }) => [s.btnSecundario, pressed && s.btnPressionado]}
          onPress={abrirMapa}
        >
          <Text style={s.btnSecundarioTexto}>Encontrar UBS no mapa</Text>
        </Pressable>
      </View>

      {/* Registro da vacina */}
      {crianca && (
        <View style={s.card}>
          <Text style={s.cardTitulo}>💉 Registro de {crianca.nome}</Text>

          {status === 'tomada' ? (
            <>
              <Text style={s.texto}>
                Tomada em {formatarData(crianca.tomadas[vacina.id])}
              </Text>
              <Pressable
                style={({ pressed }) => [s.btnPerigo, pressed && s.btnPressionado]}
                onPress={handleDesmarcar}
              >
                <Text style={s.btnPerigoTexto}>Desmarcar</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={s.label}>Data em que a vacina foi aplicada</Text>
              <CampoData
                key={campoKey}
                valor={dataAplicacao}
                onChange={setDataAplicacao}
              />
              <Pressable
                style={({ pressed }) => [s.btnPrincipal, pressed && s.btnPressionado]}
                onPress={handleMarcar}
              >
                <Text style={s.btnPrincipalTexto}>✅ Marcar como tomada</Text>
              </Pressable>
            </>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#f0f4f8' },
  conteudo: { padding: 24, paddingTop: 60, gap: 16 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  btnVoltar: { marginBottom: 4 },
  btnVoltarTexto: { fontSize: 16, color: '#0891b2', fontWeight: '600' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 20 },
  badgeLinha: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  badge: {
    alignSelf: 'flex-start', backgroundColor: '#e0f2fe', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 4,
  },
  badgeTexto: { color: '#0891b2', fontSize: 13, fontWeight: '600' },
  nome: { fontSize: 24, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 4 },
  dose: { fontSize: 16, color: '#64748b', marginBottom: 16 },
  separador: { height: 1, backgroundColor: '#e2e8f0', marginBottom: 16 },
  infoBloco: { marginBottom: 12 },
  infoLabel: { fontSize: 13, color: '#64748b', marginBottom: 2 },
  infoValor: { fontSize: 15, fontWeight: '600', color: '#1a1a2e' },
  cardTitulo: { fontSize: 17, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 8 },
  texto: { fontSize: 15, color: '#1a1a2e' },
  textoMenor: { fontSize: 13, color: '#64748b', marginTop: 6 },
  label: { fontSize: 14, color: '#64748b', marginBottom: 6 },
  btnPressionado: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  btnPrincipal: {
    backgroundColor: '#16a34a', borderRadius: 8, padding: 14,
    alignItems: 'center', marginTop: 12,
  },
  btnPrincipalTexto: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  btnSecundario: {
    borderWidth: 1, borderColor: '#0891b2', borderRadius: 8, padding: 12,
    alignItems: 'center', marginTop: 12,
  },
  btnSecundarioTexto: { color: '#0891b2', fontWeight: 'bold', fontSize: 15 },
  btnPerigo: {
    backgroundColor: '#fee2e2', borderRadius: 8, padding: 12,
    alignItems: 'center', marginTop: 12,
  },
  btnPerigoTexto: { color: '#dc2626', fontWeight: 'bold', fontSize: 15 },
});
