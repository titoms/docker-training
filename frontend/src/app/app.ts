import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

interface Task {
  id: number;
  title: string;
  done: boolean;
}

// Appelée depuis le NAVIGATEUR, pas depuis le conteneur du frontend
const API_URL = 'http://localhost:3000/api/tasks';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private http = inject(HttpClient);

  tasks = signal<Task[]>([]);
  error = signal('');
  title = '';

  remaining = computed(() => this.tasks().filter((t) => !t.done).length);

  ngOnInit() {
    this.load();
  }

  load() {
    this.http.get<Task[]>(API_URL).subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.error.set('');
      },
      error: () => this.error.set("Erreur API : l'API est-elle démarrée ?"),
    });
  }

  add() {
    const title = this.title.trim();
    if (!title) return;
    this.http.post<Task>(API_URL, { title }).subscribe({
      next: () => {
        this.title = '';
        this.load();
      },
      error: () => this.error.set("Erreur API : l'API est-elle démarrée ?"),
    });
  }

  toggle(task: Task) {
    this.http.patch<Task>(`${API_URL}/${task.id}`, { done: !task.done }).subscribe({
      next: () => this.load(),
      error: () => this.error.set("Erreur API : l'API est-elle démarrée ?"),
    });
  }

  remove(task: Task) {
    this.http.delete(`${API_URL}/${task.id}`).subscribe({
      next: () => this.load(),
      error: () => this.error.set("Erreur API : l'API est-elle démarrée ?"),
    });
  }
}
