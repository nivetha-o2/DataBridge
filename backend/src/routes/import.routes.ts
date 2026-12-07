import express, { Router } from "express";
import { parse } from "csv-parse/sync";
import { validateRecords } from "../services/validation.service";

const router = Router();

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

        try {
            const rows: string[][] = parse(req.body, {
                skip_empty_lines: true,
                bom: true,
                trim: true
            });

            const [headers = [], ...records] = rows;
            const requiredHeaders = ["id", "name", "email"];

const missingHeaders = requiredHeaders.filter(
    header => !headers.includes(header)
);

if (missingHeaders.length > 0) {
    res.status(400).json({
        message: "Missing required columns",
        missingHeaders
    });
    return;
}

const validation = validateRecords(headers, records);

            res.status(200).json({
                headers,
                totalRecords: records.length,
                preview: records.slice(0, 10),
                validation
            });
        } catch {
            res.status(400).json({
                message: "Invalid CSV format"
            });
        }
    }
);

export default router;