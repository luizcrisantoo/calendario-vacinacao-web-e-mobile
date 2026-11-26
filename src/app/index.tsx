// src/app/index.tsx - Tela 1: cadastro das crianças
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator, Alert, FlatList, Platform,
  Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import CampoData from '../../components/CampoData';
import calendario from '../../data/calendarioVacinas.json';
import { useCriancasStore } from '../../store/useCriancasStore';
import {
  contarStatus, dataParaTexto, descreverIdade, formatarData, idadeEmMeses,
} from '../../utils/vacinas';

// Aviso que funciona no celular (Alert) e no navegador (window.alert)
function avisar(titulo, mensagem) {
  if (Platform.OS === 'web') {
    window.alert(`${titulo}\n\n${mensagem}`);
    return;
  }
  Alert.alert(titulo, mensagem);
}

// Confirmação (Cancelar / Excluir)
function confirmar(titulo, mensagem, aoConfirmar) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${titulo}\n\n${mensagem}`)) aoConfirmar();
    return;
  }
  Alert.alert(titulo, mensagem, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Excluir', style: 'destructive', onPress: aoConfirmar },
  ]);
}

function CriancaCard({ crianca, selecionada, onAbrir, onExcluir }) {
  const total = contarStatus(calendario, crianca);
  const idade = descreverIdade(idadeEmMeses(crianca.nascimento));

  return (
    <Pressable
      style={({ pressed }) => [
        s.card, selecionada && s.cardSelecionado, pressed && s.cardPressionado,
      ]}
      onPress={onAbrir}
    >
      <View style={s.avatar}>
        <Text style={s.avatarLetra}>{crianca.nome[0].toUpperCase()}</Text>
      </View>

      <View style={s.cardInfo}>
        <Text style={s.cardNome}>{crianca.nome}</Text>
        <Text style={s.cardIdade}>
          {idade} • nasceu em {formatarData(crianca.nascimento)}
        </Text>
        <Text style={s.cardResumo}>
          ✅ {total.tomada}   ⏰ {total.proxima}   🔴 {total.atrasada}
        </Text>
      </View>

      <Pressable
        style={({ pressed }) => [s.btnIcone, pressed && s.btnIconePressionado]}
        onPress={onExcluir}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={s.icone}>🗑️</Text>
      </Pressable>
    </Pressable>
  );
}

export default function CadastroScreen() {
  const router = useRouter();
  const criancas = useCriancasStore((s) => s.criancas);
  const carregado = useCriancasStore((s) => s.carregado);
  const selecionadaId = useCriancasStore((s) => s.selecionadaId);
  const adicionar = useCriancasStore((s) => s.adicionar);
  const remover = useCriancasStore((s) => s.remover);
  const selecionar = useCriancasStore((s) => s.selecionar);

  const [nome, setNome] = useState('');
  const [nascimento, setNascimento] = useState(null);
  const [campoKey, setCampoKey] = useState(0); // usado para limpar o campo de data

  function handleCadastrar() {
    if (!nome.trim()) {
      avisar('Atenção', 'Informe o nome da criança.');
      return;
    }
    if (!nascimento) {
      avisar('Atenção', 'Informe uma data de nascimento válida.');
      return;
    }
    if (nascimento > new Date()) {
      avisar('Atenção', 'A data de nascimento não pode ser no futuro.');
      return;
    }

    adicionar(nome.trim(), dataParaTexto(nascimento));
    setNome('');
    setNascimento(null);
    setCampoKey(campoKey + 1);
    avisar('Criança cadastrada!', `Toque em ${nome.trim()} na lista para ver o calendário de vacinas.`);
  }

  function abrirCalendario(id) {
    selecionar(id);
    router.push('/calendario');
  }

  function handleExcluir(crianca) {
    confirmar(
      'Excluir criança',
      `Deseja excluir ${crianca.nome}? As vacinas marcadas também serão apagadas.`,
      () => remover(crianca.id)
    );
  }

  if (!carregado) return (
    <View style={s.centro}>
      <ActivityIndicator size="large" color="#0891b2" />
    </View>
  );

  return (
    <View style={s.tela}>
      <FlatList
        data={criancas}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.lista}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <View style={s.form}>
              <Text style={s.titulo}>Cadastrar criança</Text>

              <Text style={s.label}>Nome</Text>
              <TextInput
                style={s.input}
                placeholder="Ex: Maria Clara"
                placeholderTextColor="#94a3b8"
                value={nome}
                onChangeText={setNome}
              />

              <Text style={s.label}>Data de nascimento</Text>
              <CampoData
                key={campoKey}
                valor={nascimento}
                onChange={setNascimento}
                placeholder="Selecionar data de nascimento"
              />

              <Pressable
                style={({ pressed }) => [s.btnCadastrar, pressed && s.btnPressionado]}
                onPress={handleCadastrar}
              >
                <Text style={s.btnCadastrarTexto}>Cadastrar</Text>
              </Pressable>
            </View>

            <Text style={s.header}>Crianças cadastradas ({criancas.length})</Text>
          </View>
        }
        renderItem={({ item }) => (
          <CriancaCard
            crianca={item}
            selecionada={item.id === selecionadaId}
            onAbrir={() => abrirCalendario(item.id)}
            onExcluir={() => handleExcluir(item)}
          />
        )}
        ListEmptyComponent={() => (
          <Text style={s.vazio}>Nenhuma criança cadastrada ainda.</Text>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#f0f4f8' },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  lista: { padding: 16 },
  form: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 20 },
  titulo: { fontSize: 18, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 8 },
  label: { fontSize: 14, color: '#64748b', marginTop: 10, marginBottom: 6 },
  input: {
    backgroundColor: '#fff', borderRadius: 8, padding: 12, borderWidth: 1,
    borderColor: '#e2e8f0', color: '#1a1a2e', fontSize: 15,
  },
  btnCadastrar: {
    backgroundColor: '#0891b2', borderRadius: 8, padding: 14,
    alignItems: 'center', marginTop: 16,
  },
  btnPressionado: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  btnCadastrarTexto: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  header: { fontSize: 20, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 12 },
  vazio: { textAlign: 'center', color: '#94a3b8', marginTop: 20 },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 10,
    borderWidth: 2, borderColor: 'transparent',
  },
  cardSelecionado: { borderColor: '#0891b2' },
  cardPressionado: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  avatar: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: '#0891b2',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarLetra: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  cardInfo: { flex: 1 },
  cardNome: { fontSize: 16, fontWeight: 'bold', color: '#1a1a2e' },
  cardIdade: { fontSize: 13, color: '#64748b', marginTop: 2 },
  cardResumo: { fontSize: 13, color: '#1a1a2e', marginTop: 6 },
  btnIcone: { padding: 6, borderRadius: 6 },
  btnIconePressionado: { backgroundColor: '#f1f5f9', transform: [{ scale: 0.9 }] },
  icone: { fontSize: 20 },
});
