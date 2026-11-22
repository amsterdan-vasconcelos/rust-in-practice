import { defineConfig } from "vite"
import solid from "@solidjs/vite-plugin"

export default defineConfig({
  plugins: [solid()],
  build: {
    rolldownOptions: {
      input: {
        home: "index.html",
        "api-01": "api-01/index.html",
      },
    },
  },
})
