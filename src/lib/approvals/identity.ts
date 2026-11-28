import { createClient } from '@/utils/supabase/server'
import { ownerPrincipalAllows } from '@/lib/owner-auth/config'

// Membership is owner-provisioned; no public signup or profile field grants it.
// Both DB membership (website_approver_principals.active) AND the server-side
// MBM_OWNER_LOGIN_BINDINGS env-var binding must agree. A DB row alone without
// a matching binding is refused, closing the middleware-to-server-action gap.
export async function websiteMembership() {
  const client = await createClient()
  const { data: { user }, error: authError } = await client.auth.getUser()
  if (authError || !user) return { client, principal: null }
  const { data: principal, error } = await client.from('website_approver_principals')
    .select('principal_id, display_name, active, supabase_user_id')
    .eq('supabase_user_id', user.id).single()
  if (error || !principal?.active) return { client, principal: null }
  // ownerPrincipalAllows verifies uid is in MBM_OWNER_LOGIN_BINDINGS AND
  // the DB row has matching supabase_user_id, active=true, and a non-empty principal_id.
  if (!ownerPrincipalAllows(user.id, principal)) return { client, principal: null }
  return { client, principal }
}
