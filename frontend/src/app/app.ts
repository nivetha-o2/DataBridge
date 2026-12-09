import { Component, inject, signal } from '@angular/core';
import {
    ImportService,
    ImportPreview
} from './services/import';

@Component({
    selector: 'app-root',
    imports: [],
    templateUrl: './app.html',
    styleUrl: './app.css'
})
export class App {

    private importService = inject(ImportService);

    result = signal<ImportPreview | null>(null);
    fileName = signal('');
    loading = signal(false);
    errorMessage = signal('');

    async onFileSelected(event: Event) {

        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];

        if (!file) return;

        this.result.set(null);
        this.errorMessage.set('');
        this.fileName.set(file.name);

        if (!file.name.toLowerCase().endsWith('.csv')) {
            this.errorMessage.set('Please select a CSV file');
            return;
        }

        if (file.size > 1024 * 1024) {
            this.errorMessage.set('File size exceeds 1 MB');
            return;
        }

        this.loading.set(true);

        try {
            const content = await file.text();

            this.importService.previewCsv(content).subscribe({
                next: (response) => {
                    this.result.set(response);
                    this.loading.set(false);
                },
                error: (error) => {
                    this.errorMessage.set(
                        error.error?.message ||
                        'Unable to process CSV file'
                    );
                    this.loading.set(false);
                }
            });

        } catch {
            this.errorMessage.set('Unable to read file');
            this.loading.set(false);
        }
    }

    isInvalid(recordNumber: number): boolean {
        return this.result()?.validation.invalidRows.some(
            row => row.recordNumber === recordNumber
        ) ?? false;
    }
}