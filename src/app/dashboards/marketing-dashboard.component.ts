import { Component, ElementRef, OnInit, ViewChild, AfterViewInit, OnDestroy, Inject, PLATFORM_ID, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import * as echarts from 'echarts';
import { LanguageService } from '../core/language.service';

interface KPI {
  label: string;
  labelAr?: string;
  value: string;
  trend: string;
  trendAr?: string;
  isPositive: boolean;
}

@Component({
  selector: 'app-marketing-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './marketing-dashboard.component.html',
  styleUrls: ['./marketing-dashboard.component.css']
})
export class MarketingDashboardComponent implements AfterViewInit, OnDestroy {
  lang = inject(LanguageService);
  currentYear = new Date().getFullYear();
  @ViewChild('trafficChart') trafficChartRef!: ElementRef;
  @ViewChild('roiChart') roiChartRef!: ElementRef;
  @ViewChild('funnelChart') funnelChartRef!: ElementRef;
  @ViewChild('mapChart') mapChartRef!: ElementRef;
  @ViewChild('sentimentChart') sentimentChartRef!: ElementRef;
  @ViewChild('scatterChart') scatterChartRef!: ElementRef;

  private trafficChartInst?: echarts.ECharts;
  private roiChartInst?: echarts.ECharts;
  private funnelChartInst?: echarts.ECharts;
  private mapChartInst?: echarts.ECharts;
  private sentimentChartInst?: echarts.ECharts;
  private scatterChartInst?: echarts.ECharts;
  private resizeListener?: () => void;

  activeQuarter: 'Q1 2025' | 'Q4 2024' = 'Q1 2025';

  // AI State
  aiExplanationActive = false;
  aiCurrentLanguage: 'en' | 'ar' = 'en';
  aiTypingTimeout: any;
  chatMessages: { role: string, content: string }[] = [];
  isTyping = false;

  private explanations = {
    en: `Analyzing Global Marketing Performance Data...

Key Strategic Insights:

1. Cost Efficiency (Q1 2025):
By shifting budget from generic display networks to high-intent platforms (LinkedIn & Meta), the Cost Per Lead dropped to $45.20 (an 18% improvement).

2. Geographic Penetration:
The MQLs generated are heavily concentrated in Tier-1 regions (North America and Western Europe), but we're seeing an emerging 300% growth spike in the Middle East driven by recent localized campaigns.

3. Brand Sentiment:
Social listening tools indicate a sentiment score of 84%, our highest to date. The primary positive drivers are 'Innovation' and 'Customer Support', outperforming competitors significantly.

Recommendation: Reallocate 15% of the remaining event budget into the MENA digital strategy to capitalize on the rising intent signals.`,
    ar: `جاري المعالجة والتحليل الدقيق لبيانات الأداء التسويقي العالمي...

الرؤى الاستراتيجية المتقدمة:

١. كفاءة التكلفة والعائد على الاستثمار (الربع الأول ٢٠٢٥):
أثمر التوجيه الاستراتيجي للميزانية نحو منصات الاستهداف عالي الدقة (LinkedIn و Meta) عن خفض تكلفة الاستحواذ على العملاء المحتملين إلى ٤٥.٢٠ دولار (تحسن تشغيلي بنسبة ١٨٪).

٢. التوسع الجغرافي والاختراق السوقي:
تتركز قاعدة العملاء المؤهلين (MQLs) بشكل رئيسي في أسواق الفئة الأولى (أمريكا الشمالية وأوروبا الغربية). وفي الوقت ذاته، نرصد طفرة استثنائية بنسبة ٣٠٠٪ في الشرق الأوسط، مدفوعة بنجاح الحملات الإقليمية المخصصة.

٣. المؤشر العام لمكانة العلامة التجارية:
تشير خوارزميات الاستماع الاجتماعي إلى تحقيق درجة ٨٤٪ في مؤشر ثقة العلامة، وهو أعلى معدل مسجل تاريخياً. وتتصدر قيم "الابتكار" و"دعم العملاء" قائمة الدوافع الإيجابية، متفوقة بوضوح على المنافسين.

التوصية الاستراتيجية: يُنصح بإعادة توجيه ١٥٪ من ميزانية الفعاليات المتبقية لدعم الاستراتيجية الرقمية في منطقة الشرق الأوسط وشمال إفريقيا (MENA) لتعظيم العائد من مؤشرات الطلب المتصاعدة.`
  };

  kpiData = {
    'Q1 2025': [
      { label: 'Total Marketing Spend', labelAr: 'إجمالي الإنفاق التسويقي', value: '$1.2M', trend: 'On Budget', trendAr: 'ضمن الميزانية', isPositive: true },
      { label: 'Marketing Qualified Leads (MQL)', labelAr: 'العملاء المحتملون المؤهلون (MQL)', value: '26,850', trend: '+15.2%', trendAr: '+15.2%', isPositive: true },
      { label: 'Cost Per Lead (CPL)', labelAr: 'تكلفة العميل المحتمل (CPL)', value: '$45.20', trend: '-18.1% (Improved)', trendAr: '-18.1% (تحسن)', isPositive: true },
      { label: 'Average Conversion Rate', labelAr: 'متوسط معدل التحويل', value: '5.2%', trend: '+0.4%', trendAr: '+0.4%', isPositive: true },
      { label: 'Return on Ad Spend (ROAS)', labelAr: 'العائد على الإنفاق الإعلاني (ROAS)', value: '4.8x', trend: '+0.6x', trendAr: '+0.6x', isPositive: true },
      { label: 'Customer Acquisition Cost (CAC)', labelAr: 'تكلفة الاستحواذ على العميل (CAC)', value: '$180', trend: '-14% (Improved)', trendAr: '-14% (تحسن)', isPositive: true },
      { label: 'Engagement Rate', labelAr: 'معدل التفاعل', value: '6.7%', trend: '+1.1%', trendAr: '+1.1%', isPositive: true }
    ],
    'Q4 2024': [
      { label: 'Total Marketing Spend', labelAr: 'إجمالي الإنفاق التسويقي', value: '$840K', trend: '+5% Over Budget', trendAr: '+5% فوق الميزانية', isPositive: false },
      { label: 'Marketing Qualified Leads (MQL)', labelAr: 'العملاء المحتملون المؤهلون (MQL)', value: '12,450', trend: '-2.1%', trendAr: '-2.1%', isPositive: false },
      { label: 'Cost Per Lead (CPL)', labelAr: 'تكلفة العميل المحتمل (CPL)', value: '$67.46', trend: '+4.5% (Worse)', trendAr: '+4.5% (أسوأ)', isPositive: false },
      { label: 'Average Conversion Rate', labelAr: 'متوسط معدل التحويل', value: '4.8%', trend: '+0.1%', trendAr: '+0.1%', isPositive: true },
      { label: 'Return on Ad Spend (ROAS)', labelAr: 'العائد على الإنفاق الإعلاني (ROAS)', value: '4.2x', trend: '+0.2x', trendAr: '+0.2x', isPositive: true },
      { label: 'Customer Acquisition Cost (CAC)', labelAr: 'تكلفة الاستحواذ على العميل (CAC)', value: '$210', trend: '+2.4% (Worse)', trendAr: '+2.4% (أسوأ)', isPositive: false },
      { label: 'Engagement Rate', labelAr: 'معدل التفاعل', value: '5.6%', trend: '+0.3%', trendAr: '+0.3%', isPositive: true }
    ]
  };

  chartData = {
    'Q1 2025': {
      traffic: { organic: [18000, 19200, 21500, 23000, 26200, 25800, 28000, 31500], paid: [11000, 12200, 11500, 13000, 14000, 15500, 16000, 18500] },
      roi: { spend: [300, 250, 180, 280, 190], roi: [16.0, 19.2, 11.5, 22.4, 25.1] },
      funnel: [ { value: 100, name: 'Impressions' }, { value: 85, name: 'Clicks' }, { value: 68, name: 'Leads' }, { value: 45, name: 'MQLs' }, { value: 25, name: 'Customers' } ],
      sentiment: [85, 78, 92, 88, 75, 90],
      scatter: [
        [45.2, 5.2, 'LinkedIn', 120], [38.5, 4.1, 'Meta', 150], [85.0, 6.8, 'Events', 80], [22.0, 2.5, 'Google Ads', 200], [18.5, 1.8, 'SEO', 180]
      ]
    },
    'Q4 2024': {
      traffic: { organic: [12000, 13200, 12500, 15000, 16200, 15800, 18000, 19500], paid: [8000, 8200, 9500, 9000, 11000, 10500, 12000, 12500] },
      roi: { spend: [200, 150, 120, 180, 80], roi: [12.0, 15.2, 8.5, 18.4, 22.1] },
      funnel: [ { value: 100, name: 'Impressions' }, { value: 80, name: 'Clicks' }, { value: 60, name: 'Leads' }, { value: 40, name: 'MQLs' }, { value: 20, name: 'Customers' } ],
      sentiment: [75, 68, 82, 78, 65, 80],
      scatter: [
        [67.4, 4.8, 'LinkedIn', 90], [52.1, 3.5, 'Meta', 110], [110.0, 5.8, 'Events', 60], [35.0, 2.1, 'Google Ads', 180], [25.5, 1.5, 'SEO', 150]
      ]
    }
  };

  get currentKpis(): KPI[] {
    return this.kpiData[this.activeQuarter] as KPI[];
  }

  constructor(@Inject(PLATFORM_ID) private platformId: Object, private cdr: ChangeDetectorRef) {}

  ngAfterViewInit(): void {
    if (typeof window !== 'undefined') {
      setTimeout(() => this.initCharts(), 500);

      this.resizeListener = () => {
        if (this.trafficChartInst) this.trafficChartInst.resize();
        if (this.roiChartInst) this.roiChartInst.resize();
        if (this.funnelChartInst) this.funnelChartInst.resize();
        if (this.mapChartInst) this.mapChartInst.resize();
        if (this.sentimentChartInst) this.sentimentChartInst.resize();
        if (this.scatterChartInst) this.scatterChartInst.resize();
      };
      window.addEventListener('resize', this.resizeListener);
    }
  }

  ngOnDestroy(): void {
    if (this.resizeListener && typeof window !== 'undefined') {
      window.removeEventListener('resize', this.resizeListener);
    }
    if (this.trafficChartInst) this.trafficChartInst.dispose();
    if (this.roiChartInst) this.roiChartInst.dispose();
    if (this.funnelChartInst) this.funnelChartInst.dispose();
    if (this.mapChartInst) this.mapChartInst.dispose();
    if (this.sentimentChartInst) this.sentimentChartInst.dispose();
    if (this.scatterChartInst) this.scatterChartInst.dispose();
  }

  setQuarter(quarter: 'Q1 2025' | 'Q4 2024') {
    this.activeQuarter = quarter;
    this.updateCharts();
  }

  async initCharts() {
    this.initTrafficChart();
    this.initRoiChart();
    this.initFunnelChart();
    await this.initMapChart();
    this.initSentimentChart();
    this.initScatterChart();
  }

  updateCharts() {
    const data = this.chartData[this.activeQuarter];
    
    if (this.trafficChartInst) {
      this.trafficChartInst.setOption({
        series: [
          { data: data.traffic.organic },
          { data: data.traffic.paid }
        ]
      });
    }

    if (this.roiChartInst) {
      this.roiChartInst.setOption({
        series: [
          { data: data.roi.spend },
          { data: data.roi.roi }
        ]
      });
    }

    if (this.funnelChartInst) {
      this.funnelChartInst.setOption({
        series: [{ data: data.funnel }]
      });
    }

    if (this.sentimentChartInst) {
      this.sentimentChartInst.setOption({
        series: [{ data: [{ value: data.sentiment, name: 'Brand Score', itemStyle: { color: '#5B7CFF' }, areaStyle: { color: 'rgba(91, 124, 255, 0.3)' } }] }]
      });
    }

    if (this.scatterChartInst) {
      this.scatterChartInst.setOption({
        series: [{ data: data.scatter }]
      });
    }
  }

  // --- AI Explainer Methods ---
  explainReport(lang: 'en' | 'ar') {
    this.aiCurrentLanguage = lang;
    this.aiExplanationActive = true;
    this.chatMessages = [];
    this.isTyping = false;
    if (this.aiTypingTimeout) clearTimeout(this.aiTypingTimeout);

    setTimeout(() => {
      this.chatMessages.push({
        role: 'user', 
        content: lang === 'ar' ? 'قم بتحليل أحدث بيانات الأداء التسويقي وإنشاء ملخص تنفيذي.' : 'Analyze the latest marketing performance data and generate an executive summary.'
      });
      this.cdr.detectChanges();
      
      setTimeout(() => {
        const aiMsg = { role: 'ai', content: '' };
        this.chatMessages.push(aiMsg);
        this.isTyping = true;
        this.cdr.detectChanges();
        
        let textToType = this.explanations[lang];
        if (lang === 'en') {
          textToType += `\n\n---\n*For more detailed insights or to discuss your specific business needs, please contact me directly at muhammadkordy98@gmail.com.*\n\n**Suggested Question:** "Can you elaborate on how we can scale this strategy?"`;
        } else {
          textToType += `\n\n---\n*للحصول على رؤى أكثر تفصيلاً أو لمناقشة احتياجات عملك المحددة، يُرجى التواصل معي مباشرة على muhammadkordy98@gmail.com.*\n\n**سؤال مقترح:** "هل يمكنك توضيح كيف يمكننا توسيع نطاق هذه الاستراتيجية؟"`;
        }
        this.startTyping(textToType, aiMsg);
      }, 600);
    }, 100);
  }

  private startTyping(textToType: string, messageObj: {role: string, content: string}) {
    let currentIndex = 0;
    const typeChar = () => {
      if (currentIndex < textToType.length) {
        messageObj.content += textToType.charAt(currentIndex);
        currentIndex++;
        this.cdr.detectChanges();
        this.aiTypingTimeout = setTimeout(typeChar, 15);
      } else {
        this.isTyping = false;
        this.cdr.detectChanges();
        this.scrollToBottom();
      }
    };
    typeChar();
  }

  sendMessage(inputEl: HTMLInputElement) {
    const text = inputEl.value.trim();
    if (!text || this.isTyping) return;
    inputEl.value = '';
    
    this.chatMessages.push({ role: 'user', content: text });
    this.cdr.detectChanges();
    this.scrollToBottom();

    setTimeout(() => {
      const aiMsg = { role: 'ai', content: '' };
      this.chatMessages.push(aiMsg);
      this.isTyping = true;
      this.cdr.detectChanges();
      this.scrollToBottom();
      
      const responseEn = `I appreciate your interest! As this is a portfolio demonstration, I can provide deeper, customized insights during an interview or project discussion.\n\nPlease reach out to me at: muhammadkordy98@gmail.com or via my LinkedIn profile to continue this conversation!`;
      const responseAr = `أقدر اهتمامك! نظراً لأن هذا عرض تجريبي لملف الأعمال، يمكنني تقديم رؤى أعمق ومخصصة خلال مقابلة أو مناقشة مشروع.\n\nيُرجى التواصل معي عبر: muhammadkordy98@gmail.com أو من خلال حسابي على LinkedIn لمواصلة هذه المحادثة!`;
      
      this.startTyping(this.aiCurrentLanguage === 'ar' ? responseAr : responseEn, aiMsg);
    }, 500);
  }

  scrollToBottom() {
    setTimeout(() => {
      const body = document.querySelector('.ai-body');
      if (body) {
        body.scrollTop = body.scrollHeight;
      }
    }, 50);
  }

  closeExplanation() {
    this.aiExplanationActive = false;
    if (this.aiTypingTimeout) clearTimeout(this.aiTypingTimeout);
  }

  setAiLanguage(lang: 'en' | 'ar') {
    if (this.aiCurrentLanguage !== lang) {
      this.explainReport(lang);
    }
  }

  // --- Chart Initializations ---
  private initTrafficChart() {
    if (!this.trafficChartRef?.nativeElement) return;
    this.trafficChartInst = echarts.init(this.trafficChartRef.nativeElement);

    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      textStyle: { fontFamily: 'Inter, sans-serif' },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(15, 20, 30, 0.95)',
        borderColor: 'rgba(91, 124, 255, 0.3)',
        textStyle: { color: '#F8FAFC' },
      },
      legend: {
        top: '0%',
        textStyle: { color: '#94A3B8' }
      },
      grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8'],
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
        axisLabel: { color: '#94A3B8' }
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)', type: 'dashed' } },
        axisLabel: { color: '#94A3B8' }
      },
      series: [
        {
          name: 'Organic Traffic',
          type: 'line',
          smooth: true,
          lineStyle: { width: 3, color: '#5B7CFF' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(91, 124, 255, 0.4)' },
              { offset: 1, color: 'rgba(91, 124, 255, 0)' }
            ])
          },
          data: this.chartData[this.activeQuarter].traffic.organic
        },
        {
          name: 'Paid Traffic',
          type: 'line',
          smooth: true,
          lineStyle: { width: 3, color: '#D8B978', type: 'dashed' },
          data: this.chartData[this.activeQuarter].traffic.paid
        }
      ]
    };
    this.trafficChartInst.setOption(option);
  }

  private initRoiChart() {
    if (!this.roiChartRef?.nativeElement) return;
    this.roiChartInst = echarts.init(this.roiChartRef.nativeElement);
    
    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      textStyle: { fontFamily: 'Inter, sans-serif' },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross', crossStyle: { color: '#999' } },
        backgroundColor: 'rgba(15, 20, 30, 0.95)',
        borderColor: 'rgba(91, 124, 255, 0.3)',
        textStyle: { color: '#F8FAFC' },
      },
      legend: { data: ['Spend ($)', 'ROI (%)'], top: '0%', textStyle: { color: '#94A3B8' } },
      grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
      xAxis: [
        {
          type: 'category',
          data: ['LinkedIn', 'Meta', 'Events', 'Google Ads', 'SEO'],
          axisPointer: { type: 'shadow' },
          axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
          axisLabel: { color: '#94A3B8' }
        }
      ],
      yAxis: [
        {
          type: 'value', name: 'Spend', nameTextStyle: { color: '#94A3B8' },
          min: 0, max: 350, interval: 50,
          axisLine: { show: false },
          splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)', type: 'dashed' } },
          axisLabel: { color: '#94A3B8', formatter: '${value}K' }
        },
        {
          type: 'value', name: 'ROI', nameTextStyle: { color: '#94A3B8' },
          min: 0, max: 30, interval: 5,
          axisLine: { show: false }, splitLine: { show: false },
          axisLabel: { color: '#94A3B8', formatter: '{value}%' }
        }
      ],
      series: [
        {
          name: 'Spend ($)',
          type: 'bar',
          barWidth: '40%',
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#7E5BFF' },
              { offset: 1, color: 'rgba(91, 124, 255, 0.2)' }
            ]),
            borderRadius: [4, 4, 0, 0]
          },
          data: this.chartData[this.activeQuarter].roi.spend
        },
        {
          name: 'ROI (%)',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          itemStyle: { color: '#D8B978' },
          lineStyle: { width: 4 },
          symbolSize: 8,
          data: this.chartData[this.activeQuarter].roi.roi
        }
      ]
    };
    this.roiChartInst.setOption(option);
  }

  private initFunnelChart() {
    if (!this.funnelChartRef?.nativeElement) return;
    this.funnelChartInst = echarts.init(this.funnelChartRef.nativeElement);
    
    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      textStyle: { fontFamily: 'Inter, sans-serif' },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b} : {c}%',
        backgroundColor: 'rgba(15, 20, 30, 0.95)',
        borderColor: 'rgba(91, 124, 255, 0.3)',
        textStyle: { color: '#F8FAFC' },
      },
      series: [
        {
          name: 'Funnel',
          type: 'funnel',
          left: '10%', top: 30, bottom: 30, width: '80%',
          min: 0, max: 100, minSize: '0%', maxSize: '100%',
          sort: 'descending', gap: 4,
          label: {
            show: true, position: 'inside', formatter: '{b} ({c}%)',
            color: '#fff', fontSize: 13, fontWeight: 'bold'
          },
          itemStyle: { borderColor: '#0B0E14', borderWidth: 2 },
          data: this.chartData[this.activeQuarter].funnel,
          color: ['#3B82F6', '#5B7CFF', '#7E5BFF', '#9333EA', '#D8B978']
        }
      ]
    };
    this.funnelChartInst.setOption(option);
  }

  private async initMapChart() {
    if (!this.mapChartRef?.nativeElement) return;
    this.mapChartInst = echarts.init(this.mapChartRef.nativeElement);

    this.mapChartInst.showLoading({ color: '#5B7CFF', maskColor: 'rgba(11, 14, 20, 0.8)' });

    try {
      const response = await fetch('https://fastly.jsdelivr.net/npm/echarts@4.9.0/map/json/world.json');
      const worldJson = await response.json();
      echarts.registerMap('world', worldJson);

      const option: echarts.EChartsOption = {
        backgroundColor: 'transparent',
        textStyle: { fontFamily: 'Inter, sans-serif' },
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(15, 20, 30, 0.95)',
          borderColor: 'rgba(91, 124, 255, 0.3)',
          textStyle: { color: '#F8FAFC' },
          formatter: '{b}: {c} MQLs'
        },
        visualMap: {
          min: 0,
          max: 10000,
          left: 'left',
          top: 'bottom',
          text: ['High', 'Low'],
          calculable: true,
          inRange: { color: ['#1A243F', '#5B7CFF', '#D8B978'] },
          textStyle: { color: '#94A3B8' }
        },
        series: [
          {
            name: 'MQL Distribution',
            type: 'map',
            map: 'world',
            roam: true,
            zoom: 1.2,
            itemStyle: {
              areaColor: '#1A243F',
              borderColor: '#2D3A5F'
            },
            emphasis: {
              label: { show: true, color: '#fff' },
              itemStyle: { areaColor: '#D8B978' }
            },
            data: [
              { name: 'United States', value: 8500 },
              { name: 'United Kingdom', value: 4200 },
              { name: 'Germany', value: 3100 },
              { name: 'Saudi Arabia', value: 6800 },
              { name: 'United Arab Emirates', value: 7200 },
              { name: 'Egypt', value: 2400 },
              { name: 'Australia', value: 1800 },
              { name: 'India', value: 4500 }
            ]
          }
        ]
      };
      this.mapChartInst.hideLoading();
      this.mapChartInst.setOption(option);
    } catch (e) {
      console.error('Failed to load map data', e);
      this.mapChartInst.hideLoading();
    }
  }

  private initSentimentChart() {
    if (!this.sentimentChartRef?.nativeElement) return;
    this.sentimentChartInst = echarts.init(this.sentimentChartRef.nativeElement);
    
    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      textStyle: { fontFamily: 'Inter, sans-serif' },
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15, 20, 30, 0.95)',
        borderColor: 'rgba(91, 124, 255, 0.3)',
        textStyle: { color: '#F8FAFC' },
      },
      radar: {
        indicator: [
          { name: 'Innovation', max: 100 },
          { name: 'Trust', max: 100 },
          { name: 'Support', max: 100 },
          { name: 'Value', max: 100 },
          { name: 'Quality', max: 100 },
          { name: 'Ethics', max: 100 }
        ],
        splitNumber: 4,
        axisName: { color: '#94A3B8' },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
        splitArea: { show: false },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } }
      },
      series: [
        {
          name: 'Sentiment',
          type: 'radar',
          data: [
            {
              value: this.chartData[this.activeQuarter].sentiment,
              name: 'Brand Score',
              itemStyle: { color: '#5B7CFF' },
              areaStyle: { color: 'rgba(91, 124, 255, 0.3)' }
            }
          ]
        }
      ]
    };
    this.sentimentChartInst.setOption(option);
  }

  private initScatterChart() {
    if (!this.scatterChartRef?.nativeElement) return;
    this.scatterChartInst = echarts.init(this.scatterChartRef.nativeElement);
    
    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      textStyle: { fontFamily: 'Inter, sans-serif' },
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          return `${params.data[2]}<br/>Cost per Lead: $${params.data[0]}<br/>Conversion: ${params.data[1]}%`;
        },
        backgroundColor: 'rgba(15, 20, 30, 0.95)',
        borderColor: 'rgba(91, 124, 255, 0.3)',
        textStyle: { color: '#F8FAFC' },
      },
      grid: { left: '5%', right: '5%', bottom: '10%', top: '10%', containLabel: true },
      xAxis: {
        type: 'value',
        name: 'Cost Per Lead ($)',
        nameTextStyle: { color: '#94A3B8' },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)', type: 'dashed' } },
        axisLabel: { color: '#94A3B8' }
      },
      yAxis: {
        type: 'value',
        name: 'Conversion Rate (%)',
        nameTextStyle: { color: '#94A3B8' },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)', type: 'dashed' } },
        axisLabel: { color: '#94A3B8' }
      },
      series: [
        {
          name: 'Campaigns',
          type: 'scatter',
          symbolSize: (data: any) => data[3] / 2, // Map to bubble size
          itemStyle: {
            color: new echarts.graphic.RadialGradient(0.4, 0.3, 1, [
              { offset: 0, color: '#5B7CFF' },
              { offset: 1, color: '#2B4B8F' }
            ]),
            shadowBlur: 10,
            shadowColor: 'rgba(91, 124, 255, 0.5)'
          },
          data: this.chartData[this.activeQuarter].scatter
        }
      ]
    };
    this.scatterChartInst.setOption(option);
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
}
