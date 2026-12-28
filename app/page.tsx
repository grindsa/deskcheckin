import { Suspense } from "react";
import { connection } from "next/server";
import { getSessionGroup, isAuthenticated } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";
import { QrForm } from "@/components/QrForm";
import { AppChrome } from "@/components/AppChrome";

async function HomeContent() {
  await connection();
  const authenticated = await isAuthenticated();
  if (!authenticated) {
    return <LoginForm />;
  }
  const session = await getSessionGroup();
  return <QrForm groupName={session?.groupName ?? "—"} />;
}

function HomeFallback() {
  return (
    <main className="relative mx-auto flex min-h-full w-full max-w-md flex-1 flex-col px-6 py-12">
      <AppChrome />
      <div className="flex flex-1 flex-col justify-center">
        <p className="text-center text-4xl font-semibold tracking-tight text-accent">
          Desk Check-in
        </p>
        <p className="mt-4 text-center text-sm text-muted">…</p>
      </div>
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeContent />
    </Suspense>
  );
}
