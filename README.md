# Agenda de Vacinação Infantil

Projeto 09 - Programação Web e Mobile (UNICAP)
Aplicativo em React Native com Expo (SDK 58) para acompanhar o calendário de vacinas das crianças.

## Como executar

```
npm install
npx expo start --tunnel
```

Escaneie o QR Code com o app Expo Go no celular. Para abrir no navegador, aperte `w` no terminal.

## Telas

| Tela | Arquivo | O que faz |
|---|---|---|
| Crianças | `src/app/index.tsx` | Cadastro com nome e data de nascimento, lista das crianças salvas |
| Calendário | `src/app/calendario.tsx` | Vacinas agrupadas por faixa etária com o status calculado |
| Detalhe da vacina | `src/app/vacina/[id].tsx` | Informações da vacina, onde tomar e marcação como tomada |
| Agenda | `src/app/agenda.tsx` | Calendário do mês com os dias das vacinas marcados pela cor do status |
| Sobre | `src/app/sobre.tsx` | Importância da vacinação e links oficiais |

## Estrutura de pastas

```
agenda-vacinacao/
├── src/app/
│   ├── _layout.tsx           ← navegação por abas (Tabs)
│   ├── index.tsx             ← Tela 1: cadastro
│   ├── calendario.tsx        ← Tela 2: calendário
│   ├── agenda.tsx            ← Tela 5: agenda do mês
│   ├── sobre.tsx             ← Tela 4: sobre as vacinas
│   └── vacina/
│       └── [id].tsx          ← Tela 3: detalhe (rota dinâmica)
├── components/
│   └── CampoData.tsx         ← DatePicker no celular / campo DD/MM/AAAA na web
├── data/
│   └── calendarioVacinas.json  ← calendário de vacinas (JSON local)
├── services/
│   └── storage.js            ← leitura e gravação no AsyncStorage
├── store/
│   └── useCriancasStore.ts   ← estado global com Zustand
└── utils/
    └── vacinas.js            ← cálculo de idade, datas e status
```

## Como o status é calculado

Para cada vacina, a data prevista é `data de nascimento + idade_meses`. Comparando com a data de hoje:

- ✅ **Tomada**: o responsável marcou a vacina como aplicada
- ⏰ **Próxima**: faltam até 30 dias para a data prevista, ou ela passou há menos de 30 dias
- 🔴 **Atrasada**: passou mais de 30 dias da data prevista
- 🔵 **Futura**: ainda falta mais de 30 dias

## Bibliotecas usadas

- `expo-router`: navegação por abas e rota dinâmica
- `@react-native-async-storage/async-storage`: salva as crianças e as vacinas tomadas no aparelho
- `zustand`: estado global compartilhado entre as telas
- `@react-native-community/datetimepicker`: seleção da data de nascimento
- `@expo/vector-icons`: ícones das abas

## Fonte dos dados

Calendário Nacional de Vacinação 2026 - Programa Nacional de Imunizações (PNI) / Ministério da Saúde.
https://www.gov.br/saude/pt-br/vacinacao/calendario
