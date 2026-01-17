// postcss.config.js
const cssnano =
  process.env.NODE_ENV === "production" ? require("cssnano") : null;

export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
    ...(cssnano && {
      cssnano: {
        preset: "default",
      },
    }),
  },
};
