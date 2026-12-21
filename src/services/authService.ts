import type { AuthResponse, Session, User } from '@supabase/supabase-js'
import { supabase } from './supabase'

function client() {
  if (!supabase) throw new Error('خدمة الحسابات غير مهيأة. أضف إعدادات Supabase أولاً.')
  return supabase
}

export async function signUp(input: { email: string; password: string; fullName: string; phone?: string }) {
  const { data, error } = await client().auth.signUp({
    email: input.email.trim().toLowerCase(),
    password: input.password,
    options: { data: { full_name: input.fullName.trim(), phone: input.phone?.trim() || null } }
  })
  if (error) throw error
  return data
}

export async function signIn(email: string, password: string): Promise<AuthResponse['data']> {
  const { data, error } = await client().auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
  if (error) throw error
  return data
}

export async function signOut(): Promise<void> {
  const { error } = await client().auth.signOut()
  if (error) throw error
}

export async function getCurrentSession(): Promise<Session | null> {
  const { data, error } = await client().auth.getSession()
  if (error) throw error
  return data.session
}

export async function getCurrentUser(): Promise<User | null> {
  const { data, error } = await client().auth.getUser()
  if (error) throw error
  return data.user
}
