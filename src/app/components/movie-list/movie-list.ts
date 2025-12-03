import { Component, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { catchError, finalize, timeout, of } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';

interface MovieSummary {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
}
interface OmdbSearchResponse {
  Search?: MovieSummary[];
  totalResults?: string;
  Response: 'True' | 'False';
  Error?: string;
}

@Component({
  selector: 'app-movie-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatIconModule,
    RouterLink
  ],
  templateUrl: './movie-list.html',
  styleUrls: ['./movie-list.scss'],
})
export class MovieList implements OnChanges {
  @Input() query = '';

  // 🔑 Put your real OMDb key here (just the key string)
  private readonly apiKey = '1bdeadcf';
  private readonly apiUrl = 'https://www.omdbapi.com/';

  movies: MovieSummary[] = [];
  totalResults = 0;
  loading = false;
  error = '';

  pageSize = 10;
  currentPage = 1;

  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly cdr = inject(ChangeDetectorRef);

  ngOnChanges(changes: SimpleChanges): void {
    if ('query' in changes) {
      this.currentPage = 1;
      this.fetchMovies();
    }
  }

  onPage(event: PageEvent) {
    this.currentPage = event.pageIndex + 1;
    this.fetchMovies();
  }

  private fetchMovies() {
    const isBrowser = isPlatformBrowser(this.platformId);
    console.log('[MovieList] isBrowser:', isBrowser, 'query:', this.query);

    if (!isBrowser) return;

    this.movies = [];
    this.error = '';
    if (!this.query?.trim()) {
      this.totalResults = 0;
      return;
    }

    this.loading = true;
    this.cdr.detectChanges(); // force UI to show spinner immediately

    const url = `${this.apiUrl}?apikey=${this.apiKey}&s=${encodeURIComponent(this.query)}&page=${this.currentPage}`;
    console.log('[MovieList] OMDb search URL:', url);

    this.http.get<OmdbSearchResponse>(url).pipe(
      timeout(12000), // never hang forever
      catchError((err) => {
        console.error('[MovieList] OMDb search error:', err);
        this.error = 'Failed to load movies. Please try again.';
        return of({ Response: 'False', Error: 'Network error' } as OmdbSearchResponse);
      }),
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges(); // ✅ stop spinner and refresh UI
        console.log('[MovieList] finalize() loading ->', this.loading);
      })
    ).subscribe((res) => {
      if (res.Response === 'True' && res.Search?.length) {
        this.movies = res.Search;
        this.totalResults = Number(res.totalResults ?? 0);
        console.log('[MovieList] results:', this.movies.length, 'total:', this.totalResults);
      } else {
        this.movies = [];
        this.totalResults = 0;
        this.error = res.Error ?? 'No results found.';
        console.warn('[MovieList] OMDb responded False:', res.Error);
      }
      this.cdr.detectChanges(); // ✅ reflect new movies/error
    });
  }

  posterSrc(movie: MovieSummary): string {
    return movie.Poster && movie.Poster !== 'N/A'
      ? movie.Poster
      : 'assets/placeholder-poster.svg';
  }
}