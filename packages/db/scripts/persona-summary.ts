// Prints the mock personas as a Markdown table: `pnpm --filter @bam/db personas [YYYY-MM-DD]`.
import { personaSummaryTable } from "../src/mock/summary";
import { seedStore } from "../src/mock/seed";

const day = process.argv[2];
const today = day ? new Date(`${day}T12:00:00Z`) : new Date();
process.stdout.write(`${personaSummaryTable(seedStore(today))}\n`);
