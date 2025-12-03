import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, timeout, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MovieService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://www.omdbapi.com/';
  private readonly apiKey = '1bdeadcf';

  searchMovies(title: string, page = 1) {
    const url = `${this.apiUrl}?apikey=${this.apiKey}&s=${encodeURIComponent(title)}&page=${page}`;
    return this.http.get(url).pipe(
      timeout(12000),
      catchError(err => of({ Response: 'False', Error: 'Network error' }))
    );
  }

  getMovieDetails(id: string) {
    const url = `${this.apiUrl}?apikey=${this.apiKey}&i=${encodeURIComponent(id)}&plot=full`;
    return this.http.get(url).pipe(
      timeout(12000),
      catchError(err => of({ Response: 'False', Error: 'Network error' }))
    );
  }
}