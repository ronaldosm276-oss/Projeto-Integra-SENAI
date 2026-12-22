import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Anuncio, AnuncioDetalhado, NovoAnuncio } from '../models/anuncio.model';

@Injectable({ providedIn: 'root' })
export class AnuncioService {

  //######################### COMENTÁRIO DE GUILHERME: #########################
  // Utiliza a URL base definida no environment e adiciona
  // a rota /anuncios, responsável pelo gerenciamento dos anúncios do marketplace.
  // Exemplo: /api/anuncios
  private url = `${environment.apiUrl}/anuncios`;

  constructor(private http: HttpClient) {}
  listar(): Observable<AnuncioDetalhado[]> {
    return this.http.get<AnuncioDetalhado[]>(this.url);
  }
  buscarPorId(id: number): Observable<AnuncioDetalhado> {
    return this.http.get<AnuncioDetalhado>(`${this.url}/${id}`);
  }
  listarDaEmpresa(): Observable<AnuncioDetalhado[]> {
    return this.http.get<AnuncioDetalhado[]>(`${this.url}/meus`);
  }
  publicar(dados: NovoAnuncio): Observable<AnuncioDetalhado> {
    return this.http.post<AnuncioDetalhado>(this.url, dados);
  }
  enviarFoto(id: number, foto: File): Observable<void> {
    const dados = new FormData();
    dados.append('foto', foto);
    return this.http.post<void>(`${this.url}/${id}/foto`, dados);
  }
  alterarStatus(id: number, status: Anuncio['status']): Observable<void> {
    return this.http.patch<void>(`${this.url}/${id}/status`, { status });
  }
}