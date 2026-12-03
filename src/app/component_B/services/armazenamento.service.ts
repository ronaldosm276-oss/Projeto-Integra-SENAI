import { Service, computed, inject } from '@angular/core';
import { DemoDataService, type DemoStorage } from '../../shared/demo-data.service';
import { DebugSessionService } from '../../shared/debug-session.service';
import type { Armazenamento, NovoArmazenamento } from '../models/armazenamento.model';

@Service()
export class ArmazenamentoService {
  private readonly data = inject(DemoDataService);
  private readonly session = inject(DebugSessionService);
  readonly armazenamentos = computed(() => {
    const companyId = this.session.session()?.companyId;
    return this.data.collection('storage').filter((item) => item.idEmpresa === companyId);
  });

  pertenceASessao(idLocal: number): boolean {
    return this.armazenamentos().some((item) => item.idLocal === idLocal && item.ativo);
  }

  nomeDe(idLocal: number): string { return this.armazenamentos().find((item) => item.idLocal === idLocal)?.nome ?? '—'; }

  adicionar(dados: NovoArmazenamento): string | null {
    if (this.session.session()?.cargo !== 'GESTOR') return 'Somente o gestor pode cadastrar locais de armazenamento.';
    const empresaId = this.session.session()?.companyId;
    if (!empresaId) return 'A sessão não está associada a uma empresa.';
    const erro = this.validar(dados);
    if (erro) return erro;
    const novo: DemoStorage = { idLocal: this.data.nextId('storage'), idEmpresa: empresaId, ...dados, ativo: true };
    this.data.save('storage', [...this.data.collection('storage'), novo]);
    return null;
  }

  atualizar(idLocal: number, dados: NovoArmazenamento): string | null {
    if (this.session.session()?.cargo !== 'GESTOR') return 'Somente o gestor pode alterar locais de armazenamento.';
    if (!this.armazenamentos().some((item) => item.idLocal === idLocal)) return 'Local não encontrado na empresa da sessão.';
    const erro = this.validar(dados, idLocal);
    if (erro) return erro;
    this.data.save('storage', this.data.collection('storage').map((item) => item.idLocal === idLocal ? { ...item, ...dados } : item));
    return null;
  }

  alterarAtivo(idLocal: number, ativo: boolean): string | null {
    if (this.session.session()?.cargo !== 'GESTOR') return 'Somente o gestor pode alterar locais de armazenamento.';
    if (!this.armazenamentos().some((item) => item.idLocal === idLocal)) return 'Local não encontrado na empresa da sessão.';
    this.data.save('storage', this.data.collection('storage').map((item) => item.idLocal === idLocal ? { ...item, ativo } : item));
    return null;
  }

  nomeExiste(nome: string, ignorarId: number | null = null): boolean {
    const alvo = nome.trim().toLocaleLowerCase('pt-BR');
    return this.armazenamentos().some((item) => item.idLocal !== ignorarId && item.nome.trim().toLocaleLowerCase('pt-BR') === alvo);
  }

  private validar(dados: NovoArmazenamento, ignorarId: number | null = null): string | null {
    if (!dados.nome.trim() || dados.nome.trim().length > 100) return 'O nome deve ter até 100 caracteres.';
    if (!dados.descricao.trim() || dados.descricao.trim().length > 255) return 'A descrição deve ter até 255 caracteres.';
    if (this.nomeExiste(dados.nome, ignorarId)) return 'Já existe um local com esse nome.';
    return null;
  }
}
