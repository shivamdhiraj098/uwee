'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

import { cookies } from 'next/headers'

export async function completeOnboarding(baselineSkinTone: string, tanBaseline: string) {
  const supabase = await createClient()

  const validSkinTones = [
    "very_light",
    "light",
    "light_medium",
    "medium",
    "medium_brown",
    "deep_brown",
    "very_deep"
  ];

  const validTanBaselines = [
    "Little/no tan",
    "Mild tan",
    "Moderate tan",
    "Significant tan"
  ];

  if (!validSkinTones.includes(baselineSkinTone) || !validTanBaselines.includes(tanBaseline)) {
    throw new Error('Invalid onboarding parameters');
  }

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Update profile using upsert to handle cases where the trigger didn't create a row
  const { error } = await supabase
    .from('profiles')
    .upsert({
      id: user.id,
      baseline_skin_tone: baselineSkinTone,
      current_tan_baseline: tanBaseline,
      onboarding_completed: true,
      updated_at: new Date().toISOString()
    })

  if (error) {
    console.error('Failed to save onboarding data:', error)
    return { success: false, error: error.message || JSON.stringify(error) }
  }

  // Verification check: did it actually save?
  const { data: verifyData, error: verifyError } = await supabase
    .from('profiles')
    .select('onboarding_completed')
    .eq('id', user.id)
    .single()

  if (verifyError || !verifyData?.onboarding_completed) {
    return { 
      success: false, 
      error: `Silent RLS Failure! Upsert succeeded but row is missing/false. VerifyError: ${verifyError?.message}` 
    }
  }

  // Set persistent cookie so mobile browsers don't clear it on close
  const cookieStore = await cookies()
  cookieStore.set('ob_completed', 'true', { 
    maxAge: 60 * 60 * 24 * 365, // 1 year
    path: '/' 
  })

  return { success: true }
}
