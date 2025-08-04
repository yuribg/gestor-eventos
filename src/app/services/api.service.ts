import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

// Interfaces para tipagem dos dados
export interface Event {
  id: number;
  description: string;
  event_date: string;
  isRegistered?: boolean;
  isPaid?: boolean;
}

// Simulação de um backend
@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private mockEvents: Event[] = [
    { id: 1, description: 'Reunião Trimestral de Alinhamento', event_date: '2025-09-15T14:00:00Z' },
    { id: 2, description: 'Workshop de Novas Tecnologias', event_date: '2025-10-22T09:30:00Z' },
    { id: 3, description: 'Festa de Fim de Ano da Organização', event_date: '2025-12-19T20:00:00Z' },
  ];

  private mockRegistrations = [
    { user_email: 'user@org.com', event_id: 2, is_paid: true },
  ];

  constructor() { }

  // Em um app real, userEmail viria de um serviço de autenticação
  getEvents(userEmail: string): Observable<Event[]> {
    const userEvents = this.mockEvents.map(event => {
      const registration = this.mockRegistrations.find(r => r.event_id === event.id && r.user_email === userEmail);
      return {
        ...event,
        isRegistered: !!registration,
        isPaid: registration?.is_paid || false
      };
    }).sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime());

    return of(userEvents).pipe(delay(500)); // Simula latência da rede
  }

  createEvent(data: { description: string, event_date: string }): Observable<Event> {
    const newEvent: Event = {
      id: Math.max(0, ...this.mockEvents.map(e => e.id)) + 1,
      ...data
    };
    this.mockEvents.push(newEvent);
    return of(newEvent).pipe(delay(500));
  }
  
  updateEvent(id: number, data: { description: string, event_date: string }): Observable<Event> {
    const index = this.mockEvents.findIndex(e => e.id === id);
    if (index > -1) {
      this.mockEvents[index] = { ...this.mockEvents[index], ...data };
      return of(this.mockEvents[index]).pipe(delay(500));
    }
    return throwError(() => new Error('Evento não encontrado'));
  }

  registerForEvent(eventId: number, userEmail: string): Observable<{ success: boolean }> {
    this.mockRegistrations.push({ event_id: eventId, user_email: userEmail, is_paid: false });
    return of({ success: true }).pipe(delay(500));
  }

  unregisterFromEvent(eventId: number, userEmail: string): Observable<{ success: boolean }> {
    this.mockRegistrations = this.mockRegistrations.filter(
      r => !(r.event_id === eventId && r.user_email === userEmail)
    );
    return of({ success: true }).pipe(delay(500));
  }
}
