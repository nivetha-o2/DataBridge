import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { ImportService } from './services/import';
import type {
    ImportPreview,
    FieldMapping
} from './services/import';

@Component({
    selector: 'app-root',
    imports: [],
    templateUrl: './app.html',
    styleUrl: './app.css'
})
export class App {

    private importService = inject(ImportService);
    private csvContent = '';

    result = signal<ImportPreview | null>(null);
    sourcePreview = signal<ImportPreview | null>(null);

    fileName = signal('');
    loading = signal(false);
    errorMessage = signal('');

    targetFields = ['id', 'name', 'email'] as const;

    mapping = signal<FieldMapping>({
        id: '',
        name: '',
        email: ''
    });

    async onFileSelected(event: Event) {

        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];

        if (!file) return;

        input.value = '';

        this.result.set(null);
        this.sourcePreview.set(null);
        this.errorMessage.set('');
        this.fileName.set(file.name);
        this.csvContent = '';

        this.mapping.set({
            id: '',
            name: '',
            email: ''
        });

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
            this.csvContent = await file.text();

            const response = await firstValueFrom(
                this.importService.previewCsv(this.csvContent)
            );

            this.sourcePreview.set(response);
            this.result.set(response);

            // Automatically map exact column matches
            this.mapping.set({
                id: response.headers.includes('id') ? 'id' : '',
                name: response.headers.includes('name') ? 'name' : '',
                email: response.headers.includes('email') ? 'email' : ''
            });

        } catch (error) {
            this.handleError(error);

        } finally {
            this.loading.set(false);
        }
    }

    updateMapping(field: keyof FieldMapping, event: Event) {

        const value = (event.target as HTMLSelectElement).value;

        this.mapping.update(current => ({
            ...current,
            [field]: value
        }));

        this.result.set(this.sourcePreview());
        this.errorMessage.set('');
    }

    canApplyMapping(): boolean {

        const selected = Object.values(this.mapping());

        return selected.every(Boolean) &&
            new Set(selected).size === selected.length;
    }

    async applyMapping() {

        if (!this.canApplyMapping() || this.loading()) return;

        this.loading.set(true);
        this.errorMessage.set('');

        try {
            const response = await firstValueFrom(
                this.importService.previewCsv(
                    this.csvContent,
                    this.mapping()
                )
            );

            this.result.set(response);

        } catch (error) {
            this.handleError(error);

        } finally {
            this.loading.set(false);
        }
    }

    isInvalid(recordNumber: number): boolean {

        return this.result()?.validation?.invalidRows.some(
            row => row.recordNumber === recordNumber
        ) ?? false;
    }

    private handleError(error: unknown) {

        this.errorMessage.set(
            error instanceof HttpErrorResponse &&
            typeof error.error?.message === 'string'
                ? error.error.message
                : 'Unable to process CSV file'
        );
    }
}