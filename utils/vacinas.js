// utils/vacinas.js (na raiz do projeto, fora de src)
// Funções de data e o cálculo automático do status de cada vacina.

// Cores e ícones de cada status, usados em todas as telas
export const STATUS = {
  tomada: { icone: '✅', rotulo: 'Tomada', cor: '#16a34a', fundo: '#dcfce7' },
  proxima: { icone: '⏰', rotulo: 'Próxima', cor: '#d97706', fundo: '#fef3c7' },
  atrasada: { icone: '🔴', rotulo: 'Atrasada', cor: '#dc2626', fundo: '#fee2e2' },
  futura: { icone: '🔵', rotulo: 'Futura', cor: '#2563eb', fundo: '#dbeafe' },
};

// Quantos dias antes e depois da data prevista a vacina conta como "próxima"
const JANELA_DIAS = 30;

// Converte '2025-03-14' em Date, sem problema de fuso horário
export function textoParaData(iso) {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

// Converte Date em '2025-03-14' (formato salvo no AsyncStorage)
export function dataParaTexto(data) {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

// Formata no padrão brasileiro: 14/03/2025
export function formatarData(data) {
  if (typeof data === 'string') data = textoParaData(data);
  return data.toLocaleDateString('pt-BR');
}

// Data de hoje sem as horas (para comparar só o dia)
function hoje() {
  const agora = new Date();
  return new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
}

// Soma meses a uma data: nascimento + 2 meses = data da vacina dos 2 meses
export function somarMeses(data, meses) {
  return new Date(data.getFullYear(), data.getMonth() + meses, data.getDate());
}

// Idade da criança em meses completos
export function idadeEmMeses(nascimento) {
  const nasc = textoParaData(nascimento);
  const atual = hoje();
  let meses = (atual.getFullYear() - nasc.getFullYear()) * 12
    + (atual.getMonth() - nasc.getMonth());
  if (atual.getDate() < nasc.getDate()) meses--; // ainda não fez o "mêsversário"
  return Math.max(meses, 0);
}

// Texto da idade: "3 meses", "1 ano e 2 meses", "5 anos"
export function descreverIdade(meses) {
  if (meses === 0) return 'Menos de 1 mês';
  const anos = Math.floor(meses / 12);
  const resto = meses % 12;
  const txtMeses = resto === 1 ? '1 mês' : `${resto} meses`;
  if (anos === 0) return txtMeses;
  const txtAnos = anos === 1 ? '1 ano' : `${anos} anos`;
  return resto === 0 ? txtAnos : `${txtAnos} e ${txtMeses}`;
}

// Título de cada faixa etária do calendário
export function tituloFaixa(idadeMeses) {
  if (idadeMeses === 0) return 'Ao nascer';
  if (idadeMeses < 12) return idadeMeses === 1 ? '1 mês' : `${idadeMeses} meses`;
  if (idadeMeses % 12 === 0 && idadeMeses > 12) return `${idadeMeses / 12} anos`;
  return `${idadeMeses} meses`;
}

// Data em que a criança deve tomar a vacina
export function dataPrevista(vacina, crianca) {
  return somarMeses(textoParaData(crianca.nascimento), vacina.idade_meses);
}

// Status calculado automaticamente:
// tomada   -> já foi marcada pelo responsável
// atrasada -> passou mais de 30 dias da data prevista
// proxima  -> faltam até 30 dias ou passou há menos de 30 dias
// futura   -> ainda falta mais de 30 dias
export function calcularStatus(vacina, crianca) {
  if (crianca.tomadas[vacina.id]) return 'tomada';

  const prevista = dataPrevista(vacina, crianca);
  const dias = Math.round((prevista - hoje()) / (1000 * 60 * 60 * 24));

  if (dias < -JANELA_DIAS) return 'atrasada';
  if (dias <= JANELA_DIAS) return 'proxima';
  return 'futura';
}

// Agrupa as vacinas por idade para a SectionList: [{ title, data }]
export function agruparPorIdade(vacinas) {
  const grupos = {};
  vacinas.forEach((v) => {
    if (!grupos[v.idade_meses]) grupos[v.idade_meses] = [];
    grupos[v.idade_meses].push(v);
  });
  return Object.keys(grupos)
    .map(Number)
    .sort((a, b) => a - b)
    .map((idade) => ({ title: tituloFaixa(idade), data: grupos[idade] }));
}

// Conta quantas vacinas estão em cada status
export function contarStatus(vacinas, crianca) {
  const total = { tomada: 0, proxima: 0, atrasada: 0, futura: 0 };
  vacinas.forEach((v) => { total[calcularStatus(v, crianca)]++; });
  return total;
}
