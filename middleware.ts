export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/products/:path*",
    "/invoices/:path*",
    "/expenses/:path*",
    "/reports/:path*",
  ],
};
