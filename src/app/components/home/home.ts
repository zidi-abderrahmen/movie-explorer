import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Search } from '../search/search';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, Search],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  query = 'Batman'; // initial example query
  onSearch(q: string) {
    this.query = q;
  }
}
