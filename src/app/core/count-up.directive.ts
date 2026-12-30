import { Directive, ElementRef, Input, OnInit } from '@angular/core';

@Directive({
  selector: '[appCountUp]',
  standalone: true
})
export class CountUpDirective implements OnInit {
  @Input('appCountUp') targetValue!: string;

  constructor(private el: ElementRef<HTMLElement>) {}

  ngOnInit() {
    this.el.nativeElement.innerText = '0';
    
    // We use a simple timeout to ensure it runs shortly after rendering,
    // combined with the CSS fade-in, it will look like it's counting up when visible.
    setTimeout(() => {
      this.startCounting();
    }, 800); // Wait for the scroll reveal animation to start
  }

  startCounting() {
    const target = parseInt(this.targetValue, 10);
    if (isNaN(target) || target <= 0) {
      this.el.nativeElement.innerText = this.targetValue;
      return;
    }
    
    const duration = 1500;
    const steps = 40;
    const stepTime = duration / steps;
    let current = 0;
    
    const interval = setInterval(() => {
      current += Math.ceil(target / steps);
      if (current >= target) {
        current = target;
        clearInterval(interval);
      }
      this.el.nativeElement.innerText = current.toString();
    }, stepTime);
  }
}
