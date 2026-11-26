// store/useCriancasStore.ts (na raiz do projeto, fora de src)
// Estado global das crianças usando Zustand.
// Toda alteração também é gravada no AsyncStorage, então os dados
// continuam lá quando o app é fechado e aberto de novo.

import { create } from 'zustand';
import { carregarCriancas, salvarCriancas } from '../services/storage';

export type Crianca = {
  id: string;
  nome: string;
  nascimento: string;               // '2025-03-14'
  tomadas: Record<string, string>;  // { 'bcg': '2025-03-15', ... }
};

type CriancasState = {
  criancas: Crianca[];
  selecionadaId: string | null;     // criança exibida no calendário
  carregado: boolean;
  carregar: () => Promise<void>;
  adicionar: (nome: string, nascimento: string) => void;
  remover: (id: string) => void;
  selecionar: (id: string) => void;
  marcarTomada: (criancaId: string, vacinaId: string, data: string) => void;
  desmarcar: (criancaId: string, vacinaId: string) => void;
};

export const useCriancasStore = create<CriancasState>((set, get) => ({

  criancas: [],
  selecionadaId: null,
  carregado: false,

  // Lê o AsyncStorage quando o app abre
  carregar: async () => {
    // Garante o campo tomadas mesmo em crianças salvas sem ele
    const criancas = (await carregarCriancas()).map((c) => ({ tomadas: {}, ...c }));
    set({
      criancas,
      selecionadaId: criancas.length > 0 ? criancas[0].id : null,
      carregado: true,
    });
  },

  adicionar: (nome, nascimento) => {
    const nova = { id: Date.now().toString(), nome, nascimento, tomadas: {} };
    const criancas = [...get().criancas, nova];
    set({ criancas, selecionadaId: nova.id });
    salvarCriancas(criancas);
  },

  remover: (id) => {
    const criancas = get().criancas.filter((c) => c.id !== id);
    // Se removeu a criança selecionada, seleciona a primeira da lista
    const selecionadaId = get().selecionadaId === id
      ? (criancas[0]?.id ?? null)
      : get().selecionadaId;
    set({ criancas, selecionadaId });
    salvarCriancas(criancas);
  },

  selecionar: (id) => set({ selecionadaId: id }),

  marcarTomada: (criancaId, vacinaId, data) => {
    const criancas = get().criancas.map((c) =>
      c.id === criancaId
        ? { ...c, tomadas: { ...c.tomadas, [vacinaId]: data } }
        : c
    );
    set({ criancas });
    salvarCriancas(criancas);
  },

  desmarcar: (criancaId, vacinaId) => {
    const criancas = get().criancas.map((c) => {
      if (c.id !== criancaId) return c;
      const tomadas = { ...c.tomadas };
      delete tomadas[vacinaId];
      return { ...c, tomadas };
    });
    set({ criancas });
    salvarCriancas(criancas);
  },

}));
