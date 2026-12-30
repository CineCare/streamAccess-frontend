import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		globals: true,
		environment: "jsdom",
		setupFiles: "./src/setupTest.ts",
		include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
		// Adresse fictive : les tests ne dépendent ni du fichier .env ni du vrai backend
		env: { VITE_BACKEND_URL: "http://backend.test" },
		reporters: ["default", ["junit", { outputFile: "test-results/test-results.xml" }]],
		coverage: {
			provider: "v8",
			reporter: ["text-summary", "lcovonly"],
			include: ["src/**/*.{ts,tsx}"],
			exclude: ["src/tests/**", "src/setupTest.ts", "src/**/*.d.ts"],
		},
	},
});
