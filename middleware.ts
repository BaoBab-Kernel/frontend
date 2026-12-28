import { withAuth } from "next-auth/middleware";
import { isAllowedEmail } from "@/lib/access";

export default withAuth({
  pages: {
    signIn: "/auth/login"
  },
  callbacks: {
    authorized({ token }) {
      return isAllowedEmail(token?.email);
    }
  }
});

export const config = {
  matcher: ["/dashboard/:path*", "/agent/:path*", "/graph/:path*"]
};
