// services/storage.js (na raiz do projeto, fora de src)
// Salva e lê as crianças cadastradas no próprio celular (AsyncStorage).
// Funciona sem internet: os dados ficam no aparelho.
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE = '@agenda-vacinacao:criancas';

export async function carregarCriancas() {
  const json = await AsyncStorage.getItem(CHAVE);
  return json ? JSON.parse(json) : [];
}

export async function salvarCriancas(criancas) {
  await AsyncStorage.setItem(CHAVE, JSON.stringify(criancas));
}
