import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Run file cleanup daily at 2 AM UTC
crons.interval(
  "delete unused files",
  { hours: 24 },
  internal.portal.files.deleteUnusedFiles,
  {},
);

export default crons;

