export const dynamic = "force-dynamic";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <h1 className="text-3xl mb-1">Mesh</h1>
          <p className="text-sm text-muted-foreground">Your community&apos;s missing link</p>
        </div>
        {children}
      </div>
    </div>
  );
}
