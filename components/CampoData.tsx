// components/CampoData.tsx (na raiz do projeto, fora de src)
// Campo de data usado no cadastro e no detalhe da vacina.
// No celular abre o calendário nativo (DateTimePicker).
// Na web o DateTimePicker não funciona, então vira um campo DD/MM/AAAA.

import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

// Coloca as barras enquanto digita: 14032025 -> 14/03/2025
function aplicarMascara(texto) {
  const n = texto.replace(/\D/g, '').slice(0, 8);
  if (n.length > 4) return `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}`;
  if (n.length > 2) return `${n.slice(0, 2)}/${n.slice(2)}`;
  return n;
}

// Converte '14/03/2025' em Date. Retorna null se a data não existir
function lerData(texto) {
  const [dia, mes, ano] = texto.split('/').map(Number);
  if (!dia || !mes || !ano || ano < 1900) return null;
  const data = new Date(ano, mes - 1, dia);
  if (data.getDate() !== dia || data.getMonth() !== mes - 1) return null; // ex: 31/02
  return data;
}

export default function CampoData({ valor, onChange, placeholder = 'Selecionar data' }) {
  const [aberto, setAberto] = useState(false);
  const [texto, setTexto] = useState(valor ? valor.toLocaleDateString('pt-BR') : '');

  // ── Versão web ──
  if (Platform.OS === 'web') {
    function handleTexto(t) {
      const formatado = aplicarMascara(t);
      setTexto(formatado);
      onChange(formatado.length === 10 ? lerData(formatado) : null);
    }

    return (
      <TextInput
        style={s.input}
        placeholder="DD/MM/AAAA"
        placeholderTextColor="#94a3b8"
        keyboardType="numeric"
        value={texto}
        onChangeText={handleTexto}
      />
    );
  }

  // ── Versão celular ──
  return (
    <View>
      <Pressable
        style={({ pressed }) => [s.input, pressed && s.inputPressionado]}
        onPress={() => setAberto(true)}
      >
        <Text style={valor ? s.textoData : s.placeholder}>
          📅  {valor ? valor.toLocaleDateString('pt-BR') : placeholder}
        </Text>
      </Pressable>

      {aberto && (
        // Fundo escuro: no iPhone o texto do seletor fica branco
        <View style={Platform.OS === 'ios' && s.fundoSeletor}>
          <DateTimePicker
            value={valor || new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            themeVariant="dark"
            maximumDate={new Date()}
            onValueChange={(evento, data) => {
              if (Platform.OS === 'android') setAberto(false); // no Android o diálogo fecha sozinho
              onChange(data);
            }}
            onDismiss={() => setAberto(false)}
          />
        </View>
      )}

      {/* No iOS o spinner fica na tela, então precisa de um botão para fechar */}
      {aberto && Platform.OS === 'ios' && (
        <Pressable style={s.btnOk} onPress={() => setAberto(false)}>
          <Text style={s.btnOkTexto}>OK</Text>
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  input: {
    backgroundColor: '#fff', borderRadius: 8, padding: 12, borderWidth: 1,
    borderColor: '#e2e8f0', color: '#1a1a2e', fontSize: 15,
  },
  inputPressionado: { backgroundColor: '#f1f5f9' },
  textoData: { fontSize: 15, color: '#1a1a2e' },
  placeholder: { fontSize: 15, color: '#94a3b8' },
  fundoSeletor: { backgroundColor: '#1a1a2e', borderRadius: 8, marginTop: 8 },
  btnOk: { alignSelf: 'flex-end', paddingVertical: 8, paddingHorizontal: 16 },
  btnOkTexto: { color: '#0891b2', fontWeight: 'bold', fontSize: 16 },
});
