import "server-only";
import path from "node:path";
import { createLocalSource } from "./local";
import { createShowcaseSource } from "./showcase";
import type { DataSource } from "./source";

// The one place that decides where data lives. Today: files in /.data on this computer.
// Later: import your database version here instead.
export const DATA_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), ".data");

// Vercel's disk is read-only, so without a database the site can only be looked at there.
// Once a database is connected, make this false.
export const SHOWCASE = Boolean(process.env.VERCEL);
export const data: DataSource = SHOWCASE ? createShowcaseSource() : createLocalSource(DATA_DIR);
