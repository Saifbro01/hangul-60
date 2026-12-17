export interface DonationClaim {
  transactionId: string;
  amount?: string;
  note?: string;
  claimedAt: string;
}

const KEY = 'hangul60-donation-claims';

export function loadDonationClaims(storage: Pick<Storage, 'getItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null): DonationClaim[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((c) => c && typeof c.transactionId === 'string') : [];
  } catch { return []; }
}

export function saveDonationClaim(claim: Omit<DonationClaim, 'claimedAt'>, storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null): DonationClaim[] {
  const entry: DonationClaim = { ...claim, transactionId: claim.transactionId.trim(), claimedAt: new Date().toISOString() };
  const next = [entry, ...loadDonationClaims(storage)].slice(0, 20);
  try { storage?.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  return next;
}

export function isValidClaim(transactionId: string): boolean {
  return transactionId.trim().length >= 4;
}

import { supabase } from './supabase';
export interface AdminDonation { id:string; email:string; amount:string|null; method:string; transaction_id:string; created_at:string }
export async function submitDonationClaimCloud(input:{userId:string;email:string;amount?:string;method:'mfs'|'crypto';transactionId:string}):Promise<string|null>{
  if(!supabase) return 'not configured';
  const {error}=await supabase.from('donation_claims').insert({user_id:input.userId,email:input.email,amount:input.amount||null,method:input.method,transaction_id:input.transactionId.trim()});
  return error?error.message:null;
}
export async function fetchAdminDonations():Promise<{status:'ok';rows:AdminDonation[]}|{status:'not-set-up'|'error';message:string}>{
  if(!supabase) return {status:'error',message:'not configured'};
  const {data,error}=await supabase.from('donation_claims').select('id,email,amount,method,transaction_id,created_at').order('created_at',{ascending:false}).limit(20);
  if(error) return {status:/relation|does not exist|schema cache/i.test(error.message)?'not-set-up':'error',message:error.message};
  return {status:'ok',rows:(data??[]) as AdminDonation[]};
}
