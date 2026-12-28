"use client";

import { getProviders, signIn, type ClientSafeProvider } from "next-auth/react";
import { Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export default function LoginPage() {
  const [providers, setProviders] = useState<Record<string, ClientSafeProvider> | null>(null);
  const [providerLoadFailed, setProviderLoadFailed] = useState(false);

  useEffect(() => {
    getProviders()
      .then((availableProviders) => setProviders(availableProviders ?? {}))
      .catch(() => setProviderLoadFailed(true));
  }, []);

  return (
    <main className="container grid min-h-[calc(100vh-5rem)] place-items-center py-12">
      <section className="panel-border w-full max-w-md rounded-lg bg-card/80 p-6 shadow-magenta backdrop-blur">
        <p className="font-mono text-sm uppercase text-cyan-200">auth</p>
        <h1 className="mt-3 text-2xl font-semibold text-white">Connexion Propylee</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          OAuth GitHub ou Google via NextAuth.
        </p>
        <div className="mt-6 grid gap-3">
          {Object.values(providers ?? {}).map((provider) => (
            <Button
              key={provider.id}
              variant={provider.id === "github" ? "default" : "secondary"}
              onClick={() => signIn(provider.id, { callbackUrl: "/dashboard" })}
            >
              {provider.id === "github" && <Github className="mr-2 h-4 w-4" />}
              Continuer avec {provider.name}
            </Button>
          ))}
          {providerLoadFailed && (
            <p role="alert" className="text-sm text-red-200">
              Impossible de charger les fournisseurs d’authentification.
            </p>
          )}
          {providers && Object.keys(providers).length === 0 && (
            <p role="alert" className="text-sm text-muted-foreground">
              Aucun fournisseur OAuth n’est configuré.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
