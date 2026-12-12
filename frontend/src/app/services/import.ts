import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export type FieldMapping = {
    id: string;
    name: string;
    email: string;
};

export interface ImportPreview {
    headers: string[];
    totalRecords: number;
    preview: string[][];

    validation: {
        validRecords: number;
        invalidRecords: number;
        invalidRows: {
            recordNumber: number;
            errors: string[];
        }[];
    } | null;
}

@Injectable({
    providedIn: 'root'
})
export class ImportService {

    private http = inject(HttpClient);

    previewCsv(content: string, mapping?: FieldMapping) {

        const params: Record<string, string> =
            mapping ? { ...mapping } : {};

        return this.http.post<ImportPreview>(
            '/api/imports/preview',
            content,
            {
                headers: {
                    'Content-Type': 'text/csv'
                },
                params
            }
        );
    }
}