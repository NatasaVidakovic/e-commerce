import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { FooterComponent } from '../footer/footer.component';
import { NanaLogoComponent } from '../../shared/components/nana-logo/nana-logo.component';

@Component({
  selector: 'app-nana-footer',
  imports: [RouterLink, TranslatePipe, NanaLogoComponent],
  templateUrl: './nana-footer.component.html',
  styleUrl: './nana-footer.component.scss',
})
export class NanaFooterComponent extends FooterComponent {}
