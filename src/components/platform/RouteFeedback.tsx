import { Link, useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function RouteError() {
  const router = useRouter();
  return <main className="content-band py-24"><h1 className="page-title">This page couldn’t load.</h1><p className="text-muted-foreground mt-5">Please try again in a moment.</p><Button className="mt-6" onClick={() => router.invalidate()}>Try again</Button></main>;
}

export function RouteNotFound() {
  return <main className="content-band py-24"><h1 className="page-title">Nothing here. Yet.</h1><Button asChild className="mt-6"><Link to="/explore">Explore Pursuits</Link></Button></main>;
}
