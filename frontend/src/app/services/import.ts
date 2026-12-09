import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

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
    };
}

@Injectable({
    providedIn: 'root'
})
export class ImportService {

    private http = inject(HttpClient);

    previewCsv(content: string) {
        return this.http.post<ImportPreview>(
            '/api/imports/preview',
            content,
            {
                headers: {
                    'Content-Type': 'text/csv'
                }
            }
        );
    }
}