import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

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
    HttpClientModule,
    MatCardModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatIconModule,
    RouterLink
],
  templateUrl: './movie-list.html',
  styleUrl: './movie-list.scss',
})
export class MovieList {
  /** Search query to fetch movies for */
  @Input() query = '';

  // IMPORTANT: insert your OMDB API key
  private readonly apiKey = 'http://www.omdbapi.com/?i=tt3896198&apikey=1bdeadcf';
  private readonly apiUrl = 'https://www.omdbapi.com/';

  movies: MovieSummary[] = [];
  totalResults = 0;

  loading = false;
  error = '';

  // OMDB supports page=1..N with 10 results per page
  pageSize = 10;
  currentPage = 1;

  constructor(private http: HttpClient) {}

  ngOnChanges(changes: SimpleChanges): void {
    if ('query' in changes) {
      this.currentPage = 1;
      this.fetchMovies();
    }
  }

  onPage(event: PageEvent) {
    // MatPaginator is 0-indexed, OMDB is 1-indexed
    this.currentPage = event.pageIndex + 1;
    this.fetchMovies();
  }

  private fetchMovies() {
    this.movies = [];
    this.error = '';
    if (!this.query?.trim()) {
      this.totalResults = 0;
      return;
    }

    this.loading = true;
    const url = `${this.apiUrl}?apikey=${this.apiKey}&s=${encodeURIComponent(this.query)}&page=${this.currentPage}`;
    this.http.get<OmdbSearchResponse>(url).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.Response === 'True' && res.Search?.length) {
          this.movies = res.Search;
          this.totalResults = Number(res.totalResults ?? 0);
        } else {
          this.movies = [];
          this.totalResults = 0;
          this.error = res.Error ?? 'No results found.';
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Failed to load movies. Please try again.';
        console.error(err);
      }
    });
  }

  posterSrc(movie: MovieSummary): string {
    return movie.Poster && movie.Poster !== 'N/A'
      ? movie.Poster
      : 'assets/placeholder-poster.svg'; // add a local placeholder if you like
  }
}
