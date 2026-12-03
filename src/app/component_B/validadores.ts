import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';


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
