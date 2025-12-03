import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { catchError, finalize, timeout, of } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';

interface OmdbDetailResponse {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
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
    MatCardModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './movie-detail.html',
  styleUrls: ['./movie-detail.scss'],
})
export class MovieDetail implements OnInit {
  @Input() imdbID?: string;

  private readonly apiKey = '1bdeadcf'; // 🔑 your real key
  private readonly apiUrl = 'https://www.omdbapi.com/';

  loading = false;
  error = '';
  data?: OmdbDetailResponse;

  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    const routeId = this.route.snapshot.paramMap.get('id') ?? undefined;
    this.imdbID = this.imdbID ?? routeId;
    if (this.imdbID) {
      this.fetchDetails(this.imdbID);
    } else {
      this.error = 'No movie ID provided.';
      this.cdr.detectChanges();
    }
  }

  private fetchDetails(id: string) {
    if (!isPlatformBrowser(this.platformId)) return;

    this.loading = true;
    this.error = '';
    this.data = undefined;
    this.cdr.detectChanges(); // show spinner

    const url = `${this.apiUrl}?apikey=${this.apiKey}&i=${encodeURIComponent(id)}&plot=full`;
    console.log('[MovieDetail] OMDb details URL:', url);

    this.http.get<OmdbDetailResponse>(url).pipe(
      timeout(12000),
      catchError((err) => {
        console.error('[MovieDetail] OMDb details error:', err);
        this.error = 'Failed to load movie details.';
        return of({ Response: 'False', Error: 'Network error' } as unknown as OmdbDetailResponse);
      }),
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges(); // ✅ stop spinner
        console.log('[MovieDetail] finalize() loading ->', this.loading);
      })
    ).subscribe((res) => {
      if (res.Response === 'True') {
        this.data = res;
      } else {
        this.error = (res as any).Error ?? 'Movie not found.';
        console.warn('[MovieDetail] OMDb responded False:', (res as any).Error);
      }
      this.cdr.detectChanges(); // ✅ refresh UI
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