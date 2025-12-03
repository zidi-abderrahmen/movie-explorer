import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  templateUrl: './search.html',
  styleUrl: './search.scss',
})
export class Search {

searchTerm = '';
  @Output() search = new EventEmitter<string>();

  onSearch() {
    const q = this.searchTerm.trim();
    if (q) {
      this.search.emit(q);
    }
  }

  clear() {
    this.searchTerm = '';
    this.search.emit('');
  }
}