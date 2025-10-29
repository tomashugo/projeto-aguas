import { Directive, ElementRef, forwardRef, HostListener } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Directive({
  selector: '[currencyBr]',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CurrencyBrDirective),
      multi: true,
    },
  ],
})
export class CurrencyBrDirective implements ControlValueAccessor {
  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};
  private isWriting = false;

  private readonly formatter = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  constructor(private readonly el: ElementRef<HTMLInputElement>) {}

  writeValue(value: number | null): void {
    this.isWriting = true;
    const input = this.el.nativeElement;
    if (value === null || value === undefined || isNaN(Number(value))) {
      input.value = '';
    } else {
      input.value = this.formatNumber(value);
    }
    this.isWriting = false;
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    this.el.nativeElement.disabled = isDisabled;
  }

  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    if (this.isWriting) return;
    const input = event.target as HTMLInputElement;
    const numeric = this.parseToNumber(input.value);
    const formatted = numeric === null ? '' : this.formatNumber(numeric);
    const selectionStart = input.selectionStart ?? formatted.length;
    const delta = formatted.length - input.value.length;
    input.value = formatted;
    // Try to keep caret position intuitive while typing
    const newPos = Math.max(0, selectionStart + delta);
    try {
      input.setSelectionRange(newPos, newPos);
    } catch {}
    this.onChange(numeric);
  }

  @HostListener('blur')
  onBlur(): void {
    this.onTouched();
    // Ensure two decimals on blur
    const input = this.el.nativeElement;
    const numeric = this.parseToNumber(input.value);
    input.value = numeric === null ? '' : this.formatNumber(numeric);
  }

  private parseToNumber(raw: string): number | null {
    if (!raw) return null;
    // Keep only digits
    const digits = raw.replace(/\D+/g, '');
    if (digits.length === 0) return 0;
    // Treat as cents
    const value = Number(digits) / 100;
    if (isNaN(value)) return null;
    return value;
  }

  private formatNumber(value: number): string {
    return this.formatter.format(value);
  }
}
