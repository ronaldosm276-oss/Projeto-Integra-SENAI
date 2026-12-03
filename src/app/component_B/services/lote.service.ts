import { Service, computed, inject } from '@angular/core';
import { DemoDataService } from '../../shared/demo-data.service';
import { DebugSessionService } from '../../shared/debug-session.service';
import type { Lote, NovoLote } from '../models/lote.model';

@Service()
export class LoteService {
  private readonly data = inject(DemoDataService);
  private readonly session = inject(DebugSessionService);
  readonly lotes = computed(() => {
    const companyId = this.session.session()?.companyId;
    return companyId === null || companyId === undefined ? [] : this.data.lotsForCompany(companyId);
  });

  criar(dados: NovoLote): string | null {
    const companyId = this.session.session()?.companyId;
    const residuos = companyId ? this.data.wastesForCompany(companyId) : [];
    if (!residuos.some((item) => item.idResiduo === dados.idResiduo && item.ativo)) return 'Selecione um resíduo ativo da empresa.';
    const erro = this.validar(dados);
    if (erro) return erro;
    this.data.save('batches', [...this.data.collection('batches'), { idLote: this.data.nextId('batches'), ...dados }]);
    return null;
  }

  atualizar(idLote: number, dados: NovoLote): string | null {
    if (!this.lotes().some((item) => item.idLote === idLote)) return 'Lote não encontrado na empresa da sessão.';
    const companyId = this.session.session()?.companyId;
    const residuos = companyId ? this.data.wastesForCompany(companyId) : [];
    if (!residuos.some((item) => item.idResiduo === dados.idResiduo && item.ativo)) return 'Selecione um resíduo ativo da empresa.';
    const erro = this.validar(dados);
    if (erro) return erro;
    this.data.save('batches', this.data.collection('batches').map((item) => item.idLote === idLote ? { ...item, ...dados } : item));
    return null;
  }

  remover(idLote: number): string | null {
    if (!this.lotes().some((item) => item.idLote === idLote)) return 'Lote não encontrado na empresa da sessão.';
    const referenced = this.data.collection('listings').some((item) => item.idLote === idLote)
      || this.data.collection('images').some((item) => item.idLote === idLote)
      || this.data.collection('negotiationItems').some((item) => item.id_lote === idLote);
    if (referenced) return 'Não é possível remover: o lote está relacionado a anúncio, imagem ou item de negociação.';
    this.data.save('batches', this.data.collection('batches').filter((item) => item.idLote !== idLote));
    return null;
  }

  residuoDoLote(lote: Lote) { return this.data.collection('wastes').find((item) => item.idResiduo === lote.idResiduo); }

  saldo(lote: Lote): number { return this.data.saldoDoLote(lote.idLote); }

  private validar(dados: NovoLote): string | null {
    if (!Number.isFinite(dados.quantidadeInicial) || dados.quantidadeInicial <= 0 || dados.quantidadeInicial > 99999999.99) return 'Informe uma quantidade positiva dentro do limite do schema.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dados.dataGeracao)) return 'Informe a data de geração.';
    if (!['PENDENTE', 'ELEGIVEL', 'NAO_ELEGIVEL'].includes(dados.statusReaproveitamento)) return 'Status de reaproveitamento inválido.';
    return null;
  }
}
