import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService, Course, User } from './admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css',
})
export class AdminDashboardComponent {
  svc = inject(AdminService);

  // Filters
  roleFilter = signal('All');
  statusFilter = signal('All');

  filteredUsers = computed(() =>
    this.svc
      .users()
      .filter(
        (u) =>
          (this.roleFilter() === 'All' || u.role === this.roleFilter()) &&
          (this.statusFilter() === 'All' || u.status === this.statusFilter())
      )
  );

  // Stats
  totalUsers = computed(() => this.svc.users().length);
  studentCount = computed(
    () => this.svc.users().filter((u) => u.role === 'Student').length
  );
  instructorCount = computed(
    () => this.svc.users().filter((u) => u.role === 'Instructor').length
  );
  pending = computed(
    () => this.svc.users().filter((u) => u.status === 'Pending Approval').length
  );
  activeCourses = computed(
    () => this.svc.courses().filter((c) => !c.archived).length
  );
  archivedCount = computed(
    () => this.svc.courses().filter((c) => c.archived).length
  );
  totalEnrollments = computed(() => this.svc.enrollments().length);

  // Number of students enrolled in each course (calculated from real enrollments)
  enrolledCount(title: string): number {
    return this.svc.enrollments().filter((e) => e.course === title).length;
  }

  // Toast (Feedback)
  toast = signal('');
  private showToast(msg: string) {
    this.toast.set(msg);
    setTimeout(() => this.toast.set(''), 3000);
  }

  // User actions
  approve(u: User) {
    this.svc.setStatus(u.id, 'Active');
    this.showToast(u.name + ' approved successfully');
  }
  deactivate(u: User) {
    this.svc.setStatus(u.id, 'Deactivated');
    this.showToast(u.name + ' deactivated');
  }
  activate(u: User) {
    this.svc.setStatus(u.id, 'Active');
    this.showToast(u.name + ' activated');
  }

  // Delete modal (Error Prevention)
  userToDelete = signal<User | null>(null);
  askDelete(u: User) {
    this.userToDelete.set(u);
  }
  cancelDelete() {
    this.userToDelete.set(null);
  }
  confirmDelete() {
    const u = this.userToDelete();
    if (u) {
      this.svc.deleteUser(u.id);
      this.showToast('User deleted successfully');
    }
    this.userToDelete.set(null);
  }

  // Course actions
  archive(id: number) {
    this.svc.toggleArchive(id);
    this.showToast('Course updated successfully');
  }

  // Add / Edit course modal
  courseModal = signal<{ mode: 'add' | 'edit'; id: number } | null>(null);
  formTitle = '';
  formInstructor = '';
  formError = signal('');

  openAddCourse() {
    this.formTitle = '';
    this.formInstructor = '';
    this.formError.set('');
    this.courseModal.set({ mode: 'add', id: 0 });
  }

  openEditCourse(c: Course) {
    this.formTitle = c.title;
    this.formInstructor = c.instructor;
    this.formError.set('');
    this.courseModal.set({ mode: 'edit', id: c.id });
  }

  closeCourseModal() {
    this.courseModal.set(null);
  }

  saveCourse() {
    const m = this.courseModal();
    const title = this.formTitle.trim();
    const instructor = this.formInstructor.trim();

    if (!title || !instructor) {
      this.formError.set(
        'Please fill in both the course title and the instructor name.'
      );
      return;
    }

    if (m && m.mode === 'add') {
      this.svc.addCourse(title, instructor);
      this.showToast('Course added successfully');
    } else if (m) {
      this.svc.updateCourse(m.id, title, instructor);
      this.showToast('Course updated successfully');
    }
    this.courseModal.set(null);
  }

  // Assign students
  selectedCourse = '';
  selectedStudent = '';
  students = computed(() =>
    this.svc.users().filter((u) => u.role === 'Student')
  );

  assign() {
    if (!this.selectedCourse || !this.selectedStudent) {
      this.showToast('Please choose a course and a student');
      return;
    }

    const alreadyEnrolled = this.svc
      .enrollments()
      .some(
        (e) =>
          e.student === this.selectedStudent && e.course === this.selectedCourse
      );

    if (alreadyEnrolled) {
      this.showToast('Student already enrolled in this course');
      return;
    }

    this.svc.assign(this.selectedStudent, this.selectedCourse);
    this.showToast('Student assigned successfully');
  }

  removeEnrollment(id: number) {
    this.svc.removeEnrollment(id);
    this.showToast('Enrollment removed');
  }
}
