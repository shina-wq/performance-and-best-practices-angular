import { TestBed } from '@angular/core/testing';
import { WelcomeService } from './welcome.service';

describe('WelcomeService', () => {
  let service: WelcomeService;

  beforeEach(() => {
    service = TestBed.inject(WelcomeService);
  });

  it('strips the script tag from the welcome HTML', () => {
    let message = '';
    service.message$.subscribe((value) => (message = value));

    expect(message).toContain('My Refactoring App');
    expect(message).not.toContain('<script');
  });

  it('runs the simulated request only once for many subscribers', () => {
    const log = spyOn(console, 'log');

    service.message$.subscribe();
    service.message$.subscribe();
    service.message$.subscribe();

    expect(log).toHaveBeenCalledTimes(1);
  });
});
