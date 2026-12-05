import fs from "fs";
import path from "path";

const baseUrl = "https://e-commerce-backend-final-mu.vercel.app";
const routeFiles = [
  { prefix: "/api/v1/chat", file: "src/modules/chat/chat.routes.js" },
  {
    prefix: "/api/v1/categories",
    file: "src/modules/category/category.routes.js",
  },
  {
    prefix: "/api/v1/subcategories",
    file: "src/modules/subCategory/subCategory.routes.js",
  },
  { prefix: "/api/v1/brands", file: "src/modules/brand/brand.routes.js" },
  { prefix: "/api/v1/products", file: "src/modules/product/product.routes.js" },
  { prefix: "/api/v1/users", file: "src/modules/user/user.routes.js" },
  {
    prefix: "/api/v1/users",
    file: "src/modules/authentication/auth.routes.js",
  },
  { prefix: "/api/v1/reviews", file: "src/modules/review/review.routes.js" },
  { prefix: "/api/v1/cart", file: "src/modules/cart/cart.routes.js" },
  { prefix: "/api/v1/coupons", file: "src/modules/coupon/coupon.routes.js" },
  { prefix: "/api/v1/orders", file: "src/modules/order/order.routes.js" },
  { prefix: "/api/v1/logout", file: "src/modules/logout/logout.routes.js" },
];

let output = `# All Live API Endpoints\n**Base URL:** \`${baseUrl}\`\n\n`;

for (const item of routeFiles) {
  const fullPath = path.resolve(item.file);
  if (!fs.existsSync(fullPath)) continue;
  const content = fs.readFileSync(fullPath, "utf-8");

  output += `## ${item.prefix} (${item.file})\n`;

  // التقاط router.get("/...", ...) أو .route("/...").get(...)
  const routeBlockRegex = /\.route\(["'`]([^"'`]+)["'`]\)([\s\S]*?);/g;
  let match;
  let found = false;

  while ((match = routeBlockRegex.exec(content)) !== null) {
    const subPath = match[1] === "/" ? "" : match[1];
    const methods = [
      ...match[2].matchAll(/\.(get|post|put|patch|delete)\(/gi),
    ].map((m) => m[1].toUpperCase());
    for (const method of methods) {
      output += `- **${method}** \`${baseUrl}${item.prefix}${subPath}\`\n`;
      found = true;
    }
  }

  const directRegex =
    /router\.(get|post|put|patch|delete)\(\s*["'`]([^"'`]+)["'`]/gi;
  while ((match = directRegex.exec(content)) !== null) {
    const method = match[1].toUpperCase();
    const subPath = match[2] === "/" ? "" : match[2];
    output += `- **${method}** \`${baseUrl}${item.prefix}${subPath}\`\n`;
    found = true;
  }

  if (!found) output += `- *(راجع الملف يدوياً)*\n`;
  output += `\n`;
}

fs.writeFileSync("API_ENDPOINTS.md", output, "utf-8");
console.log("✅ Done! Created API_ENDPOINTS.md successfully.");
