// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";
// import path from "path";
// import envCompatible from "vite-plugin-env-compatible";
// import tailwindcss from "@tailwindcss/vite";

// // ── Paths ────────────────────────────────────────────────────────────────────
// const desktopDir = __dirname;
// const webDir = path.resolve(desktopDir, "../web");
// const monorepoRoot = path.resolve(desktopDir, "../..");

// const apiServiceDir = path.resolve(
// 	monorepoRoot,
// 	"packages/shared/src/commonService/apiService",
// );

// // ─── All React Native packages that must never be bundled for web ─────────────
// const RN_PACKAGES = [
// 	"react-native",
// 	"react-native-fs",
// 	"react-native-share",
// 	"react-native-root-toast",
// 	"react-native-device-info",
// 	"react-native-svg",
// 	"react-native-camera",
// 	"react-native-video",
// 	"@react-native-async-storage/async-storage",
// 	"@react-native-community/rxjs",
// 	"@react-native-community/rxjs/operators",
// 	"@env",
// ];

// function nativeModuleBlockerPlugin() {
// 	const NATIVE_RE = /\.native(\.[jt]sx?)?$/;

// 	return {
// 		name: "block-native-modules",
// 		enforce: "pre",
// 		resolveId(id) {
// 			if (NATIVE_RE.test(id)) return "\0native-stub";
// 			if (RN_PACKAGES.some((pkg) => id === pkg || id.startsWith(pkg + "/")))
// 				return "\0rn-package-stub";
// 		},
// 		load(id) {
// 			if (id === "\0native-stub" || id === "\0rn-package-stub") return "export default {};";
// 		},
// 	};
// }

// // ─── KEY: Use web's directory as root so we share its src/ and index.html ────
// export default defineConfig({
// 	root: webDir,
// 	base: "./",
// 	envDir: desktopDir, // Load .env from apps/desktop/, not apps/web/
// 	plugins: [
// 		nativeModuleBlockerPlugin(),
// 		react({
// 			include: [/\.jsx?$/, /\.tsx?$/, /packages\/shared/],
// 		}),
// 		envCompatible(),
// 		tailwindcss(),
// 	],

// 	// Inject desktop-specific env so app code can detect the platform at runtime
// 	define: {
// 		"import.meta.env.VITE_PLATFORM": JSON.stringify("desktop"),
// 	},

// 	server: {
// 		host: true,
// 		port: 3005,
// 		fs: {
// 			allow: [monorepoRoot],
// 		},
// 		// Forward socket.io traffic to the real server (same as web config)
// 		proxy: {
// 			"/socket.io": {
// 				target: "http://ftp.iinvsys.com:55540",
// 				ws: true,
// 				changeOrigin: true,
// 				secure: false,
// 			},
// 		},
// 	},

// 	build: {
// 		// Output the built files into desktop/dist (used by electron-builder)
// 		outDir: path.resolve(desktopDir, "dist"),
// 		emptyOutDir: true,
// 	},

// 	resolve: {
// 		extensions: [".web.jsx", ".web.js", ".jsx", ".js", ".ts", ".tsx", ".json"],

// 		alias: {
// 			[path.join(apiServiceDir, "env")]: path.join(apiServiceDir, "env.web.js"),
// 			"@packages": path.resolve(monorepoRoot, "packages"),
// 			"@packages/shared/src/commonAssets/images": path.resolve(
// 				monorepoRoot,
// 				"packages/shared/src/commonAssets/images.js",
// 			),
// 		},
// 		dedupe: ["react", "react-dom", "react-redux"],
// 	},

// 	optimizeDeps: {
// 		exclude: [...RN_PACKAGES],
// 		include: ["react-redux", "react", "react-dom"],
// 		force: true,
// 		esbuildOptions: {
// 			loader: { ".js": "jsx" },
// 			external: RN_PACKAGES,
// 		},
// 	},
// });
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import envCompatible from "vite-plugin-env-compatible";
import tailwindcss from "@tailwindcss/vite";

