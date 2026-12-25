import "server-only";
import path from "node:path";
import { createLocalSource } from "./local";
import type { DataSource } from "./source";

// The one place that decides where data lives. Today: files in /.data on this computer.
// Later: import your database version here instead.
export const DATA_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), ".data");
export const data: DataSource = createLocalSource(DATA_DIR);
