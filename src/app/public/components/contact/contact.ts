import { Component, inject, signal, Output, EventEmitter } from '@angular/core';
import { NgIf, NgFor, UpperCasePipe, NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { ApiService } from '../../../core/api.service';
import { LanguageService } from '../../../core/language.service';
import { TranslatePipe } from '../../../core/translate.pipe';

interface ContactForm {
  name: string;
  organization: string;
  email: string;
  service: string;
  message: string;
  consent: boolean;
}

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, UpperCasePipe, FormsModule, TranslatePipe, RouterLink],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class ContactComponent {
  private api = inject(ApiService);
  lang = inject(LanguageService);

  @Output() contactSuccess = new EventEmitter<string>();
  @Output() contactError = new EventEmitter<string>();

  form: ContactForm = { name: '', organization: '', email: '', service: '', message: '', consent: false };
  submitting  = signal(false);
  submitted   = signal(false);
  serverError = signal<string | null>(null);
  fieldErrors = signal<Record<string, string[]>>({});
  honeypot: string = '';

  // Consultative Multi-step state
  currentStep = signal<number>(1);
  selectedChallenge = signal<string>('');
  selectedStep2Option = signal<string>('');

  serviceOptions = [
    'Data Analytics / Dashboard',
    'Financial Modeling',
    'Market Intelligence',
    'Business Strategy'
  ];

  getStep2Data() {
    const challenge = this.selectedChallenge();
    if (challenge === 'Market & Competitor Ambiguity') {
      return {
        questionAr: 'ما هو النطاق الجغرافي المستهدف للتحليل والدراسة؟',
        questionEn: 'What is the target geographical scope for the analysis?',
        options: [
          { value: 'Single local market', label: 'A', textAr: 'سوق محلي واحد (بلد محدد)', textEn: 'Single local market (specific country)' },
          { value: 'Multiple regional markets', label: 'B', textAr: 'أسواق إقليمية متعددة (مثل منطقة الخليج)', textEn: 'Multiple regional markets (e.g. GCC)' },
          { value: 'International markets / Global', label: 'C', textAr: 'أسواق دولية / توسع عالمي', textEn: 'International markets / Global expansion' }
        ]
      };
    } else if (challenge === 'Need BI Dashboards & KPIs') {
      return {
        questionAr: 'ما هي حالة البنية التحتية لبياناتكم حالياً؟',
        questionEn: 'What is the current state of your data infrastructure?',
        options: [
          { value: 'Fragmented sources (Excel/Sheets)', label: 'A', textAr: 'مصادر مشتتة (ملفات Excel / Google Sheets)', textEn: 'Fragmented sources (Excel / Google Sheets)' },
          { value: 'Centralized databases (SQL/ERP)', label: 'B', textAr: 'قواعد بيانات مركزية (SQL, ERP, CRM)', textEn: 'Centralized databases (SQL, ERP, CRM)' },
          { value: 'Big Data / Data Pipelines', label: 'C', textAr: 'بيانات ضخمة ومتعددة تحتاج لربط وهندسة متكاملة', textEn: 'Big Data requiring full integration & data pipeline' }
        ]
      };
    } else if (challenge === 'Other / Custom Advisory') {
      return {
        questionAr: 'ما هو الإطار الزمني المفضل للبدء في حل هذا التحدي؟',
        questionEn: 'What is the preferred timeline to begin resolving this challenge?',
        options: [
          { value: 'Urgent (Within this month)', label: 'A', textAr: 'عاجل جداً (البدء خلال هذا الشهر)', textEn: 'Very urgent (Start within this month)' },
          { value: 'Medium-term (1-3 months)', label: 'B', textAr: 'متوسط المدى (خلال 1 إلى 3 أشهر)', textEn: 'Medium term (Within 1 to 3 months)' },
          { value: 'Proactive future planning', label: 'C', textAr: 'تخطيط استباقي ومستقبلي', textEn: 'Proactive & future planning' }
        ]
      };
    } else {
      // Default: Budget Overruns & Cost Tracking
      return {
        questionAr: 'ما هو نطاق العمليات أو الميزانية السنوية لمؤسستك؟',
        questionEn: 'What is the operational scope or annual budget of your organization?',
        options: [
          { value: 'Under $500k', label: 'A', textAr: 'أقل من 500,000 دولار سنويّاً', textEn: 'Under $500,000 annually' },
          { value: '500k - 2M', label: 'B', textAr: 'من 500,000 إلى 2 مليون دولار سنويّاً', textEn: '$500,000 - $2,000,000 annually' },
          { value: 'Over 2M', label: 'C', textAr: 'أكثر من 2 مليون دولار سنويّاً', textEn: 'Over $2,000,000 annually' }
        ]
      };
    }
  }

  selectChallenge(challenge: string): void {
    this.selectedChallenge.set(challenge);
    // Auto-advance to next step
    setTimeout(() => this.currentStep.set(2), 250);
  }

  selectStep2Option(option: string): void {
    this.selectedStep2Option.set(option);
    // Auto-advance to next step
    setTimeout(() => this.currentStep.set(3), 250);
  }

  nextStep(): void {
    if (this.currentStep() < 3) {
      this.currentStep.update(s => s + 1);
    }
  }

  prevStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.update(s => s - 1);
    }
  }

  stepFraction(i: number, total: number): string {
    return (i + 1).toString().padStart(2, '0') + ' / ' + total.toString().padStart(2, '0');
  }

  submit(formRef: NgForm): void {
    if (this.honeypot) {
      // Silent success response for bot triggers
      this.submitted.set(true);
      this.form = { name: '', organization: '', email: '', service: '', message: '', consent: false };
      formRef.resetForm();
      this.selectedChallenge.set('');
      this.selectedStep2Option.set('');
      this.currentStep.set(1);
      this.contactSuccess.emit(this.lang.isArabic ? 'تم إرسال رسالتك بنجاح! سنتواصل معك قريباً.' : 'Message sent successfully! We will contact you soon.');
      return;
    }

    if (this.submitting()) return;

    // Client-side rate-limit (60s cooldown)
    const lastSubmit = localStorage.getItem('contact_submit_ts');
    if (lastSubmit) {
      const diff = Date.now() - parseInt(lastSubmit, 10);
      const cooldown = 60000;
      if (diff < cooldown) {
        const remaining = Math.ceil((cooldown - diff) / 1000);
        this.serverError.set(this.lang.isArabic 
          ? `يرجى الانتظار ${remaining} ثانية قبل إرسال رسالة أخرى.` 
          : `Please wait ${remaining} seconds before sending another message.`);
        return;
      }
    }

    if (formRef.invalid) {
      // Mark all fields as touched to trigger visual validation states
      Object.keys(formRef.controls).forEach(key => {
        formRef.controls[key].markAsTouched();
      });
      this.serverError.set(this.lang.isArabic 
        ? 'يرجى كتابة الاسم ورسالة من 3 أحرف على الأقل، والموافقة على سياسة الخصوصية.' 
        : 'Please add your name, a message of at least 3 characters, and agree to the privacy policy.');
      return;
    }

    this.submitting.set(true);

    // Dynamic message incorporating diagnostics
    const origMessage = this.form.message ? this.form.message.trim() : '';
    const diagnosticMessage = `
[Consultative Diagnostic Details]
- Major Challenge: ${this.selectedChallenge()}
- Step 2 Choice/Detail: ${this.selectedStep2Option()}
- Message: ${origMessage}
    `.trim();

    const payload = {
      ...this.form,
      service: this.form.service || this.selectedChallenge() || 'Consultative Inquiry',
      message: diagnosticMessage
    };
    
    this.api.submitContact(payload).subscribe({
      next: () => {
        localStorage.setItem('contact_submit_ts', Date.now().toString());
        this.submitting.set(false);
        this.submitted.set(true);
        formRef.resetForm();
        this.selectedChallenge.set('');
        this.selectedStep2Option.set('');
        this.currentStep.set(1);
        this.serverError.set(null);
        this.fieldErrors.set({});
        this.contactSuccess.emit(this.lang.isArabic ? 'تم إرسال رسالتك بنجاح! سنتواصل معك قريباً.' : 'Message sent successfully! We will contact you soon.');
      },
      error: (err: any) => {
        this.submitting.set(false);
        if (err.status === 422 && err.error?.errors) {
          this.fieldErrors.set(err.error.errors);
          this.serverError.set(this.lang.isArabic ? 'يرجى تصحيح الأخطاء في النموذج.' : 'Please correct the errors in the form.');
        } else {
          this.serverError.set(this.lang.isArabic ? 'حدث خطأ في السيرفر. يرجى المحاولة لاحقاً.' : 'Server error occurred. Please try again later.');
        }
        this.contactError.emit(this.serverError() || 'Error');
      }
    });
  }
}

