// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
// })

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import envCompatible from "vite-plugin-env-compatible";

export default defineConfig({
	plugins: [react(), envCompatible()],
	server: {
		port: 3000,
	},
	resolve: {
		alias: {
			"@packages": path.resolve(__dirname, "../../packages"),
		},
	},
});
