import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'front';

  ngOnInit() {
    const savedTheme = localStorage.getItem('sysfin-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
  }
}
