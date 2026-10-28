import { RouteError, RouteNotFound } from '@/components/platform/RouteFeedback';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Bookmark, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { getStudio, saveClip } from '@/lib/prism.functions';
import { catalogQuery } from '@/lib/catalog';
import { meta } from '@/lib/prism';
import { Shell } from '@/components/platform/Shell';
import { ProjectCard } from '@/components/platform/ProjectCard';
import { Button } from '@/components/ui/button';
const collectionQuery={queryKey:['studio'],queryFn:()=>getStudio()};
export const Route=createFileRoute('/_authenticated/collection')({head:()=>meta('Your collection','Projects and private notes saved on PRISM.'),loader:async({context})=>{await Promise.all([context.queryClient.ensureQueryData(collectionQuery),context.queryClient.ensureQueryData(catalogQuery)]);},errorComponent:RouteError,notFoundComponent:RouteNotFound,component:Collection});
function Collection(){const {data}=useSuspenseQuery(collectionQuery);const {data:catalog}=useSuspenseQuery(catalogQuery);const save=useServerFn(saveClip);const cache=useQueryClient();return <Shell><main className="content-band"><p className="eyebrow text-teal">IDEAS TO COME BACK TO</p><h1 className="page-title">Your collection.</h1><div className="project-grid mt-12">{data.saves.map(s=>{const p=catalog.products.find(p=>p.id===s.project_id);return <div key={s.project_id}>{p?<ProjectCard project={p}/>:<p>Project no longer available</p>}<p className="text-muted-foreground text-sm mt-5 whitespace-pre-wrap">{s.note}</p><Button size="sm" variant="ghost" className="mt-3" onClick={async()=>{try{await save({data:{project_id:s.project_id,note:'',remove:true}});await cache.invalidateQueries({queryKey:['studio']});}catch(e){toast.error(e instanceof Error?e.message:'Could not remove');}}}><Trash2/>Remove</Button></div>;})}</div>{data.saves.length===0&&<div className="empty-state"><Bookmark className="mx-auto mb-5 text-teal"/><h2 className="font-display text-2xl">Nothing saved. Yet.</h2><Button asChild variant="outline" className="mt-5"><Link to="/explore">Discover projects</Link></Button></div>}</main></Shell>;}
