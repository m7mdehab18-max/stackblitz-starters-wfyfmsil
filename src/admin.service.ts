import { Injectable, effect, signal } from '@angular/core';

export type Status = 'Active' | 'Pending Approval' | 'Deactivated';
export interface User {
  id: number;
  name: string;
  role: 'Instructor' | 'Student';
  email: string;
  status: Status;
}
export interface Course {
  id: number;
  title: string;
  instructor: string;
  students: number;
  archived: boolean;
}
export interface Enrollment {
  id: number;
  student: string;
  course: string;
  date: string;
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  users = signal<User[]>(
    load<User[]>('lms_users_v2', [
      {
        id: 1,
        name: 'Dr. Tarek Zaki',
        role: 'Instructor',
        email: 'tarek.zaki@edupress.edu',
        status: 'Pending Approval',
      },
      {
        id: 2,
        name: 'Mariam Adel',
        role: 'Student',
        email: 'mariam.adel@student.edu',
        status: 'Pending Approval',
      },
      {
        id: 3,
        name: 'Sarah Ahmed',
        role: 'Student',
        email: 'sarah.ahmed@student.edu',
        status: 'Active',
      },
      {
        id: 4,
        name: 'Karim Nabil',
        role: 'Instructor',
        email: 'karim.nabil@edupress.edu',
        status: 'Deactivated',
      },
      {
        id: 5,
        name: 'Omar Khaled',
        role: 'Student',
        email: 'omar.khaled@student.edu',
        status: 'Active',
      },
      {
        id: 6,
        name: 'Laila Mansour',
        role: 'Student',
        email: 'laila.mansour@student.edu',
        status: 'Active',
      },
    ])
  );

  courses = signal<Course[]>(
    load<Course[]>('lms_courses_v2', [
      {
        id: 1,
        title: 'HCI & Prototyping',
        instructor: 'Dr. Mona Hassan',
        students: 156,
        archived: false,
      },
      {
        id: 2,
        title: 'Create An LMS Website With LearnPress',
        instructor: 'Determined-Poitras',
        students: 184,
        archived: false,
      },
      {
        id: 3,
        title: 'Legacy Web Design 101',
        instructor: 'Eng. Hany Saad',
        students: 0,
        archived: true,
      },
      {
        id: 4,
        title: 'CYBER',
        instructor: 'Dr. Ahmed Ali',
        students: 0,
        archived: false,
      },
    ])
  );

  enrollments = signal<Enrollment[]>(
    load<Enrollment[]>('lms_enrollments_v2', [
      {
        id: 1,
        student: 'Sarah Ahmed',
        course: 'HCI & Prototyping',
        date: 'Dec 01, 2026',
      },
      {
        id: 2,
        student: 'Omar Khaled',
        course: 'HCI & Prototyping',
        date: 'Dec 02, 2026',
      },
      {
        id: 3,
        student: 'Laila Mansour',
        course: 'HCI & Prototyping',
        date: 'Dec 03, 2026',
      },
    ])
  );

  constructor() {
    effect(() => this.save('lms_users_v2', this.users()));
    effect(() => this.save('lms_courses_v2', this.courses()));
    effect(() => this.save('lms_enrollments_v2', this.enrollments()));
  }

  private save(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  setStatus(id: number, status: Status) {
    this.users.update((l) =>
      l.map((u) => (u.id === id ? { ...u, status } : u))
    );
  }

  deleteUser(id: number) {
    this.users.update((l) => l.filter((u) => u.id !== id));
  }

  toggleArchive(id: number) {
    this.courses.update((l) =>
      l.map((c) => (c.id === id ? { ...c, archived: !c.archived } : c))
    );
  }

  addCourse(title: string, instructor: string) {
    this.courses.update((l) => [
      ...l,
      { id: Date.now(), title, instructor, students: 0, archived: false },
    ]);
  }

  updateCourse(id: number, title: string, instructor: string) {
    this.courses.update((l) =>
      l.map((c) => (c.id === id ? { ...c, title, instructor } : c))
    );
  }

  assign(student: string, course: string) {
    const date = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    this.enrollments.update((l) => [
      ...l,
      { id: Date.now(), student, course, date },
    ]);
  }

  removeEnrollment(id: number) {
    this.enrollments.update((l) => l.filter((e) => e.id !== id));
  }
}
