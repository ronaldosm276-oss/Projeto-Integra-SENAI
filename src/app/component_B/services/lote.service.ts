import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../component_A/services/auth.service';
import { LoteDetalhado, NovoLote } from '../models/lote.model';
import type { ClassificacaoResiduo, UnidadeResiduo } from '../models/residuo.model';

interface LoteApi {
  idLote: number;
  idResiduo: number;
  nomeResiduo: string;
  classificacao: ClassificacaoResiduo;
  unidadeMedida: UnidadeResiduo;
  idEmpresa: number;
  idLocalArmazenamento: number;
  nomeLocalArmazenamento: string;
  quantidadeInicial: number;
  dataGeracao: string;
  statusReaproveitamento: LoteDetalhado['statusReaproveitamento'];
  quantidadeLivre: number;
  possuiAnuncios: boolean;
  possuiNegociacoes: boolean;
}

@Injectable({ providedIn: 'root' })
export class LoteService {
  private readonly url = `${environment.apiUrl}/lotes`;

  constructor(
    private readonly http: HttpClient,
    private readonly auth: AuthService,
  ) {}

  listar(): Observable<LoteDetalhado[]> {
    const idEmpresa = this.auth.usuario()?.idEmpresa;
    if (idEmpresa == null) {
      return throwError(() => new Error('Sessão inválida: empresa não identificada.'));
    }

    return this.http
      .get<LoteApi[]>(this.url, {
        params: new HttpParams().set('idEmpresa', idEmpresa),
      })
      .pipe(map((lotes) => lotes.map((lote) => this.mapear(lote))));
  }

  criar(dados: NovoLote): Observable<LoteDetalhado> {
    return this.http
      .post<LoteApi>(this.url, dados)
      .pipe(map((lote) => this.mapear(lote)));
  }

  atualizar(id: number, dados: NovoLote): Observable<LoteDetalhado> {
    return this.http
      .put<LoteApi>(`${this.url}/${id}`, dados)
      .pipe(map((lote) => this.mapear(lote)));
  }

  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  private mapear(lote: LoteApi): LoteDetalhado {
    return {
      ...lote,
      residuo: {
        idResiduo: lote.idResiduo,
        nome: lote.nomeResiduo,
        classificacao: lote.classificacao,
        unidadeMedida: lote.unidadeMedida,
      },
    };
  }
}
