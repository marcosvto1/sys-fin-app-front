import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Session } from '../../utils/session';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss']
})
export class MenuComponent {
  theme: 'light' | 'dark' = 'dark';

  constructor(
    private readonly router: Router
  ) {
    this.theme = (localStorage.getItem('sysfin-theme') as 'light' | 'dark') || 'dark';
    this.applyTheme(this.theme);
  }

  toggleTheme() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('sysfin-theme', this.theme);
    this.applyTheme(this.theme);
  }

  applyTheme(theme: 'light' | 'dark') {
    document.documentElement.setAttribute('data-theme', theme);
  }

  logout() {
    Session.clear();
    this.router.navigate(['/'])
  }
}
