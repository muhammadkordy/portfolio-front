import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnChanges,
  OnDestroy,
  afterNextRender,
  inject,
  input,
  output,
} from '@angular/core';
import {
  GlassEngine,
  GlassTuning,
  LOOKS,
  LiveState,
  Look,
  Settings,
  loadLogo,
  startEngine,
} from './glass-reveal.engine';

/**
 * Liquid-glass logo reveal: the logo lingers big behind a clear glass tile that bends it into
 * colour at the rim, then the glass lets go and leaves the mark.
 * Browser only (WebGL2). Emits `unsupported` when WebGL2 is missing so the host can show a fallback.
 */
@Component({
  selector: 'app-glass-reveal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ``,
  host: {
    role: 'img',
    '[attr.aria-label]': 'label()',
    '[style.background-color]': 'settings().background',
    '(click)': 'replay()',
  },
  styles: [`
    :host { position: relative; display: block; isolation: isolate; overflow: hidden; user-select: none; }
  `],
})
export class GlassRevealComponent implements OnChanges, OnDestroy {
  /** SVG markup or an image URL */
  logo = input.required<string>();
  look = input<Look>('dark');
  background = input<string | undefined>(undefined);
  logoColor = input<string | undefined>(undefined);
  plateColor = input<string | undefined>(undefined);
  iconPlate = input<boolean | undefined>(undefined);
  keepPlate = input<boolean | undefined>(undefined);
  originalColors = input<boolean | undefined>(undefined);
  tileSize = input<number | undefined>(undefined);
  logoScale = input<number | undefined>(undefined);
  finalScale = input<number | undefined>(undefined);
  loop = input(false);
  speed = input(1);
  tuning = input<Partial<GlassTuning>>({});
  label = input('Logo');

  unsupported = output<void>();
  /** The reveal has played to the end (not emitted while looping) */
  finished = output<void>();

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private engine: GlassEngine | null = null;
  private live: { current: LiveState } = { current: { settings: LOOKS.dark, loop: false, speed: 1 } };
  private destroyed = false;

  settings(): Settings {
    const own: Partial<Settings> = {
      background: this.background(),
      logoColor: this.logoColor(),
      plateColor: this.plateColor(),
      iconPlate: this.iconPlate(),
      keepPlate: this.keepPlate(),
      originalColors: this.originalColors(),
      tileSize: this.tileSize(),
      logoScale: this.logoScale(),
      finalScale: this.finalScale(),
    };
    const set = Object.fromEntries(Object.entries(own).filter(([, v]) => v !== undefined));
    return { ...LOOKS[this.look()], ...set, ...this.tuning() } as Settings;
  }

  constructor() {
    afterNextRender(() => {
      if (this.destroyed) return;
      this.sync();
      const engine = startEngine(this.host.nativeElement as HTMLDivElement, this.live);
      if (!engine) {
        this.unsupported.emit();
        return;
      }
      this.engine = engine;
      loadLogo(this.logo()).then(
        (data) => this.engine?.setLogo(data),
        (err) => {
          console.error(err);
          this.unsupported.emit();
        },
      );
    });
  }

  ngOnChanges(): void {
    this.sync();
    this.engine?.invalidate();
  }

  replay(): void {
    this.engine?.replay();
  }

  private sync(): void {
    this.live.current = {
      settings: this.settings(),
      loop: this.loop(),
      speed: this.speed(),
      onDone: () => this.finished.emit(),
    };
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.engine?.dispose();
    this.engine = null;
  }
}
