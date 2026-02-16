import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import envCompatible from "vite-plugin-env-compatible";

export default defineConfig({
	plugins: [
		react({
			include: [/\.jsx?$/, /\.tsx?$/, /packages\/shared/],
		}),
		envCompatible(),
	],
	server: {
		port: 3000,
		fs: {
			allow: [
				// allow monorepo root & packages
				path.resolve(__dirname, "../.."),
			],
		},
	},
	resolve: {
		alias: {
			"@packages": path.resolve(__dirname, "../../packages"),
			// Remove these aliases - they might be causing issues
			// react: path.resolve(__dirname, "./node_modules/react"),
			// "react-dom": path.resolve(__dirname, "./node_modules/react-dom"),
			// "react-redux": path.resolve(__dirname, "./node_modules/react-redux"),
		},
		// Add this to help Vite find dependencies
		dedupe: ["react", "react-dom", "react-redux"],
	},
	optimizeDeps: {
		include: ["@packages/shared", "react-redux", "react", "react-dom"],
		force: true,
	},
});
