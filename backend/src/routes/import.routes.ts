import express, { Router } from "express";
import { parse } from "csv-parse/sync";
import { validateRecords } from "../services/validation.service.js";

const router = Router();
const targetFields = ["id", "name", "email"];

router.post(
    "/preview",
    express.text({ type: "text/csv", limit: "1mb" }),
    (req, res) => {

        if (typeof req.body !== "string" || !req.body.trim()) {
            res.status(400).json({
                message: "CSV content is required"
            });
            return;
        }

        let rows: string[][];

        try {
            rows = parse(req.body, {
                skip_empty_lines: true,
                bom: true,
                trim: true
            });
        } catch {
            res.status(400).json({
                message: "Invalid CSV format"
            });
            return;
        }

        const [headers = [], ...records] = rows;

        if (
            !headers.length ||
            headers.some(header => !header.trim()) ||
            new Set(headers).size !== headers.length
        ) {
            res.status(400).json({
                message: "CSV headers must be non-empty and unique"
            });
            return;
        }

        const hasMapping = targetFields.some(
            field => req.query[field] !== undefined
        );

        // Return source preview before field mapping
        if (!hasMapping) {
            res.status(200).json({
                headers,
                totalRecords: records.length,
                preview: records.slice(0, 10),
                validation: null
            });
            return;
        }

        // Validate the selected source columns
        const sourceColumns: string[] = [];

        for (const field of targetFields) {
            const column = req.query[field];

            if (typeof column !== "string" ||
                !headers.includes(column)) {
                res.status(400).json({
                    message: `Invalid mapping for ${field}`
                });
                return;
            }

            sourceColumns.push(column);
        }

        if (new Set(sourceColumns).size !== sourceColumns.length) {
            res.status(400).json({
                message: "Each field requires a unique source column"
            });
            return;
        }

        // Transform records according to mapping
        const columnIndexes = sourceColumns.map(
            column => headers.indexOf(column)
        );

        const mappedRecords = records.map(record =>
            columnIndexes.map(index => record[index] ?? "")
        );

        const validation = validateRecords(
            targetFields,
            mappedRecords
        );

        res.status(200).json({
            headers: targetFields,
            totalRecords: mappedRecords.length,
            preview: mappedRecords.slice(0, 10),
            validation
        });
    }
);

export default router;