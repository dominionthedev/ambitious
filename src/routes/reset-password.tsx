import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Shell } from '@/components/platform/Shell';
import { Button } from '@/components/ui/button';
import { meta } from '@/lib/prism';
export const Route=createFileRoute('/reset-password')({head:()=>meta('Reset password','Set a new password for your Ambitious account.'),component:Reset});
function Reset(){const [valid,setValid]=useState(false);const [password,setPassword]=useState('');const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);useEffect(()=>{setValid(window.location.hash.includes('type=recovery'));},[]);return <Shell><main className="content-band max-w-lg py-24"><h1 className="font-display text-3xl mb-6">A fresh start.</h1>{valid?<form onSubmit={async e=>{e.preventDefault();setBusy(true);const {error}=await supabase.auth.updateUser({password});setMessage(error?.message??'Password updated. You can sign in with your new password.');setBusy(false);}}><label className="field-label">New password<input className="prism-input" type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></label><Button disabled={busy} className="mt-5">Update password</Button></form>:<p className="text-muted-foreground">Open the password reset link from your email to continue.</p>}<p role="status" className="mt-4">{message}</p><Button asChild variant="link" className="mt-5"><Link to="/auth">Back to sign in</Link></Button></main></Shell>;}
