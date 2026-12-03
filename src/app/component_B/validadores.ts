import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import { UNIDADES, type Unidade } from './models/unidade.model';

/** Exige um mínimo de caracteres ignorando espaços no começo e no fim. */
export function textoMinimo(min: number): ValidatorFn {
  return (controle: AbstractControl): ValidationErrors | null => {
    const valor = String(controle.value ?? '').trim();
    return valor.length >= min ? null : { textoMinimo: { min } };
  };
}

/** Falha quando o nome informado já existe (a função `existe` decide). */
export function nomeUnico(existe: (nome: string) => boolean): ValidatorFn {
  return (controle: AbstractControl): ValidationErrors | null => {
    const valor = String(controle.value ?? '').trim();
    return valor && existe(valor) ? { duplicado: true } : null;
  };
}

/** Quando a unidade é "unidade" (contagem), a quantidade precisa ser um número inteiro. */
export const quantidadeCompativelComUnidade: ValidatorFn = (
  grupo: AbstractControl,
): ValidationErrors | null => {
  const unidade = grupo.get('unidade')?.value as Unidade | undefined;
  const quantidade = Number(grupo.get('quantidade')?.value);
  if (unidade && UNIDADES[unidade]?.grandeza === 'unidade' && !Number.isInteger(quantidade)) {
    return { unidadeInteira: true };
  }
  return null;
};
