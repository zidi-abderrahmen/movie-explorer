import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Search } from '../search/search';
import { MovieList } from '../movie-list/movie-list';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, Search, MovieList],
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
})
export class Home {
  query = '';
  onSearch(q: string) {
    this.query = q;
  }
}