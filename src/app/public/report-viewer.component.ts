import { Component, ElementRef, OnInit, ViewChild, AfterViewInit, OnDestroy, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { RevealDirective } from '../core/reveal.directive';
import { CountUpDirective } from '../core/count-up.directive';
import { LanguageService } from '../core/language.service';
import { FormsModule } from '@angular/forms';
import * as echarts from 'echarts';

@Component({
  selector: 'app-report-viewer',
  standalone: true,
  imports: [CommonModule, RouterModule, RevealDirective, CountUpDirective, FormsModule],
  templateUrl: './report-viewer.component.html',
  styleUrl: './report-viewer.component.css'
})
export class ReportViewerComponent implements OnInit, AfterViewInit, OnDestroy {
  lang = inject(LanguageService);
  private platformId = inject(PLATFORM_ID);
  
  @ViewChild('tamChart') tamChartRef!: ElementRef;
  private tamChartInst?: echarts.ECharts;
  private resizeListener?: () => void;

  currentYear = new Date().getFullYear();
  aiExplanationActive = false;
  chatMessages: { role: string, content: string, actions?: any[] }[] = [];
  isTyping = false;
  chatInput = '';

  constructor(private titleService: Title, private meta: Meta) {}

  ngOnInit() {
    this.titleService.setTitle(this.lang.isArabic ? 
      'تحليل سوق توصيل الطلبات في السعودية (2025) - محمد كردي' : 
      'KSA Food Delivery Market Analysis (2025) - Mohammed Kordy'
    );
    this.meta.updateTag({ name: 'description', content: 'Strategic Market Assessment, Consumer Behavior, and Feasibility (2024–2025) for KSA Food Delivery' });
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo(0, 0);
    }
  }

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.initChart();
      this.resizeListener = () => {
        this.tamChartInst?.resize();
      };
      window.addEventListener('resize', this.resizeListener);
    }
  }

  private initChart() {
    if (!this.tamChartRef?.nativeElement) return;
    this.tamChartInst = echarts.init(this.tamChartRef.nativeElement);
    
    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      textStyle: { fontFamily: 'Inter, sans-serif' },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(15, 20, 30, 0.95)',
        borderColor: 'rgba(91, 124, 255, 0.3)',
        textStyle: { color: '#F8FAFC' },
        formatter: (params: any) => {
          const val = params[0].value;
          return `${params[0].name}: <strong>${val} ${this.lang.isArabic ? 'مليار ريال' : 'Billion SAR'}</strong>`;
        }
      },
      grid: { left: '3%', right: '3%', bottom: '10%', top: '10%', containLabel: true },
      xAxis: {
        type: 'category',
        data: ['2022', '2025', '2028 (Est)'],
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
        axisLabel: { color: '#94A3B8' }
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)', type: 'dashed' } },
        axisLabel: { color: '#94A3B8', formatter: '{value}B' }
      },
      series: [
        {
          name: this.lang.isArabic ? 'إيرادات السوق' : 'Market Revenue',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 10,
          data: [16.4, 24.3, 34.5],
          lineStyle: { width: 4, color: '#5B7CFF' },
          itemStyle: {
            color: '#5B7CFF',
            borderColor: '#fff',
            borderWidth: 2
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(91, 124, 255, 0.4)' },
              { offset: 1, color: 'rgba(91, 124, 255, 0)' }
            ])
          }
        }
      ]
    };
    this.tamChartInst.setOption(option);
  }

  openAi() {
    this.aiExplanationActive = true;
    if (this.chatMessages.length === 0) {
      this.chatMessages.push({
        role: 'ai',
        content: this.lang.isArabic ?
          `أهلاً بك. أنا رفيقك الذكي. لقد قمت بتحليل تقرير سوق توصيل الطعام والـ Q-Commerce في المملكة العربية السعودية (2025).\n\nإليك أهم ملامح التحليل:\n\n📊 القيمة السوقية الإجمالية وصلت لـ 24.3 مليار ريال سعودي بنمو متوقع 14.2%.\n\n🍕 قطاع توصيل الوجبات الساخنة يواجه انضغاطاً في الهوامش بسبب عمولات المنصات (22-30%).\n\n🚀 المطبخ السحابي وتكامل قنوات الـ Q-Commerce يمثلان الحل الأمثل لتحسين ربحية المطاعم.\n\nأي محور تود مناقشته؟` :
          `Welcome. I am your AI companion. I have analyzed the KSA Food Delivery & Q-Commerce Market Report (2025).\n\nHere are the top strategic highlights:\n\n📊 Total TAM has reached SAR 24.3 Billion, with a projected CAGR of 14.2%.\n\n🍕 Hot food delivery margins are severely squeezed due to platform commissions (22-30%).\n\n🚀 Transitioning to Cloud Kitchens and integrating Q-Commerce represents the best path to operator profitability.\n\nWhich aspect would you like to explore?`,
        actions: this.lang.isArabic ?
          ['تحليل ربحية المطبخ السحابي', 'تأثير عمولات المنصات', 'استراتيجية D2C البديلة'] :
          ['Cloud Kitchen ROI analysis', 'Platform commissions impact', 'Alternative D2C strategies']
      });
    }
  }

  closeExplanation() {
    this.aiExplanationActive = false;
  }

  sendMessage(input: HTMLInputElement) {
    const text = input.value.trim();
    if (!text) return;
    this.chatMessages.push({ role: 'user', content: text });
    input.value = '';
    this.isTyping = true;
    
    setTimeout(() => {
      this.isTyping = false;
      let response = '';
      let actions: string[] = [];
      
      if (this.lang.isArabic) {
        response = `بناءً على تحليلات سوق توصيل الطعام بالسعودية:\n\n• تشكل الرياض وجدة 65% من إجمالي حجم البضائع العام (GMV) للطلب الإلكتروني.\n\n• نوصي بشدة المطاعم الكبرى ببناء قنوات طلب مباشرة عبر واتساب D2C لتجنب عمولة المنصات البالغة 22-30% على الطلبات المتكررة.\n\n• تحقق المطابخ السحابية المشتركة (Shared Cloud Kitchens) وفراً في التكاليف التشغيلية (OPEX) بنسبة 35% مقارنة بالفروع التقليدية.`;
        actions = ['دراسة الجدوى المالية', 'مقارنة قنوات التوصيل'];
      } else {
        response = `Based on the Saudi food delivery market analysis:\n\n• Riyadh and Jeddah account for 65% of the total digital GMV.\n\n• We strongly advise large operators to build direct D2C channels (such as WhatsApp bots) to bypass the 22-30% platform commission on repeat customers.\n\n• Shared Cloud Kitchens reduce operational costs (OPEX) by 35% compared to brick-and-mortar storefronts.`;
        actions = ['Financial feasibility data', 'Compare delivery channels'];
      }
      
      this.chatMessages.push({ role: 'ai', content: response, actions });
    }, 1000);
  }

  share(platform: string) {
    if (typeof window === 'undefined') return;
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(document.title || 'Report');
    let shareUrl = '';

    switch (platform) {
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
        break;
      case 'twitter':
      case 'x':
        shareUrl = `https://twitter.com/intent/tweet?url=${url}&text=${title}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
        break;
      case 'whatsapp':
        shareUrl = `https://api.whatsapp.com/send?text=${title}%20${url}`;
        break;
      case 'mail':
        shareUrl = `mailto:?subject=${title}&body=${title}:%20${url}`;
        break;
    }

    if (shareUrl) {
      if (platform === 'mail') {
        window.location.href = shareUrl;
      } else {
        window.open(shareUrl, '_blank', 'noopener,noreferrer');
      }
    }
  }

  exportPdf() { window.print(); }

  ngOnDestroy() {
    if (this.resizeListener && isPlatformBrowser(this.platformId)) {
      window.removeEventListener('resize', this.resizeListener);
    }
    this.tamChartInst?.dispose();
  }
}
