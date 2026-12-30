import { Component, HostListener, signal, computed, effect } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <!-- Global Scroll Progress Bar -->
    <div class="scroll-progress-bar" [style.width.%]="scrollProgress()"></div>

    <!-- Global Custom Cursor -->
    <div class="custom-cursor" 
         [style.left.px]="mouseX()" 
         [style.top.px]="mouseY()"
         [class.cursor-hover]="isHovering()">
      <div class="cursor-dot"></div>
      <div class="cursor-ring"></div>
    </div>

    <router-outlet />
  `,
  styles: [`
    /* Scroll Progress */
    .scroll-progress-bar {
      position: fixed;
      top: 0;
      left: 0;
      height: 3px;
      background: var(--gold);
      z-index: 99999;
      transition: width 0.1s ease-out;
      box-shadow: 0 0 10px var(--gold);
    }

    /* Custom Cursor */
    .custom-cursor {
      position: fixed;
      pointer-events: none;
      z-index: 100000;
      display: flex;
      align-items: center;
      justify-content: center;
      transform: translate(-50%, -50%);
      transition: transform 0.1s ease-out;
    }
    
    .cursor-dot {
      width: 6px;
      height: 6px;
      background: var(--gold);
      border-radius: 50%;
      position: absolute;
    }
    
    .cursor-ring {
      width: 30px;
      height: 30px;
      border: 1px solid rgba(216, 185, 120, 0.5);
      border-radius: 50%;
      position: absolute;
      transition: all 0.2s ease-out;
    }

    .custom-cursor.cursor-hover .cursor-ring {
      width: 50px;
      height: 50px;
      background: rgba(216, 185, 120, 0.1);
      border-color: var(--gold);
    }
    .custom-cursor.cursor-hover .cursor-dot {
      transform: scale(0);
    }
  `]
})
export class App {
  scrollProgress = signal(0);
  mouseX = signal(-100);
  mouseY = signal(-100);
  isHovering = signal(false);

  @HostListener('window:scroll')
  onScroll() {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    this.scrollProgress.set((winScroll / height) * 100);
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(e: MouseEvent) {
    this.mouseX.set(e.clientX);
    this.mouseY.set(e.clientY);
    
    // Check if hovering over clickable element
    const target = e.target as HTMLElement;
    const isClickable = target.closest('a, button, input, select, textarea, .interactive, .swiper-button-next, .swiper-button-prev, .filter-btn, .p-channel, .matrix-cell');
    this.isHovering.set(!!isClickable);
  }
}
