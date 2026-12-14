import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Residuo, NovoResiduo } from '../models/residuo.model';

@Injectable({ providedIn: 'root' })
export class ResiduoService {

  //######################### COMENTÁRIO DE GUILHERME: #########################
  // Utiliza a URL base definida no environment e adiciona
  // a rota /residuos, responsável pelo gerenciamento dos resíduos.
  // Exemplo: /api/residuos
  private url = `${environment.apiUrl}/residuos`;

  constructor(private http: HttpClient) {}
  listar(): Observable<Residuo[]> {
    return this.http.get<Residuo[]>(this.url);
  }
  adicionar(dados: NovoResiduo, foto: File): Observable<Residuo> {
    return this.http.post<Residuo>(this.url, this.formulario(dados, foto));
  }
  atualizar(id: number, dados: NovoResiduo, foto?: File): Observable<Residuo> {
    return this.http.put<Residuo>(`${this.url}/${id}`, this.formulario(dados, foto));
  }
  alterarAtivo(id: number, ativo: boolean): Observable<void> {
    return this.http.patch<void>(`${this.url}/${id}/status`, { ativo });
  }
  // O arquivo é enviado à API; o servidor registra a imagem e devolve sua URL.
  private formulario(dados: NovoResiduo, foto?: File): FormData {
    const form = new FormData();
    form.append('nome', dados.nome);
    form.append('descricao', dados.descricao);
    form.append('classificacao', dados.classificacao);
    form.append('unidadeMedida', dados.unidadeMedida);
    form.append('idLocalArmazenamento', String(dados.idLocalArmazenamento));
    if (foto) form.append('foto', foto);
    return form;
  }
}
