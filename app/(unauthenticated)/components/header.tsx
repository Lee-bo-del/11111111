import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export const Header = () => {
  return (
    <header className="flex items-center justify-between px-8">
      <Link className="flex items-center gap-2" href="/">
        <Logo className="h-6 w-auto" />
        <span className="font-medium text-xl tracking-tight">Tersa</span>
      </Link>
      <div className="flex items-center gap-2">
        <Button asChild variant="outline">
          <Link href="/projects/local">进入应用</Link>
        </Button>
      </div>
    </header>
  );
};
