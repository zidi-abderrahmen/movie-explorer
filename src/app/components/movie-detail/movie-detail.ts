import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

interface OmdbDetailResponse {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;        // "Action, Adventure"
  Director: string;
  Writer: string;
  Actors: string;       // "Actor1, Actor2"
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Poster: string;
  Ratings: { Source: string; Value: string }[];
  Metascore: string;
  imdbRating: string;
  imdbVotes: string;
  imdbID: string;
  Type: string;
  DVD?: string;
  BoxOffice?: string;
  Production?: string;
  Website?: string;
  Response: 'True' | 'False';
  Error?: string;
}

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [
    CommonModule,
    HttpClientModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatButtonModule,
    RouterLink
],
  templateUrl: './movie-detail.html',
  styleUrl: './movie-detail.scss',
})
export class MovieDetail {
  /** Optional: can be set via Input instead of route param */
  @Input() imdbID?: string;

  // IMPORTANT: insert your OMDB API key
  private readonly apiKey = 'http://www.omdbapi.com/?i=tt3896198&apikey=1bdeadcf';
  private readonly apiUrl = 'https://www.omdbapi.com/';

  loading = false;
  error = '';
  data?: OmdbDetailResponse;

  constructor(private http: HttpClient, private route: ActivatedRoute) {}

  ngOnInit(): void {
    const routeId = this.route.snapshot.paramMap.get('id') ?? undefined;
    this.imdbID = this.imdbID ?? routeId;
    if (this.imdbID) {
      this.fetchDetails(this.imdbID);
    } else {
      this.error = 'No movie ID provided.';
    }
  }

  private fetchDetails(id: string) {
    this.loading = true;
    this.error = '';
    this.data = undefined;

    const url = `${this.apiUrl}?apikey=${this.apiKey}&i=${encodeURIComponent(id)}&plot=full`;
    this.http.get<OmdbDetailResponse>(url).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.Response === 'True') {
          this.data = res;
        } else {
          this.error = res.Error ?? 'Movie not found.';
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Failed to load movie details.';
        console.error(err);
      }
    });
  }

  posterSrc(): string {
    if (!this.data) return 'assets/placeholder-poster.svg';
    return this.data.Poster && this.data.Poster !== 'N/A'
      ? this.data.Poster
      : 'assets/placeholder-poster.svg';
  }

  genres(): string[] {
    return (this.data?.Genre ?? '')
      .split(',')
      .map(g => g.trim())
      .filter(Boolean);
  }

  cast(): string[] {
    return (this.data?.Actors ?? '')
      .split(',')
      .map(a => a.trim())
      .filter(Boolean);
  }
}
