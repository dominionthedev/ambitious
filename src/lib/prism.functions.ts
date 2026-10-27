import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Database } from '@/integrations/supabase/types';
import { productSchema, worldSchema, showcaseWorld, showcaseProducts, type World, type Product } from './prism';
import { z } from 'zod';
export const getPublicCatalog = createServerFn({method:'GET'}).handler(async () => {
 const key = process.env['SUPABASE_PUBLISHABLE_KEY']; const url = process.env['SUPABASE_URL'];
 if (!key || !url) throw new Error('PRISM is temporarily unavailable.');
 const db = createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
 const [w,p]=await Promise.all([db.from('worlds').select('*').order('created_at',{ascending:false}).limit(200),db.from('products').select('*').order('created_at',{ascending:false}).limit(500)]);
 if(w.error || p.error) throw new Error('Could not load worlds. Please try again.');
 const worlds = (w.data ?? []) as World[];
 const products:Product[]=(p.data??[]).map(v=>({...v,accent:v.accent as Product['accent'],handle:worlds.find(x=>x.id===v.world_id)?.handle??''}));
 return {worlds:[showcaseWorld,...worlds],products:[...products,...showcaseProducts]};
});
export const getStudio = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data:world,error}=await context.supabase.from('worlds').select('*').eq('owner_id',context.userId).maybeSingle();if(error)throw new Error(error.message);
 const {data:products,error:pErr}=await context.supabase.from('products').select('*').eq('world_id',world?.id??'00000000-0000-0000-0000-000000000000');if(pErr)throw new Error(pErr.message);
 const {data:saves,error:sErr}=await context.supabase.from('saved_projects').select('*').eq('user_id',context.userId);if(sErr)throw new Error(sErr.message);
 return {world:world as World|null,products:products??[],saves:saves??[]};
});
export const saveWorld=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(v=>worldSchema.parse(v)).handler(async({data,context})=>{
 const {data:world,error}=await context.supabase.from('worlds').upsert({...data,owner_id:context.userId},{onConflict:'owner_id'}).select().single();if(error)throw new Error(error.code==='23505'?'That handle is already claimed.':error.message);return world;
});
export const saveProduct=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(v=>productSchema.parse(v)).handler(async({data,context})=>{
 const {data:world}=await context.supabase.from('worlds').select('id').eq('id',data.world_id).eq('owner_id',context.userId).maybeSingle();if(!world)throw new Error('You can only edit projects in your own world.');
 const {id,...values}=data; const {error}= id ? await context.supabase.from('products').update(values).eq('id',id).eq('world_id',data.world_id):await context.supabase.from('products').insert(values);if(error)throw new Error(error.message);return {ok:true};
});
export const deleteProduct=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({id:z.string().uuid()}).parse(v)).handler(async({data,context})=>{const {error}=await context.supabase.from('products').delete().eq('id',data.id);if(error)throw new Error(error.message);return {ok:true};});
export const saveClip=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(v=>z.object({project_id:z.string().min(1).max(200),note:z.string().max(2000),remove:z.boolean().optional()}).parse(v)).handler(async({data,context})=>{const {error}=data.remove?await context.supabase.from('saved_projects').delete().eq('user_id',context.userId).eq('project_id',data.project_id):await context.supabase.from('saved_projects').upsert({user_id:context.userId,project_id:data.project_id,note:data.note});if(error)throw new Error(error.message);return {ok:true};});
