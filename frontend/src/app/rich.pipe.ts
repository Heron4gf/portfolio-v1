import { Pipe, PipeTransform } from '@angular/core';

/** Escapes text and turns **bold** into <strong>. Nothing else is rendered. */
@Pipe({ name: 'rich' })
export class RichPipe implements PipeTransform {
  transform(text: string | null | undefined): string {
    if (!text) return '';
    const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return escaped.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }
}
