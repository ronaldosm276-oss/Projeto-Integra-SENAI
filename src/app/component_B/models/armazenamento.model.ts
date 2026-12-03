export interface Armazenamento {
  id: number;
  nome: string;
  localizacao: string;
  capacidadeKg: number;
}

export type NovoArmazenamento = Omit<Armazenamento, 'id'>;
