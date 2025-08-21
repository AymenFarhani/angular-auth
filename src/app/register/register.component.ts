import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../auth.service';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);

  error = '';
  busy = false;

  form = this.formBuilder.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(4)]],
  });

  submit() {
    if (this.form.invalid) return;
    this.error = '';
    this.busy = true;
    this.auth.register(this.form.value as any).subscribe({
      next: () => 'Registration success',
      error: (e) => {
        this.error = e?.error?.message ?? 'Registration failed';
        this.busy = false;
      },
      complete: () => (this.busy = false),
    });
  }
}