const desktopDir = __dirname;
const webDir = path.resolve(desktopDir, "../web");
const monorepoRoot = path.resolve(desktopDir, "../..");

const apiServiceDir = path.resolve(
	monorepoRoot,
	"packages/shared/src/commonService/apiService",
);

const RN_PACKAGES = [
	"react-native",
	"react-native-fs",
	"react-native-share",
	"react-native-root-toast",
	"react-native-device-info",
	"react-native-svg",
	"react-native-camera",
	"react-native-video",
	"@react-native-async-storage/async-storage",
	"@react-native-community/rxjs",
	"@react-native-community/rxjs/operators",
	"@env",
];

function nativeModuleBlockerPlugin() {
	const NATIVE_RE = /\.native(\.[jt]sx?)?$/;
	return {
		name: "block-native-modules",
		enforce: "pre",
		resolveId(id) {
			if (NATIVE_RE.test(id)) return "\0native-stub";
			if (RN_PACKAGES.some((pkg) => id === pkg || id.startsWith(pkg + "/")))
				return "\0rn-package-stub";
		},
		load(id) {
			if (id === "\0native-stub" || id === "\0rn-package-stub") {
				return {
					code: "export default {};",
					moduleType: "js",
				};
			}
		},
	};
}

export default defineConfig({
	root: webDir,
	base: "./",
	// Read VITE_* vars from the repo-root .env shared across web/desktop/mobile
	envDir: monorepoRoot,

	plugins: [
		nativeModuleBlockerPlugin(),
		react({
			include: [/\.[jt]sx?$/],
			jsxRuntime: "automatic",
			fastRefresh: false,
		}),
		envCompatible(),
		tailwindcss(),
	],

	define: {
		"import.meta.env.VITE_PLATFORM": JSON.stringify("desktop"),
	},

	// ✅ Fixed: esbuild now uses automatic runtime to match React plugin
	esbuild: {
		loader: "jsx",
		jsx: "automatic",
		jsxImportSource: "react",
		include: /.*\.[jt]sx?$/,
		exclude: [],
	},

	server: {
		host: true,
		port: 3005,
		fs: {
			allow: [monorepoRoot],
		},
		proxy: {
			"/socket.io": {
				target: "http://ftp.iinvsys.com:55540",
				ws: true,
				changeOrigin: true,
				secure: false,
			},
		},
	},

	build: {
		outDir: path.resolve(desktopDir, "dist"),
		emptyOutDir: true,
		target: "es2020",
		cssMinify: true,
		rollupOptions: {
			output: {
				manualChunks(id) {
					if (id.includes("node_modules/firebase")) {
						return "firebase";
					}
					if (id.includes("node_modules/three")) {
						return "three";
					}
					if (
						id.includes("node_modules/recharts") ||
						id.includes("node_modules/framer-motion")
					) {
						return "charts-motion";
					}
					if (
						id.includes("node_modules/react/") ||
						id.includes("node_modules/react-dom/") ||
						id.includes("node_modules/react-redux/") ||
						id.includes("node_modules/@reduxjs/")
					) {
						return "vendor";
					}
				},
			},
		},
	},

	resolve: {
		extensions: [".web.jsx", ".web.js", ".jsx", ".js", ".ts", ".tsx", ".json"],
		alias: {
			[path.join(apiServiceDir, "env")]: path.join(apiServiceDir, "env.web.js"),
			"@packages": path.resolve(monorepoRoot, "packages"),
			"@packages/shared/src/commonAssets/images": path.resolve(
				monorepoRoot,
				"packages/shared/src/commonAssets/images.js",
			),
		},
		dedupe: ["react", "react-dom", "react-redux"],
	},

	optimizeDeps: {
		exclude: [...RN_PACKAGES],
		include: ["react-redux", "react", "react-dom"],
		force: true,
		esbuildOptions: {
			loader: { ".js": "jsx" },
			external: RN_PACKAGES,
		},
	},
});
