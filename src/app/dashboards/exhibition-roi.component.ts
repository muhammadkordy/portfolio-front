import { Component, AfterViewInit, OnDestroy, ElementRef, ViewChildren, QueryList, Inject, PLATFORM_ID, HostListener, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import * as echarts from 'echarts';
import { LanguageService } from '../core/language.service';

@Component({
  selector: 'app-exhibition-roi',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './exhibition-roi.component.html',
  styleUrls: ['./exhibition-roi.component.css']
})
export class ExhibitionRoiComponent implements AfterViewInit, OnDestroy {
  lang = inject(LanguageService);
  @ViewChildren('overviewChart') overviewChartElements!: QueryList<ElementRef>;
  @ViewChildren('socialChart') socialChartElements!: QueryList<ElementRef>;
  
  private chartInstances: echarts.ECharts[] = [];
  currentTab = 'overview'; // 'overview', 'social', 'reports'
  currentYear = new Date().getFullYear();

  kpis = [
    { label: 'Total Exhibition Spend', labelAr: 'إجمالي إنفاق المعارض', value: '$1.2M', trend: '+5%', status: 'warning', tooltip: 'Total budget allocated across all global exhibitions', tooltipAr: 'إجمالي الميزانية المخصصة عبر جميع المعارض العالمية' },
    { label: 'Total Leads Generated', labelAr: 'إجمالي العملاء المحتملين', value: '4,850', trend: '+12%', status: 'success', tooltip: 'Total Marketing Qualified Leads (MQLs) scanned', tooltipAr: 'إجمالي العملاء المحتملين المؤهلين تسويقياً (MQLs)' },
    { label: 'Cost Per Lead (CPL)', labelAr: 'تكلفة العميل (CPL)', value: '$247', trend: '-8%', status: 'success', tooltip: 'Calculated as Total Spend / Total Leads Generated', tooltipAr: 'تُحسب كإجمالي الإنفاق / إجمالي العملاء المحتملين' },
    { label: 'Global ROI', labelAr: 'العائد العالمي على الاستثمار', value: '315%', trend: '+22%', status: 'success', tooltip: 'Return on Investment based on attributed closed-won revenue', tooltipAr: 'العائد على الاستثمار بناءً على الإيرادات المغلقة والمحققة' },
    { label: 'Lead to Opportunity Rate', labelAr: 'معدل تحويل العملاء لفرص', value: '18.4%', trend: '+3.2%', status: 'success', tooltip: 'Percentage of leads qualified as active opportunities', tooltipAr: 'نسبة العملاء المحتملين المؤهلين كفرص مبيعات نشطة' },
    { label: 'Attributed Revenue', labelAr: 'الإيرادات الناتجة عن المعارض', value: '$3.78M', trend: '+15%', status: 'success', tooltip: 'Revenue directly attributed to exhibition leads', tooltipAr: 'الإيرادات المنسوبة مباشرة لعملاء المعارض' },
  ];

  socialKpis = [
    { label: 'Total Impressions', labelAr: 'إجمالي الانطباعات', value: '14.2M', trend: '+18%', status: 'success', tooltip: 'Total views across LinkedIn, X, and Instagram', tooltipAr: 'إجمالي المشاهدات عبر لينكد إن وإكس وإنستجرام' },
    { label: 'Engagement Rate', labelAr: 'معدل التفاعل', value: '4.8%', trend: '+1.2%', status: 'success', tooltip: 'Total Interactions / Total Impressions', tooltipAr: 'إجمالي التفاعلات / إجمالي الانطباعات' },
    { label: 'Link Clicks', labelAr: 'النقرات على الروابط', value: '84K', trend: '+5%', status: 'success', tooltip: 'Total traffic driven to landing pages', tooltipAr: 'إجمالي الزيارات الموجهة إلى الصفحات المقصودة' },
    { label: 'Audience Growth', labelAr: 'نمو الجمهور', value: '+12.5K', trend: '+2%', status: 'warning', tooltip: 'Net new followers acquired', tooltipAr: 'صافي المتابعين الجدد' },
    { label: 'Click-Through Rate (CTR)', labelAr: 'معدل النقر إلى الظهور', value: '1.92%', trend: '+0.35%', status: 'success', tooltip: 'Clicks divided by impressions', tooltipAr: 'عدد النقرات مقسوماً على عدد الانطباعات' },
    { label: 'Cost Per Mille (CPM)', labelAr: 'التكلفة لكل ألف ظهور', value: '$18.50', trend: '-12%', status: 'success', tooltip: 'Cost per 1,000 views of sponsored content', tooltipAr: 'التكلفة لكل ألف مشاهدة للمحتوى الممول' },
  ];

  events = [
    { name: 'Gitex Global', nameAr: 'جيتكس جلوبال', spend: 350000, revenue: 1400000, leads: 1200 },
    { name: 'Leap KSA', nameAr: 'ليب السعودية', spend: 400000, revenue: 1800000, leads: 1800 },
    { name: 'Arab Health', nameAr: 'الصحة العربية', spend: 200000, revenue: 650000, leads: 850 },
    { name: 'Web Summit', nameAr: 'قمة الويب', spend: 150000, revenue: 400000, leads: 600 },
    { name: 'Seamless', nameAr: 'سيملس', spend: 100000, revenue: 250000, leads: 400 },
  ];

  constructor(@Inject(PLATFORM_ID) private platformId: Object, private cdr: ChangeDetectorRef) {}

  aiExplanationActive = false;
  aiCurrentLanguage: 'en' | 'ar' = 'en';
  aiTypingTimeout: any;
  chatMessages: { role: string, content: string, actions?: string[] }[] = [];
  isTyping = false;

  private explanations = {
    en: `Analyzing Exhibition ROI Data...

Key Strategic Insights:

1. Exceptional ROI Growth:
The Global ROI has reached an incredible 315%, marking a 22% increase year-over-year. This confirms the effectiveness of targeted spending.

2. Cost Per Lead Optimization:
Despite a 5% increase in total spend ($1.2M), the Cost Per Lead (CPL) decreased by 8% to $247. The lead generation engine is operating highly efficiently.

3. Top Performing Events:
Leap KSA and Gitex Global emerged as the top ROI drivers. Budget reallocation toward these high-performing tech summits has been highly successful.

Conclusion:
The FY25 trade program is overperforming. Continue scaling investments in tier-1 technology summits while minimizing spend on underperforming collateral.`,

    ar: `جاري المعالجة والتحليل الدقيق لبيانات العائد على الاستثمار للمعارض...

الرؤى الاستراتيجية المتقدمة:

١. نمو استثنائي في العائد الاستثماري (ROI):
حقق العائد العالمي على الاستثمار قفزة نوعية ليصل إلى ٣١٥٪، مسجلاً نمواً بنسبة ٢٢٪ على أساس سنوي. يؤكد هذا المؤشر الدقة العالية في توجيه الإنفاق الاستراتيجي.

٢. الكفاءة التشغيلية وتكلفة الاستحواذ:
رغم الزيادة البالغة ٥٪ في إجمالي الإنفاق (١.٢ مليون دولار)، نجحنا في خفض تكلفة العميل المحتمل (CPL) بنسبة ٨٪ لتستقر عند ٢٤٧ دولاراً، مما يعكس كفاءة عالية في محركات توليد الفرص البيعية.

٣. قمة الأداء والفعاليات المحورية:
تصدرت قمة "ليب KSA" ومعرض "جيتكس جلوبال" المشهد كأقوى المحركات الربحية. لقد أثبتت استراتيجية إعادة توجيه الميزانية نحو هذه القمم التقنية الرائدة نجاحاً منقطع النظير.

الخلاصة الاستراتيجية:
يتجاوز برنامج الفعاليات التجارية للسنة المالية ٢٠٢٥ كافة التوقعات المستهدفة. نوصي بمواصلة تكثيف الاستثمارات في القمم التقنية من الفئة الأولى (Tier-1)، مع الاستمرار في تحجيم الإنفاق على الأصول التسويقية ذات الأداء المنخفض.`
  };

  explainReport(lang: 'en' | 'ar' = 'en') {
    this.aiExplanationActive = true;
    this.aiCurrentLanguage = lang;
    this.chatMessages = [];
    this.isTyping = false;
    if (this.aiTypingTimeout) clearTimeout(this.aiTypingTimeout);

    setTimeout(() => {
      this.chatMessages.push({
        role: 'user', 
        content: lang === 'ar' ? 'قم بتحليل أحدث بيانات عائد الاستثمار للمعارض وإنشاء ملخص تنفيذي.' : 'Analyze the latest exhibition ROI data and generate an executive summary.'
      });
      this.cdr.detectChanges();
      
      setTimeout(() => {
        const aiMsg = { role: 'ai', content: '' };
        this.chatMessages.push(aiMsg);
        this.isTyping = true;
        this.cdr.detectChanges();
        
        let textToType = this.explanations[lang];
        if (lang === 'en') {
          textToType += `\n\n---\n*For more detailed insights or to discuss your specific business needs, please contact me directly at muhammadkordy98@gmail.com.*\n\n**Suggested Question:** "Can you elaborate on how we can improve the CPL further?"`;
        } else {
          textToType += `\n\n---\n*للحصول على رؤى أكثر تفصيلاً أو لمناقشة احتياجات عملك المحددة، يُرجى التواصل معي مباشرة على muhammadkordy98@gmail.com.*\n\n**سؤال مقترح:** "هل يمكنك توضيح كيف يمكننا تحسين تكلفة الاستحواذ بشكل أكبر؟"`;
        }
        this.startTyping(textToType, aiMsg);
      }, 600);
    }, 100);
  }

  setAiLanguage(lang: 'en' | 'ar') {
    this.explainReport(lang);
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

  ngAfterViewInit() {
    if (typeof window !== 'undefined') {
      setTimeout(() => this.initOverviewCharts(), 500);
    }
  }

  setTab(tab: string) {
    this.currentTab = tab;
    if (typeof window !== 'undefined') {
      this.clearCharts();
      if (tab === 'overview') {
        setTimeout(() => this.initOverviewCharts(), 500);
      } else if (tab === 'social') {
        setTimeout(() => this.initSocialCharts(), 500);
      }
    }
  }

  @HostListener('window:resize')
  onResize() {
    this.chartInstances.forEach(chart => chart.resize());
  }

  private clearCharts() {
    this.chartInstances.forEach(chart => chart.dispose());
    this.chartInstances = [];
  }

  private initOverviewCharts() {
    const els = this.overviewChartElements.toArray();
    if (els.length >= 3) {
      this.initRoiChart(els[0].nativeElement);
      this.initBudgetChart(els[1].nativeElement);
      this.initFunnelChart(els[2].nativeElement);
    }
  }

  private initSocialCharts() {
    const els = this.socialChartElements.toArray();
    if (els.length >= 2) {
      this.initSocialPlatformChart(els[0].nativeElement);
      this.initEngagementChart(els[1].nativeElement);
    }
  }

  private initRoiChart(el: HTMLElement) {
    const chart = echarts.init(el);
    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { textStyle: { color: '#a3a3a3' }, bottom: 0 },
      grid: { left: '8%', right: '4%', bottom: '15%', top: '10%', containLabel: true },
      xAxis: {
        type: 'category',
        data: this.events.map(e => this.lang.isArabic ? e.nameAr : e.name),
        axisLine: { lineStyle: { color: '#333' } },
        axisLabel: { color: '#a3a3a3', interval: 0, rotate: 0 }
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        splitLine: { lineStyle: { color: '#222', type: 'dashed' } },
        axisLabel: { color: '#a3a3a3', formatter: (val: number) => '$' + (val / 1000) + 'k' }
      },
      series: [
        {
          name: this.lang.isArabic ? 'الإنفاق' : 'Spend',
          type: 'bar',
          data: this.events.map(e => e.spend),
          itemStyle: { color: '#1f2937', borderRadius: [4, 4, 0, 0] }
        },
        {
          name: this.lang.isArabic ? 'الإيرادات المحققة' : 'Attributed Revenue',
          type: 'bar',
          data: this.events.map(e => e.revenue),
          itemStyle: { color: '#D8B978', borderRadius: [4, 4, 0, 0] }
        }
      ]
    };
    chart.setOption(option);
    this.chartInstances.push(chart);
  }

  private initFunnelChart(el: HTMLElement) {
    const chart = echarts.init(el);
    const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
    const monthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس'];
    
    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      tooltip: { 
        trigger: 'axis',
        backgroundColor: 'rgba(15, 15, 15, 0.9)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        textStyle: { color: '#fff' },
        axisPointer: {
          type: 'line',
          lineStyle: { color: 'rgba(255, 255, 255, 0.2)' }
        }
      },
      grid: { left: '5%', right: '5%', bottom: '15%', top: '10%', containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: this.lang.isArabic ? monthsAr : monthsEn,
        axisLine: { lineStyle: { color: '#333' } },
        axisLabel: { color: '#a3a3a3' }
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        splitLine: { lineStyle: { color: '#222', type: 'dashed' } },
        axisLabel: { color: '#a3a3a3' }
      },
      series: [
        {
          name: this.lang.isArabic ? 'العملاء بمرور الوقت' : 'Leads over Time',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          showSymbol: false,
          symbolSize: 8,
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(91, 124, 255, 0.5)' },
              { offset: 1, color: 'rgba(91, 124, 255, 0.01)' }
            ])
          },
          lineStyle: { width: 3, color: '#5B7CFF' },
          itemStyle: { color: '#5B7CFF', borderColor: '#fff', borderWidth: 2 },
          data: [120, 200, 150, 800, 700, 1100, 1300, 1800]
        }
      ]
    };
    chart.setOption(option);
    this.chartInstances.push(chart);
  }

  private initBudgetChart(el: HTMLElement) {
    const chart = echarts.init(el);
    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      tooltip: { trigger: 'item' },
      legend: { top: '5%', left: 'center', textStyle: { color: '#a3a3a3' } },
      series: [
        {
          name: this.lang.isArabic ? 'توزيع الميزانية' : 'Budget Allocation',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#000',
            borderWidth: 2
          },
          label: { show: false, position: 'center' },
          emphasis: {
            label: { show: true, fontSize: '20', fontWeight: 'bold', color: '#fff' }
          },
          labelLine: { show: false },
          data: [
            { value: 40, name: this.lang.isArabic ? 'المساحة والبناء' : 'Space & Build', itemStyle: { color: '#5B7CFF' } },
            { value: 25, name: this.lang.isArabic ? 'الرعايات' : 'Sponsorships', itemStyle: { color: '#D8B978' } },
            { value: 20, name: this.lang.isArabic ? 'السفر والمصروفات' : 'Travel & T&E', itemStyle: { color: '#1f2937' } },
            { value: 15, name: this.lang.isArabic ? 'الضمانات' : 'Collateral', itemStyle: { color: '#374151' } }
          ]
        }
      ]
    };
    chart.setOption(option);
    this.chartInstances.push(chart);
  }

  private initSocialPlatformChart(el: HTMLElement) {
    const chart = echarts.init(el);
    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: { show: false },
      series: [
        {
          name: this.lang.isArabic ? 'الانطباعات حسب المنصة' : 'Impressions by Platform',
          type: 'pie',
          radius: ['45%', '75%'],
          center: ['50%', '50%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 8,
            borderColor: '#07090F',
            borderWidth: 4
          },
          label: {
            show: true,
            formatter: '{b}\\n{d}%',
            color: '#a3a3a3',
            fontSize: 13,
            fontWeight: 600,
            textBorderWidth: 0, 
            textShadowBlur: 0,
            lineHeight: 18
          },
          labelLine: {
            show: true,
            lineStyle: { color: '#333' },
            length: 15,
            length2: 20
          },
          data: [
            { value: 8500000, name: 'LinkedIn', itemStyle: { color: '#5B7CFF' } },
            { value: 4200000, name: 'Instagram', itemStyle: { color: '#D8B978' } },
            { value: 1500000, name: 'X (Twitter)', itemStyle: { color: '#4B5563' } },
          ],
          emphasis: {
            itemStyle: {
              shadowBlur: 20,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.8)'
            }
          }
        }
      ]
    };
    chart.setOption(option);
    this.chartInstances.push(chart);
  }

  private initEngagementChart(el: HTMLElement) {
    const chart = echarts.init(el);
    const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
    const monthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس'];

    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      tooltip: { 
        trigger: 'axis',
        backgroundColor: 'rgba(15, 15, 15, 0.9)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        textStyle: { color: '#fff' },
        axisPointer: {
          type: 'line',
          lineStyle: { color: 'rgba(255, 255, 255, 0.2)' }
        }
      },
      legend: { textStyle: { color: '#a3a3a3' }, bottom: 0 },
      grid: { left: '5%', right: '5%', bottom: '15%', top: '10%', containLabel: true },
      xAxis: {
        type: 'category',
        data: this.lang.isArabic ? monthsAr : monthsEn,
        axisLine: { lineStyle: { color: '#333' } },
        axisLabel: { color: '#a3a3a3' }
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        splitLine: { lineStyle: { color: '#222', type: 'dashed' } },
        axisLabel: { color: '#a3a3a3', formatter: '{value}%' }
      },
      series: [
        {
          name: this.lang.isArabic ? 'معدل التفاعل' : 'Engagement Rate',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          showSymbol: false,
          symbolSize: 8,
          data: [3.2, 3.5, 4.1, 4.8, 5.2, 4.9, 5.5, 6.1],
          lineStyle: { width: 4, color: '#D8B978' },
          itemStyle: { color: '#D8B978', borderColor: '#fff', borderWidth: 2 }
        }
      ]
    };
    chart.setOption(option);
    this.chartInstances.push(chart);
  }

  async exportReport(format: 'pdf' | 'html') {
    if (format === 'pdf') {
      window.print();
    } else if (format === 'html') {
      const dashboardElement = document.querySelector('.dashboard-wrapper') as HTMLElement;
      if (!dashboardElement) return;
      
      const clone = dashboardElement.cloneNode(true) as HTMLElement;
      
      let cssText = '';
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          if (sheet.href && sheet.href.startsWith(window.location.origin)) {
            const res = await fetch(sheet.href);
            cssText += await res.text() + '\n';
          } else {
            Array.from(sheet.cssRules).forEach(rule => {
              cssText += rule.cssText + '\n';
            });
          }
        } catch(e) {}
      }
      
      document.head.querySelectorAll('style').forEach(style => {
        cssText += style.innerHTML + '\n';
      });

      const originalChartContainers = Array.from(dashboardElement.querySelectorAll('[_echarts_instance_]'));
      const clonedChartContainers = Array.from(clone.querySelectorAll('[_echarts_instance_]'));
      
      for (let i = 0; i < originalChartContainers.length; i++) {
        const chart = echarts.getInstanceByDom(originalChartContainers[i] as HTMLElement);
        if (chart) {
          const base64Url = chart.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: 'transparent' });
          const img = document.createElement('img');
          img.src = base64Url;
          img.style.width = '100%';
          img.style.height = '100%';
          img.style.objectFit = 'contain';
          img.style.display = 'block';
          
          clonedChartContainers[i].innerHTML = '';
          clonedChartContainers[i].appendChild(img);
        }
      }

      const logo = clone.querySelector('.brand-logo');
      if (logo && logo instanceof HTMLImageElement) {
        try {
          const res = await fetch(logo.src);
          const blob = await res.blob();
          const reader = new FileReader();
          const base64data = await new Promise<string>((resolve) => {
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(blob);
          });
          logo.src = base64data;
        } catch(e) {
          logo.src = window.location.origin + '/assets/mk-logo.png';
        }
      }

      const reportsBtn = clone.querySelector('button[title="Published Reports"]');
      if (reportsBtn && reportsBtn.parentNode) {
        const reportsLink = document.createElement('a');
        reportsLink.href = window.location.origin + '/#reports';
        reportsLink.className = reportsBtn.className;
        reportsLink.title = 'View Live Reports';
        reportsLink.innerHTML = reportsBtn.innerHTML;
        reportsBtn.parentNode.replaceChild(reportsLink, reportsBtn);
      }

      const exportBtn = clone.querySelector('.tooltip-container') as HTMLElement;
      if (exportBtn) exportBtn.style.display = 'none';

      const htmlContent = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Exhibition ROI Dashboard Export</title>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
          <style>
            ${cssText}
            body, html {
              background-color: #07090F;
              color: #e5e5e5;
              font-family: 'Inter', -apple-system, sans-serif;
              margin: 0;
              padding: 0;
              min-height: 100vh;
            }
          </style>
        </head>
        <body>
          ${clone.outerHTML}
        </body>
        </html>
      `;

      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Exhibition_ROI_Dashboard.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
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

  ngOnDestroy() {
    this.clearCharts();
  }
}
