import express, { Router } from "express";
import { parse } from "csv-parse/sync";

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

            res.status(200).json({
                headers,
                totalRecords: records.length,
                preview: records.slice(0, 10)
            });
        } catch {
            res.status(400).json({
                message: "Invalid CSV format"
            });
        }
    }
);

export default router;