export default [
  {
    ignores: ["dist/", "node_modules/"],
    languageOptions: {
      sourceType: "module",
    },
    rules: {
      "no-undef": "error"
    }
  }
];
