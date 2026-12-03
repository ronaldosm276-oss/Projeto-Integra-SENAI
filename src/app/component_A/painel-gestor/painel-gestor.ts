import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { DebugSessionService } from '../../shared/debug-session.service';
import { DemoDataService } from '../../shared/demo-data.service';

interface Indicador { titulo: string; valor: string; descricao: string; icone: string; cor: string; }
interface Atividade { titulo: string; descricao: string; data: string; icone: string; }

@Component({
  selector: 'app-painel-gestor',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './painel-gestor.html',
  styleUrl: './painel-gestor.css',
})
export class PainelGestor {
  private readonly data = inject(DemoDataService);
  private readonly session = inject(DebugSessionService);
  private readonly referencia = signal(new Date());
  protected readonly dataAtual = this.referencia;

  private get empresaId(): number { return this.session.session()?.companyId ?? -1; }
  private get usuarios() { return this.data.collection('users').filter((u) => u.idEmpresa === this.empresaId && u.cargo !== 'ADMINISTRADOR'); }
  private get residuos() { return this.data.wastesForCompany(this.empresaId); }
  private get anuncios() { return this.data.collection('listings').filter((a) => this.data.companyForListing(a)?.idEmpresa === this.empresaId); }

  protected get gestor() {
    const s = this.session.session();
    const usuario = this.data.collection('users').find((u) => u.idUsuario === s?.userId);
    const empresa = this.data.collection('companies').find((c) => c.idEmpresa === s?.companyId);
    return { nome: usuario?.nome ?? 'Visitante', empresa: empresa?.nomeFantasia ?? '—' };
  }

  protected get indicadores(): Indicador[] {
    const id = this.empresaId;
    const destinos = this.data.collection('destinations').filter((d) => d.id_empresa_remetente === id || d.id_empresa_destinataria === id);
    return [
      { titulo: 'Usuários ativos', valor: String(this.usuarios.filter((u) => u.ativo).length), descricao: 'Usuários com acesso habilitado', icone: '♙', cor: 'verde' },
      { titulo: 'Resíduos cadastrados', valor: String(this.residuos.length), descricao: 'Materiais registrados', icone: '♻', cor: 'azul' },
      { titulo: 'Anúncios ativos', valor: String(this.anuncios.filter((a) => a.status === 'ATIVO').length), descricao: 'Publicados no marketplace', icone: '⇄', cor: 'laranja' },
      { titulo: 'Destinações', valor: String(destinos.length), descricao: 'Registros de destinação', icone: '⌁', cor: 'verde' },
    ];
  }

  protected get movimentacoes(): { mes: string; quantidade: number }[] {
    const hoje = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const ref = new Date(hoje.getFullYear(), hoje.getMonth() - 5 + i, 1);
      const quantidade = this.residuos.filter((r) => {
        const c = new Date(r.dataCadastro);
        return c.getMonth() === ref.getMonth() && c.getFullYear() === ref.getFullYear();
      }).length;
      return { mes: ref.toLocaleDateString('pt-BR', { month: 'short' }), quantidade };
    });
  }

  /** Topo da escala: múltiplo de 4, mínimo 4, para os 5 ticks nunca repetirem. */
  protected get topoEscala(): number {
    const max = Math.max(0, ...this.movimentacoes.map((m) => m.quantidade));
    return Math.max(4, Math.ceil(max / 4) * 4);
  }
  protected get escala(): number[] { const t = this.topoEscala; return [t, t * 0.75, t * 0.5, t * 0.25, 0]; }
  protected altura(q: number): number { return (q / this.topoEscala) * 100; }

  protected get atividades(): Atividade[] {
    return [
      ...this.usuarios.slice(-1).map((u) => ({ titulo: 'Novo usuário', descricao: `${u.nome} · ${u.cargo}`, data: u.dataCadastro ?? '', icone: '♙' })),
      ...this.residuos.slice(-1).map((r) => ({ titulo: 'Resíduo registrado', descricao: r.nome, data: r.dataCadastro, icone: '♻' })),
      ...this.anuncios.slice(-2).map((a) => ({ titulo: 'Anúncio publicado', descricao: a.titulo, data: a.dataPublicacao, icone: '⇄' })),
    ];
  }
}
