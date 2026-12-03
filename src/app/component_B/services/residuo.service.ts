import { Service, computed, inject } from '@angular/core';
import type { DemoImage, DemoWaste } from '../../shared/demo-data.service';
import { DemoDataService } from '../../shared/demo-data.service';
import { DebugSessionService } from '../../shared/debug-session.service';
import type { NovoResiduo, Residuo } from '../models/residuo.model';
import { ArmazenamentoService } from './armazenamento.service';

@Service()
export class ResiduoService {
  private readonly data = inject(DemoDataService);
  private readonly session = inject(DebugSessionService);
  private readonly armazenamentos = inject(ArmazenamentoService);

  readonly residuos = computed(() => {
    const companyId = this.session.session()?.companyId;
    return companyId === null || companyId === undefined ? [] : this.data.wastesForCompany(companyId);
  });

  imagensDoResiduo(idResiduo: number): DemoImage[] {
    return this.data.collection('images').filter((image) => image.idResiduo === idResiduo);
  }

  adicionar(dados: NovoResiduo, imagem: DemoImage): string | null {
    const userId = this.session.session()?.userId;
    if (!userId || !this.data.collection('users').some((user) => user.idUsuario === userId)) return 'A sessão não corresponde a um usuário demonstrativo.';
    const erro = this.validar(dados);
    if (erro) return erro;
    const idResiduo = this.data.nextId('wastes');
    const novo: DemoWaste = { idResiduo, idUsuario: userId, ...dados, dataCadastro: new Date().toISOString(), ativo: true };
    this.data.save('wastes', [...this.data.collection('wastes'), novo]);
    this.data.save('images', [...this.data.collection('images'), { ...imagem, idResiduo, idLote: null }]);
    return null;
  }

  atualizar(idResiduo: number, dados: NovoResiduo, imagem?: DemoImage): string | null {
    const atual = this.residuos().find((item) => item.idResiduo === idResiduo);
    if (!atual) return 'Resíduo não encontrado na empresa da sessão.';
    const erro = this.validar(dados);
    if (erro) return erro;
    this.data.save('wastes', this.data.collection('wastes').map((item) => item.idResiduo === idResiduo ? { ...item, ...dados } : item));
    if (imagem) this.data.save('images', [...this.data.collection('images'), { ...imagem, idResiduo, idLote: null }]);
    return null;
  }

  /** O schema conserva o registro e marca `ativo`; não há exclusão em cascata. */
  alterarAtivo(idResiduo: number, ativo: boolean): string | null {
    if (!this.residuos().some((item) => item.idResiduo === idResiduo)) return 'Resíduo não encontrado na empresa da sessão.';
    this.data.save('wastes', this.data.collection('wastes').map((item) => item.idResiduo === idResiduo ? { ...item, ativo } : item));
    return null;
  }

  private validar(dados: NovoResiduo): string | null {
    if (dados.nome.trim().length < 1 || dados.nome.trim().length > 150) return 'O nome deve ter até 150 caracteres.';
    if (dados.descricao.trim().length < 1 || dados.descricao.trim().length > 255) return 'A descrição deve ter até 255 caracteres.';
    if (!this.armazenamentos.pertenceASessao(dados.idLocalArmazenamento)) return 'Selecione um local ativo da empresa desta sessão.';
    return null;
  }
}
