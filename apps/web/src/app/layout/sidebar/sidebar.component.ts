import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import { SidebarStateService } from '../sidebar-state.service';
import { AuthService } from '../../features/auth/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, ButtonModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent implements OnInit {
  readonly sidebarState = inject(SidebarStateService);
  readonly authServices = inject(AuthService);
  readonly route = inject(Router);

  readonly currentUser = this.authServices.currentUser;

  ngOnInit(): void {
    console.log(this.currentUser());
  }

  close(): void {
    this.sidebarState.closeMobile();
  }

  logout() {
    this.authServices.logout();
    this.route.navigate(['/login']);
  }
}
