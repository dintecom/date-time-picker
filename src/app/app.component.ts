import { Component, signal } from '@angular/core';
import { BasicUsageComponent } from './demos/basic-usage.component';
import { RangeSelectionComponent } from './demos/range-selection.component';
import { InlinePickerComponent } from './demos/inline-picker.component';
import { AdvancedConfigComponent } from './demos/advanced-config.component';
import { EventsCallbacksComponent } from './demos/events-callbacks.component';
import { PickerModesComponent } from './demos/picker-modes.component';
import { CustomOptionsComponent } from './demos/custom-options.component';
import { DialogConfigComponent } from './demos/dialog-config.component';
import { LocalizationComponent } from './demos/localization.component';
import { AdaptersComponent } from './demos/adapters.component';
import { LazyLocaleProvidersComponent } from './demos/lazy-locale-providers.component';
import { AutoSelectComponent } from './demos/auto-select.component';

type DemoTab = 'basic' | 'range' | 'inline' | 'advanced' | 'events' | 'modes' | 'options' | 'dialog' | 'localization' | 'adapters' | 'lazy-providers' | 'auto-select';

interface Demo {
  id: DemoTab;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-root',
  imports: [
    BasicUsageComponent,
    RangeSelectionComponent,
    InlinePickerComponent,
    AdvancedConfigComponent,
    EventsCallbacksComponent,
    PickerModesComponent,
    CustomOptionsComponent,
    DialogConfigComponent,
    LocalizationComponent,
    AdaptersComponent,
    LazyLocaleProvidersComponent,
    AutoSelectComponent
  ],
  template: `
    <div class="app-container">
      <!-- Header -->
      <header class="app-header">
        <div class="header-content">
          <div class="logo">
            <span class="logo-icon">🦉</span>
            <span class="logo-text">Owl DateTime Picker</span>
          </div>
          <div class="header-subtitle">
            Comprehensive Examples & Documentation
          </div>
        </div>
      </header>

      <!-- Navigation -->
      <nav class="demo-nav">
        <div class="nav-content">
          @for (demo of demos; track demo.id) {
            <button
              class="nav-item"
              [class.active]="currentDemo() === demo.id"
              (click)="currentDemo.set(demo.id)">
              <span class="nav-icon">{{ demo.icon }}</span>
              <span class="nav-label">{{ demo.label }}</span>
              @if (currentDemo() === demo.id) {
                <span class="nav-indicator"></span>
              }
            </button>
          }
        </div>
      </nav>

      <!-- Main Content -->
      <main class="main-content">
        @switch (currentDemo()) {
          @case ('basic') {
            @defer (on immediate) {
              <app-basic-usage />
            }
          }
          @case ('range') {
            @defer (on immediate) {
              <app-range-selection />
            }
          }
          @case ('inline') {
            @defer (on immediate) {
              <app-inline-picker />
            }
          }
          @case ('advanced') {
            @defer (on immediate) {
              <app-advanced-config />
            }
          }
          @case ('events') {
            @defer (on immediate) {
              <app-events-callbacks />
            }
          }
          @case ('modes') {
            @defer (on immediate) {
              <app-picker-modes />
            }
          }
          @case ('options') {
            @defer (on immediate) {
              <app-custom-options />
            }
          }
          @case ('dialog') {
            @defer (on immediate) {
              <app-dialog-config />
            }
          }
          @case ('localization') {
            @defer (on immediate) {
              <app-localization />
            }
          }
          @case ('adapters') {
            @defer (on immediate) {
              <app-adapters />
            }
          }
          @case ('lazy-providers') {
            @defer (on immediate) {
              <app-lazy-locale-providers />
            }
          }
          @case ('auto-select') {
            @defer (on immediate) {
              <app-auto-select />
            }
          }
        }
      </main>

      <!-- Footer -->
      <footer class="app-footer">
        <div class="footer-content">
          <div class="footer-links">
            <a href="https://github.com/dintecom/date-time-picker" target="_blank">
              📦 GitHub
            </a>
            <a href="https://www.npmjs.com/package/@dintecom/ngx-datetime-picker" target="_blank">
              📚 NPM
            </a>
            <a href="https://github.com/dintecom/date-time-picker/issues" target="_blank">
              🐛 Issues
            </a>
          </div>
          <div class="footer-info">
            Built with ❤️ using Angular • Provider-based architecture
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .app-container {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .app-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 2rem 1rem;
      box-shadow: 0 4px 20px rgba(0,0,0,0.2);
    }

    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      text-align: center;
    }

    .logo {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      margin-bottom: 0.5rem;
    }

    .logo-icon {
      font-size: 3rem;
    }

    .logo-text {
      font-size: 2.5rem;
      font-weight: bold;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
    }

    .header-subtitle {
      font-size: 1.2rem;
      opacity: 0.9;
    }

    .demo-nav {
      background: white;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .nav-content {
      display: flex;
      overflow-x: auto;
      scrollbar-width: thin;
    }

    .nav-content::-webkit-scrollbar {
      height: 4px;
    }

    .nav-content::-webkit-scrollbar-track {
      background: #f1f1f1;
    }

    .nav-content::-webkit-scrollbar-thumb {
      background: #888;
      border-radius: 2px;
    }

    .nav-item {
      position: relative;
      flex: 1 1 0;
      min-width: max-content;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
      padding: 1rem 0.5rem;
      background: transparent;
      border: none;
      cursor: pointer;
      transition: all 0.3s ease;
      color: #666;
      white-space: nowrap;
    }

    .nav-item:hover {
      background: #f5f5f5;
      color: #667eea;
    }

    .nav-item.active {
      background: #eceffd;
      color: #4f5bd5;
    }

    .nav-icon {
      font-size: 1.5rem;
    }

    .nav-label {
      font-size: 0.9rem;
    }

    .nav-indicator {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
      border-radius: 3px 3px 0 0;
    }

    .main-content {
      flex: 1;
      background: white;
      min-height: 600px;
    }

    .app-footer {
      background: #2c3e50;
      color: white;
      padding: 2rem 1rem;
      margin-top: auto;
    }

    .footer-content {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
    }

    .footer-links {
      display: flex;
      gap: 2rem;
    }

    .footer-links a {
      color: white;
      text-decoration: none;
      transition: opacity 0.2s;
    }

    .footer-links a:hover {
      opacity: 0.8;
    }

    .footer-info {
      font-size: 0.9rem;
      opacity: 0.8;
    }

    @media (max-width: 768px) {
      .logo-text {
        font-size: 1.8rem;
      }

      .header-subtitle {
        font-size: 1rem;
      }

      .nav-item {
        padding: 0.75rem 1rem;
      }

      .nav-icon {
        font-size: 1.25rem;
      }

      .nav-label {
        font-size: 0.8rem;
      }

      .footer-links {
        flex-direction: column;
        gap: 0.5rem;
        text-align: center;
      }
    }
  `]
})
export class AppComponent {
  currentDemo = signal<DemoTab>('basic');

  demos: Demo[] = [
    {
      id: 'basic',
      label: 'Basic Usage',
      icon: '📅'
    },
    {
      id: 'range',
      label: 'Range Selection',
      icon: '📊'
    },
    {
      id: 'inline',
      label: 'Inline Picker',
      icon: '📌'
    },
    {
      id: 'advanced',
      label: 'Advanced Config',
      icon: '⚙️'
    },
    {
      id: 'events',
      label: 'Events',
      icon: '📡'
    },
    {
      id: 'modes',
      label: 'Picker Modes',
      icon: '🎈'
    },
    {
      id: 'options',
      label: 'Custom Options',
      icon: '🎨'
    },
    {
      id: 'dialog',
      label: 'Dialog Config',
      icon: '💬'
    },
    {
      id: 'localization',
      label: 'Localization',
      icon: '🌍'
    },
    {
      id: 'adapters',
      label: 'Date Adapters',
      icon: '🔄'
    },
    {
      id: 'lazy-providers',
      label: 'Lazy Providers',
      icon: '⚡'
    },
    {
      id: 'auto-select',
      label: 'Auto-Select',
      icon: '⚡'
    }
  ];

}
