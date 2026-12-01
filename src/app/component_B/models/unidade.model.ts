import { arredondar } from '../services/arredondar';

export type Grandeza = 'massa' | 'volume' | 'unidade';

export type Unidade = 'kg' | 't' | 'L' | 'm3' | 'unidade';

export const LISTA_UNIDADES: Unidade[] = ['kg', 't', 'L', 'm3', 'unidade'];

export interface InfoUnidade {
  simbolo: string;
  nome: string;
  grandeza: Grandeza;
  /** quanto vale 1 desta unidade na unidade base (kg para massa, L para volume, 1 para contagem) */
  fator: number;
}

export const UNIDADES: Record<Unidade, InfoUnidade> = {
  kg: { simbolo: 'kg', nome: 'quilograma', grandeza: 'massa', fator: 1 },
  t: { simbolo: 't', nome: 'tonelada', grandeza: 'massa', fator: 1000 },
  L: { simbolo: 'L', nome: 'litro', grandeza: 'volume', fator: 1 },
  m3: { simbolo: 'm³', nome: 'metro cúbico', grandeza: 'volume', fator: 1000 },
  unidade: { simbolo: 'unidade', nome: 'contagem', grandeza: 'unidade', fator: 1 },
};

export interface Totais {
  massaKg: number;
  volumeL: number;
  unidades: number;
}

const textoUnidades = (n: number): string => `${n} ${n === 1 ? 'unidade' : 'unidades'}`;

/** Ex.: "12.5 kg", "40 L", "3 unidades". */
export function formatarQuantidade(quantidade: number, unidade: Unidade): string {
  return unidade === 'unidade'
    ? textoUnidades(quantidade)
    : `${quantidade} ${UNIDADES[unidade].simbolo}`;
}

/** Soma quantidades de unidades diferentes, separando massa, volume e contagem. */
export function somarTotais(itens: { quantidade: number; unidade: Unidade }[]): Totais {
  let massaKg = 0;
  let volumeL = 0;
  let unidades = 0;
  for (const { quantidade, unidade } of itens) {
    const { grandeza, fator } = UNIDADES[unidade];
    const base = quantidade * fator;
    if (grandeza === 'massa') massaKg += base;
    else if (grandeza === 'volume') volumeL += base;
    else unidades += base;
  }
  return { massaKg: arredondar(massaKg), volumeL: arredondar(volumeL), unidades };
}

/** Ex.: "12.5 kg · 40 L · 3 unidades". Mostra só o que existe. */
export function descreverTotais(t: Totais): string {
  const partes: string[] = [];
  if (t.massaKg > 0) partes.push(`${t.massaKg} kg`);
  if (t.volumeL > 0) partes.push(`${t.volumeL} L`);
  if (t.unidades > 0) partes.push(textoUnidades(t.unidades));
  return partes.length > 0 ? partes.join(' · ') : '0 kg';
}
