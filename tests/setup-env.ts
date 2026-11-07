import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());
// Integration tests run against a separate database.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/janlunar_test?schema=public";
process.env.LOCAL_STORAGE_DIR = "./storage-test";
process.env.STORAGE_DRIVER = "local";
process.env.AI_PROVIDER = "none";
process.env.SMTP_HOST = "";
process.env.AUTH_SECRET ||= "test-secret-0123456789-0123456789-abcdef";
