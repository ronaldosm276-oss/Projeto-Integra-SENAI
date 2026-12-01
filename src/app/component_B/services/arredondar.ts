/** Arredonda para 3 casas decimais (1 g = 0,001 kg) e evita 0.1 + 0.2 = 0.30000000000000004. */
export const arredondar = (valor: number): number => Math.round(valor * 1000) / 1000;
