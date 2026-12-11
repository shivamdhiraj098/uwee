'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

export async function login(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    // Basic redirect on error for now, could use url params or useActionState
    redirect('/login?error=true')
  }

  const cookieStore = await cookies()
  cookieStore.delete('ob_completed')

  revalidatePath('/', 'layout')
  redirect('/')
}
