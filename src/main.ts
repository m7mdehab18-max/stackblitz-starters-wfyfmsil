import '@angular/compiler';
import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { AdminDashboardComponent } from './admin-dashboard.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AdminDashboardComponent],
  template: `<app-admin-dashboard />`,
})
export class App {}

bootstrapApplication(App);