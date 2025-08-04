import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';

import { ApiService, Event } from '../../services/api.service';

@Component({
  selector: 'app-event-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule
  ],
  providers: [provideNativeDateAdapter()], // Necessário para o DatePicker
  templateUrl: './event-form-dialog.component.html',
})
export class EventFormDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private apiService = inject(ApiService);
  public dialogRef = inject(MatDialogRef<EventFormDialogComponent>);
  public data: { event?: Event } = inject(MAT_DIALOG_DATA);

  eventForm!: FormGroup;
  isEditMode = false;

  ngOnInit(): void {
    this.isEditMode = !!this.data.event;

    this.eventForm = this.fb.group({
      description: [this.data.event?.description || '', Validators.required],
      event_date: [this.data.event?.event_date ? new Date(this.data.event.event_date) : '', Validators.required],
    });
  }

  save(): void {
    if (this.eventForm.invalid) {
      return;
    }

    const formData = {
      ...this.eventForm.value,
      event_date: this.eventForm.value.event_date.toISOString()
    };
    
    const saveOperation = this.isEditMode
      ? this.apiService.updateEvent(this.data.event!.id, formData)
      : this.apiService.createEvent(formData);

    saveOperation.subscribe(() => {
      // Adicionar notificação de sucesso
      this.dialogRef.close(true); // Fecha o diálogo e retorna 'true'
    });
  }

  close(): void {
    this.dialogRef.close();
  }
}
