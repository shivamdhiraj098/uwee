'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

export async function signup(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signUp(data)

  if (error) {
    console.error("Supabase Signup Error:", error.message, error.status, error.code)
    redirect(`/signup?error=${encodeURIComponent(error.message)}`)
  }

  const cookieStore = await cookies()
  cookieStore.delete('ob_completed')

  revalidatePath('/', 'layout')
  redirect('/onboarding')
}
