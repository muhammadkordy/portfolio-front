import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { Observable, of } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Client,
  ContactMessage,
  Project,
  Service,
  Stat,
  MarketPulse, Testimonial } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;
  /** A relative base (local dev through the proxy) cannot be reached while rendering on the server. */
  private skipOnServer = isPlatformServer(inject(PLATFORM_ID)) && this.base.startsWith('/');

  /* ---------- Public ---------- */
  getStats():    Observable<Stat[]>    { return this.skipOnServer ? of([]) : this.http.get<Stat[]>(`${this.base}/stats`); }
  getServices(): Observable<Service[]> { return this.skipOnServer ? of([]) : this.http.get<Service[]>(`${this.base}/services`); }
  getProjects(): Observable<Project[]> { return this.skipOnServer ? of([]) : this.http.get<Project[]>(`${this.base}/projects`); }
  getMarketPulse(): Observable<MarketPulse | null> { return this.skipOnServer ? of(null) : this.http.get<MarketPulse | null>(`${this.base}/market-pulse`); }
  getTestimonials(): Observable<Testimonial[]> { return this.skipOnServer ? of([]) : this.http.get<Testimonial[]>(`${this.base}/testimonials`); }
  getClients():  Observable<Client[]>  { return this.skipOnServer ? of([]) : this.http.get<Client[]>(`${this.base}/clients`); }

  submitContact(payload: {
    name: string;
    organization?: string | null;
    email?: string | null;
    service?: string | null;
    message: string;
  }): Observable<{ ok: boolean; message: string; id: number }> {
    return this.http.post<{ ok: boolean; message: string; id: number }>(
      `${this.base}/contact`,
      payload,
    );
  }

  /* ---------- Admin: Stats ---------- */
  adminListPulses(): Observable<MarketPulse[]> { return this.http.get<MarketPulse[]>(`${this.base}/admin/market-pulses`); }
  adminCreatePulse(b: Partial<MarketPulse>): Observable<MarketPulse> { return this.http.post<MarketPulse>(`${this.base}/admin/market-pulses`, b); }
  adminUpdatePulse(id: number, b: Partial<MarketPulse>): Observable<MarketPulse> { return this.http.put<MarketPulse>(`${this.base}/admin/market-pulses/${id}`, b); }
  adminDeletePulse(id: number): Observable<unknown> { return this.http.delete(`${this.base}/admin/market-pulses/${id}`); }
  adminPulseScript(id: number): Observable<MarketPulse> { return this.http.post<MarketPulse>(`${this.base}/admin/market-pulses/${id}/script`, {}); }
  adminPulseAudio(id: number): Observable<MarketPulse> { return this.http.post<MarketPulse>(`${this.base}/admin/market-pulses/${id}/audio`, {}); }
  adminPulseRemoveAudio(id: number): Observable<MarketPulse> { return this.http.delete<MarketPulse>(`${this.base}/admin/market-pulses/${id}/audio`); }
  adminListStats():  Observable<Stat[]>  { return this.http.get<Stat[]>(`${this.base}/admin/stats`); }
  adminCreateStat(b: Partial<Stat>):  Observable<Stat> { return this.http.post<Stat>(`${this.base}/admin/stats`, b); }
  adminUpdateStat(id: number, b: Partial<Stat>):  Observable<Stat> { return this.http.put<Stat>(`${this.base}/admin/stats/${id}`, b); }
  adminDeleteStat(id: number):  Observable<unknown> { return this.http.delete(`${this.base}/admin/stats/${id}`); }

  /* ---------- Admin: Services ---------- */
  adminListServices(): Observable<Service[]> { return this.http.get<Service[]>(`${this.base}/admin/services`); }
  adminCreateService(b: Partial<Service>): Observable<Service> { return this.http.post<Service>(`${this.base}/admin/services`, b); }
  adminUpdateService(id: number, b: Partial<Service>): Observable<Service> { return this.http.put<Service>(`${this.base}/admin/services/${id}`, b); }
  adminDeleteService(id: number): Observable<unknown> { return this.http.delete(`${this.base}/admin/services/${id}`); }

  /* ---------- Admin: Projects ---------- */
  adminListProjects(): Observable<Project[]> { return this.http.get<Project[]>(`${this.base}/admin/projects`); }
  adminCreateProject(b: Partial<Project>): Observable<Project> { return this.http.post<Project>(`${this.base}/admin/projects`, b); }
  adminUpdateProject(id: number, b: Partial<Project>): Observable<Project> { return this.http.put<Project>(`${this.base}/admin/projects/${id}`, b); }
  adminDeleteProject(id: number): Observable<unknown> { return this.http.delete(`${this.base}/admin/projects/${id}`); }

  /* ---------- Admin: Clients ---------- */
  adminListClients(): Observable<Client[]> { return this.http.get<Client[]>(`${this.base}/admin/clients`); }
  adminCreateClient(form: FormData): Observable<Client> { return this.http.post<Client>(`${this.base}/admin/clients`, form); }
  adminUpdateClient(id: number, form: FormData): Observable<Client> {
    // Laravel needs a method spoof for multipart PUT
    form.append('_method', 'PUT');
    return this.http.post<Client>(`${this.base}/admin/clients/${id}`, form);
  }
  adminDeleteClient(id: number): Observable<unknown> { return this.http.delete(`${this.base}/admin/clients/${id}`); }

  /* ---------- Admin: Testimonials ---------- */
  adminListTestimonials(): Observable<Testimonial[]> { return this.http.get<Testimonial[]>(`${this.base}/admin/testimonials`); }
  adminCreateTestimonial(form: FormData): Observable<Testimonial> { return this.http.post<Testimonial>(`${this.base}/admin/testimonials`, form); }
  adminUpdateTestimonial(id: number, form: FormData): Observable<Testimonial> {
    form.append('_method', 'PUT');
    return this.http.post<Testimonial>(`${this.base}/admin/testimonials/${id}`, form);
  }
  adminDeleteTestimonial(id: number): Observable<unknown> { return this.http.delete(`${this.base}/admin/testimonials/${id}`); }

  /* ---------- Admin: Messages ---------- */
  adminListMessages():    Observable<ContactMessage[]> { return this.http.get<ContactMessage[]>(`${this.base}/admin/messages`); }
  adminMessagesSummary(): Observable<{ total: number; unread: number }> { return this.http.get<{ total: number; unread: number }>(`${this.base}/admin/messages/summary`); }
  adminMarkRead(id: number, isRead: boolean): Observable<ContactMessage> {
    return this.http.put<ContactMessage>(`${this.base}/admin/messages/${id}`, { is_read: isRead });
  }
  adminDeleteMessage(id: number): Observable<unknown> { return this.http.delete(`${this.base}/admin/messages/${id}`); }
}
