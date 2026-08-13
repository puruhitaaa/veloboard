import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: {
		alias: {
			"@": path.resolve(import.meta.dirname, "apps/web/src"),
			"@veloboard/api": path.resolve(import.meta.dirname, "packages/api/src"),
			"@veloboard/auth": path.resolve(import.meta.dirname, "packages/auth/src"),
			"@veloboard/db": path.resolve(import.meta.dirname, "packages/db/src"),
			"@veloboard/env": path.resolve(import.meta.dirname, "packages/env/src"),
			"@veloboard/ui": path.resolve(import.meta.dirname, "packages/ui/src"),
		},
	},
	test: {
		environment: "jsdom",
		exclude: ["**/node_modules/**", "**/dist/**", "**/.output/**"],
		globals: true,
		include: ["**/*.test.ts", "**/*.test.tsx"],
	},
});
