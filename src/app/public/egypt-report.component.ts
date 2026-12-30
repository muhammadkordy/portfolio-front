import { Component, ElementRef, OnInit, ViewChild, AfterViewInit, OnDestroy, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { RevealDirective } from '../core/reveal.directive';
import { LanguageService } from '../core/language.service';
import { FormsModule } from '@angular/forms';
import * as echarts from 'echarts';

@Component({
  selector: 'app-egypt-report',
  standalone: true,
  imports: [CommonModule, RouterModule, RevealDirective, FormsModule],
  templateUrl: './egypt-report.component.html',
  styleUrl: './report-viewer.component.css'
})
export class EgyptReportComponent implements OnInit, AfterViewInit, OnDestroy {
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
      'تقرير التجارة الإلكترونية والتجزئة الرقمية في مصر (2025) - محمد كردي' : 
      'Egypt E-Commerce & Digital Retail Report (2025) - Mohammed Kordy'
    );
    this.meta.updateTag({ name: 'description', content: 'An exhaustive, multi-dimensional analysis of the Egypt E-Commerce market value, CAGR, and fintech growth.' });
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
        borderColor: 'rgba(216, 185, 120, 0.3)',
        textStyle: { color: '#F8FAFC' },
        formatter: (params: any) => {
          const val = params[0].value;
          return `${params[0].name}: <strong>${val} ${this.lang.isArabic ? 'مليار دولار' : 'Billion USD'}</strong>`;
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
        axisLabel: { color: '#94A3B8', formatter: '${value}B' }
      },
      series: [
        {
          name: this.lang.isArabic ? 'حجم السوق B2C' : 'B2C TAM',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 10,
          data: [4.5, 8.2, 14.8],
          lineStyle: { width: 4, color: '#D8B978' },
          itemStyle: {
            color: '#D8B978',
            borderColor: '#fff',
            borderWidth: 2
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(216, 185, 120, 0.4)' },
              { offset: 1, color: 'rgba(216, 185, 120, 0)' }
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
          `أهلاً بك. أنا رفيقك الذكي. لقد قمت بتحليل تقرير التجارة الإلكترونية والتجزئة الرقمية في مصر (2025).\n\nإليك أهم ملامح التحليل:\n\n📈 القيمة الإجمالية لسوق التجارة الإلكترونية B2C وصلت لـ 8.2 مليار دولار بنمو متوقع 22.4%.\n\n💳 أنظمة الدفع اللاحق (BNPL Engine) والتمويل الاستهلاكي هما المحركان الرئيسيان لزيادة قيم السلال.\n\n📦 رقمنة تجارة التجزئة B2B وسلاسل التوريد المحلية تمثل الركيزة الأساسية للربحية.\n\nعن ماذا تود الاستفسار؟` :
          `Welcome. I am your AI companion. I have analyzed the Egypt E-Commerce & Digital Retail Report (2025).\n\nHere are the top strategic highlights:\n\n📈 Total B2C E-commerce market value has reached $8.2 Billion, with a projected CAGR of 22.4%.\n\n💳 Buy Now Pay Later (BNPL) and consumer finance are the primary drivers of Average Order Value (AOV).\n\n📦 Digitization of B2B retail and localized supply chains are the fundamental pillars of profitability.\n\nWhat would you like to explore?`,
        actions: this.lang.isArabic ?
          ['تحليل محركات التمويل الاستهلاكي', 'تقدير الحصص والمساحات الجغرافية', 'أهم فئات السلع ربحية'] :
          ['Analyze consumer finance drivers', 'Geographic distribution estimation', 'Most profitable product categories']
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
        response = `بناءً على تحليلات سوق التجارة الإلكترونية المصري:\n\n• تمثل القاهرة الكبرى والإسكندرية 70% من إجمالي حركة المبيعات، مع نمو سريع في محافظات الدلتا.\n\n• خفض الاعتماد على الدفع عند الاستلام (COD) بنسبة 15% وتحسين المدفوعات الرقمية يقللان من نسب الإرجاع الفاشلة بنسبة 40%.\n\n• حلول الـ BNPL (الشراء الآن والدفع لاحقاً) رفعت متوسط قيمة السلة بنسبة 35% لدى الفئات الاستهلاكية الشابة.`;
        actions = ['التمويل الاستهلاكي وتأثيره', 'تحليل قنوات التوزيع'];
      } else {
        response = `Based on the Egyptian e-commerce market analysis:\n\n• Greater Cairo and Alexandria represent 70% of total transactions, with rapid growth in the Delta region.\n\n• Reducing Cash-on-Delivery (COD) reliance by 15% and boosting digital payments reduces failed delivery rates by 40%.\n\n• BNPL integrations have driven a 35% increase in Average Order Value (AOV) among younger consumer demographics.`;
        actions = ['Consumer finance impact', 'Distribution channel analysis'];
      }
      
      this.chatMessages.push({ role: 'ai', content: response, actions });
    }, 1000);
  }

  share(platform: string) {
    if (!isPlatformBrowser(this.platformId)) return;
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

  exportPdf() { 
    if (isPlatformBrowser(this.platformId)) {
      window.print();
    }
  }

  ngOnDestroy() {
    if (this.resizeListener && isPlatformBrowser(this.platformId)) {
      window.removeEventListener('resize', this.resizeListener);
    }
    this.tamChartInst?.dispose();
  }
}
