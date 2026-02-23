import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import envCompatible from "vite-plugin-env-compatible";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
	plugins: [
		react({
			// Scope JSX processing to web app and shared/web-desktop only
			include: [/apps\/web\/.*\.[jt]sx?$/, /packages\/shared\/src\/web-desktop\/.*\.[jt]sx?$/],
		}),
		envCompatible(),
		tailwindcss(),
	],
	server: {
		host: true,
		port: 3000,
		fs: {
			allow: [path.resolve(__dirname, "../..")],
		},
	},
	resolve: {
		alias: {
			// Block react-native and mobile-only packages entirely
			"react-native": path.resolve(__dirname, "./src/mocks/react-native-mock.js"),
			"react-native-fs": path.resolve(__dirname, "./src/mocks/empty-mock.js"),
			"react-native-root-toast": path.resolve(__dirname, "./src/mocks/empty-mock.js"),

			"@packages": path.resolve(__dirname, "../../packages"),
			"@shared": path.resolve(__dirname, "../../packages/shared/src/web-desktop"),
			"@components": path.resolve(__dirname, "../../packages/shared/src/web-desktop/components"),
			"@pages": path.resolve(__dirname, "../../packages/shared/src/web-desktop/pages"),
			"@assets": path.resolve(__dirname, "../../packages/shared/src/web-desktop/assets"),
			"@hooks": path.resolve(__dirname, "../../packages/shared/src/web-desktop/hooks"),
			"@layouts": path.resolve(__dirname, "../../packages/shared/src/web-desktop/layouts"),
			"@routes": path.resolve(__dirname, "../../packages/shared/src/web-desktop/routes"),
			"@services": path.resolve(__dirname, "../../packages/shared/src/web-desktop/services"),
			"@store": path.resolve(__dirname, "../../packages/shared/src/web-desktop/Store"),
			"@utils": path.resolve(__dirname, "../../packages/shared/src/web-desktop/utils"),
			"@socket": path.resolve(__dirname, "../../packages/shared/src/web-desktop/InstantSocket"),
			"@config": path.resolve(
				__dirname,
				"../../packages/shared/src/web-desktop/Application_Configuration_Modules",
			),
		},
		dedupe: ["react", "react-dom", "react-redux"],
	},
	optimizeDeps: {
		include: ["react-redux", "react", "react-dom", "formik", "react-icons"],
		// Exclude anything mobile/RN related from pre-bundling
		exclude: ["react-native", "react-native-fs", "react-native-root-toast"],
		esbuildOptions: {
			loader: {
				".js": "jsx", // Handle .js files containing JSX
			},
			// Tell esbuild to ignore Flow types and RN syntax errors
			logOverride: {
				"unsupported-jsx-extension": "silent",
			},
		},
		force: true,
	},
});
