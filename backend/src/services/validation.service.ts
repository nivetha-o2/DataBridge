export function validateRecords(
    headers: string[],
    records: string[][]
) {
    const idIndex = headers.indexOf("id");
    const nameIndex = headers.indexOf("name");
    const emailIndex = headers.indexOf("email");

    const invalidRows: {
        recordNumber: number;
        errors: string[];
    }[] = [];

    records.forEach((record, index) => {
        const errors: string[] = [];

        const id = record[idIndex]?.trim();
        const name = record[nameIndex]?.trim();
        const email = record[emailIndex]?.trim();

        if (!id) {
            errors.push("ID is required");
        }

        if (!name) {
            errors.push("Name is required");
        }

        if (!email) {
            errors.push("Email is required");
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.push("Invalid email format");
        }

        if (errors.length > 0) {
            invalidRows.push({
                recordNumber: index + 1,
                errors
            });
        }
    });

    return {
        validRecords: records.length - invalidRows.length,
        invalidRecords: invalidRows.length,
        invalidRows
    };
}