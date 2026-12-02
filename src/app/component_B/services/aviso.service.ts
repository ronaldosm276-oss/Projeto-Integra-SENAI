import { Service, signal } from '@angular/core';

export interface Aviso {
  tipo: 'ok' | 'erro';
  texto: string;
}

/** Mensagem de sucesso/erro mostrada no topo da página. Qualquer aba pode usar. */
@Service()
export class AvisoService {
  readonly aviso = signal<Aviso | null>(null);

  /** Se `erro` vier preenchido mostra o erro; senão mostra a mensagem de sucesso. */
  mostrar(erro: string | null, sucesso: string): void {
    this.aviso.set(erro ? { tipo: 'erro', texto: erro } : { tipo: 'ok', texto: sucesso });
  }

  limpar(): void {
    this.aviso.set(null);
  }
}
