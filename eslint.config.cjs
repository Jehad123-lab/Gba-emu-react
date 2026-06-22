const globals = require("globals");
module.exports = {
  ignores: ["dist/", "node_modules/"],
  languageOptions: {
    globals: {
      ...globals.browser,
      ...globals.node,
    },
    sourceType: "module",
  },
  rules: {
    "no-undef": "error"
  }
}
