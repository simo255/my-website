import { TestBed } from '@angular/core/testing';
import { LanguageService } from './language.service';

describe('LanguageService', () => {
  const storageKey = 'mb-site-lang';
  let originalDocLang: string;

  beforeEach(() => {
    originalDocLang = document.documentElement.lang;
    document.documentElement.lang = 'en';
    localStorage.removeItem(storageKey);
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
    document.documentElement.lang = originalDocLang;
  });

  it('syncs document.documentElement.lang to fr when localStorage has fr on construction', () => {
    localStorage.setItem(storageKey, 'fr');

    TestBed.configureTestingModule({});
    const service = TestBed.inject(LanguageService);
    TestBed.flushEffects();

    expect(service.lang()).toBe('fr');
    expect(document.documentElement.lang).toBe('fr');
  });

  it('defaults to en and syncs document.documentElement.lang when localStorage is empty or invalid', () => {
    localStorage.setItem(storageKey, 'de');
    document.documentElement.lang = 'fr';

    TestBed.configureTestingModule({});
    const service = TestBed.inject(LanguageService);
    TestBed.flushEffects();

    expect(service.lang()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('updates document.documentElement.lang and localStorage when setLang or toggle is called', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(LanguageService);
    TestBed.flushEffects();

    expect(document.documentElement.lang).toBe('en');

    service.setLang('fr');
    TestBed.flushEffects();
    expect(service.lang()).toBe('fr');
    expect(localStorage.getItem(storageKey)).toBe('fr');
    expect(document.documentElement.lang).toBe('fr');

    service.toggle();
    TestBed.flushEffects();
    expect(service.lang()).toBe('en');
    expect(localStorage.getItem(storageKey)).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('handles localStorage errors gracefully without throwing', () => {
    spyOn(Storage.prototype, 'getItem').and.throwError('Storage blocked');
    spyOn(Storage.prototype, 'setItem').and.throwError('Storage blocked');

    TestBed.configureTestingModule({});
    const service = TestBed.inject(LanguageService);
    TestBed.flushEffects();

    expect(service.lang()).toBe('en');
    expect(document.documentElement.lang).toBe('en');

    expect(() => service.setLang('fr')).not.toThrow();
    TestBed.flushEffects();
    expect(service.lang()).toBe('fr');
    expect(document.documentElement.lang).toBe('fr');
  });
});
