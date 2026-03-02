import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import envCompatible from "vite-plugin-env-compatible";

const apiServiceDir = path.resolve(
	__dirname,
	"../../packages/shared/src/commonService/apiService",
);
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
	base: "./",

	plugins: [
		react({
			include: [/\.jsx?$/, /\.tsx?$/, /packages\/shared/],
		}),
		envCompatible(),
		tailwindcss(),
	],
	server: {
		host: true,
		port: 3000,
		open: true,

		fs: {
			allow: [
				// allow monorepo root & packages
				path.resolve(__dirname, "../.."),
			],
		},
	},
	resolve: {
		extensions: [".web.jsx", ".jsx", ".js", ".ts", ".tsx", ".json"],

		alias: {
			// ── Platform env shim: resolve ./env → env.web.js inside apiService ──
			[path.join(apiServiceDir, "env")]: path.join(apiServiceDir, "env.web.js"),
			"@packages": path.resolve(__dirname, "../../packages"),
			"@packages/shared/src/commonAssets/images": path.resolve(
				__dirname,
				"../../packages/shared/src/commonAssets/images.js",
			),
			// Shared web-desktop aliases (from packages/shared/src/web-desktop)
			// "@shared": path.resolve(__dirname, "../../packages/shared/src/web-desktop"),
			// "@components": path.resolve(__dirname, "../../packages/shared/src/web-desktop/components"),
			// "@pages": path.resolve(__dirname, "../../packages/shared/src/web-desktop/pages"),
			// "@assets": path.resolve(__dirname, "../../packages/shared/src/web-desktop/assets"),
			// "@hooks": path.resolve(__dirname, "../../packages/shared/src/web-desktop/hooks"),
			// "@layouts": path.resolve(__dirname, "../../packages/shared/src/web-desktop/layouts"),
			// "@routes": path.resolve(__dirname, "../../packages/shared/src/web-desktop/routes"),
			// "@services": path.resolve(__dirname, "../../packages/shared/src/web-desktop/services"),
			// "@store": path.resolve(__dirname, "../../packages/shared/src/web-desktop/Store"),
			// "@utils": path.resolve(__dirname, "../../packages/shared/src/web-desktop/utils"),
			// "@socket": path.resolve(__dirname, "../../packages/shared/src/web-desktop/InstantSocket"),
			// "@config": path.resolve(
			// 	__dirname,
			// 	"../../packages/shared/src/web-desktop/Application_Configuration_Modules",
			// ),
		},
		// Add this to help Vite find dependencies
		dedupe: ["react", "react-dom", "react-redux"],
	},
	optimizeDeps: {
		exclude: [
			"react-native",
			"react-native-svg",
			"react-native-fs",
			"@env",
			"@react-native-async-storage/async-storage",
		],

		include: ["@packages/shared", "react-redux", "react", "react-dom"],
		force: true,
		esbuildOptions: {
			loader: { ".js": "jsx" },
		},
	},
});
