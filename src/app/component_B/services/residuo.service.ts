import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../component_A/services/auth.service';
import { Residuo, NovoResiduo } from '../models/residuo.model';

interface ResiduoApi extends Omit<Residuo, 'imagens'> {
  imagemUrl: string | null;
}

@Injectable({ providedIn: 'root' })
export class ResiduoService {
  private readonly url = `${environment.apiUrl}/residuos`;

  constructor(
    private readonly http: HttpClient,
    private readonly auth: AuthService,
  ) {}

  listar(incluirInativos = false): Observable<Residuo[]> {
    const idEmpresa = this.auth.usuario()?.idEmpresa;
    if (idEmpresa == null) {
      return throwError(() => new Error('Sessão inválida: empresa não identificada.'));
    }

    return this.http
      .get<ResiduoApi[]>(this.url, {
        params: new HttpParams()
          .set('idEmpresa', idEmpresa)
          .set('incluirInativos', incluirInativos),
      })
      .pipe(map((residuos) => residuos.map((residuo) => this.mapear(residuo))));
  }

  adicionar(dados: NovoResiduo, foto: File): Observable<Residuo> {
    const idUsuario = this.auth.usuario()?.idUsuario;
    if (idUsuario === undefined) {
      return throwError(() => new Error('Sessão inválida: usuário não identificado.'));
    }

    return this.http
      .post<ResiduoApi>(this.url, this.formulario(dados, foto, idUsuario))
      .pipe(map((residuo) => this.mapear(residuo)));
  }

  atualizar(id: number, dados: NovoResiduo, foto?: File): Observable<Residuo> {
    return this.http
      .put<ResiduoApi>(`${this.url}/${id}`, this.formulario(dados, foto))
      .pipe(map((residuo) => this.mapear(residuo)));
  }

  alterarAtivo(id: number, ativo: boolean): Observable<void> {
    return this.http.patch<void>(`${this.url}/${id}/ativo`, { ativo });
  }

  private formulario(dados: NovoResiduo, foto?: File, idUsuario?: number): FormData {
    const form = new FormData();
    if (idUsuario !== undefined) form.append('idUsuario', String(idUsuario));
    form.append('nome', dados.nome);
    form.append('descricao', dados.descricao);
    form.append('classificacao', dados.classificacao);
    form.append('unidadeMedida', dados.unidadeMedida);
    form.append('idLocalArmazenamento', String(dados.idLocalArmazenamento));
    if (foto) form.append('foto', foto);
    return form;
  }

  private mapear(residuo: ResiduoApi): Residuo {
    const { imagemUrl, ...dados } = residuo;
    return {
      ...dados,
      imagens: imagemUrl ? [{ idImagem: residuo.idResiduo, url: imagemUrl }] : [],
    };
  }
}
