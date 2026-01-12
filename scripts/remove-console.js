#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const excludeDirs = ["node_modules", ".next", "dist", "build", ".git"];
const extensions = [".ts", ".tsx", ".js", ".jsx"];

function removeConsoleStatements(filePath) {
  let content = fs.readFileSync(filePath, "utf-8");
  let modified = false;

  // Remove console.log, console.warn, console.debug, console.info
  // But keep console.error for production error tracking
  const patterns = [/console\.(log|warn|debug|info)\([^)]*\);?\n?/g];

  patterns.forEach((pattern) => {
    const newContent = content.replace(pattern, "");
    if (newContent !== content) {
      modified = true;
      content = newContent;
    }
  });

  if (modified) {
    fs.writeFileSync(filePath, content, "utf-8");
    console.log(`✓ Cleaned: ${filePath}`);
  }
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);

  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      if (!excludeDirs.includes(file)) {
        walkDir(filePath);
      }
    } else if (extensions.includes(path.extname(file))) {
      removeConsoleStatements(filePath);
    }
  });
}

// Start from src directory
const srcDir = path.join(__dirname, "..", "src");
console.log("Removing console statements from:", srcDir);
walkDir(srcDir);
console.log("✓ Done!");
