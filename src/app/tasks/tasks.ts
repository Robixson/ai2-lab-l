import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';
import { Task } from '../task';
import { Tasks as TasksService } from '../tasks';

@Component({
  selector: 'app-tasks',
  imports: [FormsModule],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {

  tasks: Task[] = [];
  newTask: Task = {};
  isProcessing = false;
  isArchiving = false;

  constructor(
    private tasksService: TasksService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.tasksService.index().subscribe({
      next: (tasks: Task[]) => {
        this.tasks = tasks;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Blad pobierania zadan:', err);
      }
    });
  }

  addTask(): void {

    if (!this.newTask.title?.trim() || this.isProcessing) {
      return;
    }

    this.newTask.title = this.newTask.title.trim();
    this.newTask.completed = false;
    this.newTask.archived = false;

    this.isProcessing = true;

    this.tasksService.post(this.newTask).subscribe({
      next: () => {
        this.newTask = {};
        this.isProcessing = false;
        this.ngOnInit();
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Blad dodawania zadania:', err);
        alert('Nie udalo sie dodac zadania.');
        this.isProcessing = false;
        this.cdr.markForCheck();
      }
    });
  }

  handleChange(task: Task): void {
    this.tasksService.put(task).subscribe({
      next: () => {
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Blad aktualizacji zadania:', err);
        alert('Nie udalo sie zmienic statusu zadania.');
        this.ngOnInit();
      }
    });
  }

  hasCompletedTasks(): boolean {
    return this.tasks.some(task => task.completed === true);
  }

  archiveCompleted(): void {

    if (this.isArchiving) {
      return;
    }

    const observables: Observable<Task>[] = [];

    for (const task of this.tasks) {

      if (!task.completed) {
        continue;
      }

      observables.push(
        this.tasksService.put({
          ...task,
          archived: true
        })
      );
    }

    if (observables.length === 0) {
      return;
    }

    this.isArchiving = true;

    forkJoin(observables).subscribe({
      next: () => {
        this.isArchiving = false;
        this.ngOnInit();
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Blad archiwizacji:', err);
        alert('Nie udalo sie zarchiwizowac wszystkich zadan.');
        this.isArchiving = false;
        this.ngOnInit();
        this.cdr.markForCheck();
      }
    });
  }
}
