import {provideZoneChangeDetection} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {AppComponent} from './app/app.component';
import {Logger} from './utils/Logger';

bootstrapApplication(AppComponent, {
    providers: [provideZoneChangeDetection({eventCoalescing: true})],
}).catch((err) => Logger.error(err));
