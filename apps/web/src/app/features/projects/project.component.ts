import { AsyncPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { CURRENCY_CODES, ICreateProject, IProjectData } from '@build-track/types';
import { firstValueFrom, shareReplay, startWith, Subject, switchMap } from 'rxjs';
import { ApiProjectsService } from './services/api-projects.service';
import { StoreProjectsService } from './services/store-projects.service';

const initialProjectForm = (): Required<ICreateProject> => ({
  name: '',
  baseCurrency: 'UAH',
  address: '',
});

@Component({
  selector: 'app-project',
  imports: [AsyncPipe, FormField],
  templateUrl: './project.component.html',
  styleUrl: './project.component.scss',
})
export class ProjectComponent {
  private readonly refreshProjects$ = new Subject<void>();

  private readonly apiProjectsService = inject(ApiProjectsService);
  private readonly router = inject(Router);
  private readonly storeProject = inject(StoreProjectsService);

  public readonly userProjects$ = this.refreshProjects$.pipe(
    startWith(void 0),
    switchMap(() => this.apiProjectsService.getUserProjects().pipe(shareReplay())),
    shareReplay(),
  );

  public readonly currencies = CURRENCY_CODES;

  public readonly projectForm = signal<Required<ICreateProject>>(initialProjectForm());

  public form = form(this.projectForm, (f) => {
    required(f.name, { message: 'Field is required' });
    required(f.baseCurrency, { message: 'Field is required' });
  });

  async createProject(): Promise<void> {
    // submit() marks all fields as touched and runs the action only when the form is valid
    await submit(this.form, async () => {
      const newProjectData: ICreateProject = this.form().value();

      try {
        const project = await firstValueFrom(this.apiProjectsService.createProject(newProjectData));
        console.log('Project created:', project);
        if (!project) {
          console.error('Failed to create project');
          return undefined;
        }

        this.projectForm.set(initialProjectForm());
        this.form().reset();
        this.refreshProjects$.next();
      } catch (err) {
        console.error('Error creating project:', err);
      }
      return undefined;
    });
  }

  public selectProject(project: IProjectData): void {
    console.log('Project selected:', project);
    this.storeProject.setSelectedProject(project);
    this.router.navigate(['/dashboard']);
  }

  deleteProject(event: Event, projectId: string): void {
    event.stopPropagation();
    this.apiProjectsService.deleteProject(projectId).subscribe({
      next: () => {
        console.log('Project deleted:', projectId);
        this.refreshProjects$.next();
      },
      error: (err) => {
        console.error('Error deleting project:', err);
      },
    });
  }
}
