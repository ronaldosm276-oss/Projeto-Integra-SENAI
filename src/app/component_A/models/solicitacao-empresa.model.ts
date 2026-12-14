import { Empresa } from './empresa.model';
import { Gestor } from './gestor.model';
export interface SolicitacaoEmpresa {
  idSolicitacao: number;
  empresa: Empresa;
  gestor: Omit<Gestor, 'senha'>;
  dataSolicitacao: string;
  status: 'PENDENTE' | 'APROVADA' | 'RECUSADA';
}
