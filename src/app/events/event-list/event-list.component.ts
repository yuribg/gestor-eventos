import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { ApiService, Event } from '../../services/api.service';
import { EventFormDialogComponent } from '../event-form-dialog/event-form-dialog.component';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatDialogModule
  ],
  templateUrl: './event-list.component.html',
  styleUrl: './event-list.component.scss'
})
export class EventListComponent implements OnInit {
  private apiService = inject(ApiService);
  private dialog = inject(MatDialog);

  // Simulação de usuário logado
  private currentUserEmail = 'user@org.com';

  isLoading = true;
  allEvents: Event[] = [];
  registeredEvents: Event[] = [];
  availableEvents: Event[] = [];

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.isLoading = true;
    this.apiService.getEvents(this.currentUserEmail).subscribe(events => {
      this.allEvents = events;
      this.registeredEvents = events.filter(e => e.isRegistered);
      this.availableEvents = events.filter(e => !e.isRegistered);
      this.isLoading = false;
    });
  }

  openEventForm(event?: Event): void {
    const dialogRef = this.dialog.open(EventFormDialogComponent, {
      width: '450px',
      data: { event } // Envia o evento para o diálogo
    });

    dialogRef.afterClosed().subscribe(result => {
      // Se o formulário foi salvo com sucesso (result === true), recarrega a lista
      if (result) {
        this.loadEvents();
      }
    });
  }

  register(event: Event): void {
    this.apiService.registerForEvent(event.id, this.currentUserEmail).subscribe(() => {
        // Adicionar notificação de sucesso aqui
        this.loadEvents();
    });
  }

  unregister(event: Event): void {
    this.apiService.unregisterFromEvent(event.id, this.currentUserEmail).subscribe(() => {
        // Adicionar notificação de sucesso aqui
        this.loadEvents();
    });
  }
}
