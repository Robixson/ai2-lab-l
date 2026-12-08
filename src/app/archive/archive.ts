import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Task } from '../task';
import { Tasks as TasksService } from '../tasks';

@Component({
  selector: 'app-archive',
  imports: [],
  templateUrl: './archive.html',
  styleUrl: './archive.css',
})
export class Archive implements OnInit {

  tasks: Task[] = [];
  isDeleting = false;

  constructor(
    private tasksService: TasksService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.tasksService.index(true).subscribe({
      next: (tasks: Task[]) => {
        this.tasks = tasks;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Blad pobierania archiwum:', err);
      }
    });
  }

  delete(task: Task): void {

    if (this.isDeleting) {
      return;
    }

    this.isDeleting = true;

    this.tasksService.delete(task).subscribe({
      next: () => {
        this.tasks = this.tasks.filter(t => t.id !== task.id);
        this.isDeleting = false;
        this.ngOnInit();
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Blad usuwania zadania:', err);
        alert('Nie udalo sie usunac zadania.');
        this.isDeleting = false;
        this.cdr.markForCheck();
      }
    });
  }
}
