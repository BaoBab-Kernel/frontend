import type { NextAuthOptions } from "next-auth";
import GithubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import { isAllowedEmail } from "@/lib/access";

const providers: NextAuthOptions["providers"] = [];
if (process.env.GITHUB_ID && process.env.GITHUB_SECRET) {
  providers.push(GithubProvider({
    clientId: process.env.GITHUB_ID,
    clientSecret: process.env.GITHUB_SECRET
  }));
}
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(GoogleProvider({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET
  }));
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt"
  },
  providers,
  pages: {
    signIn: "/auth/login"
  },
  callbacks: {
    signIn({ user }) {
      return isAllowedEmail(user.email);
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
      }
      return session;
    }
  }
};
