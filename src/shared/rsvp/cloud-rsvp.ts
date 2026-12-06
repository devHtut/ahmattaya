import { z } from 'zod'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { RsvpResponse } from './rsvp-storage.ts'

const responseSchema = z.object({
  id: z.uuid(),
  cardId: z.uuid(),
  guestName: z.string().min(1).max(120),
  attending: z.boolean(),
  guestCount: z.number().int().min(0).max(20),
  phone: z.string().max(60),
  notes: z.string().max(300),
  createdAt: z.iso.datetime({ offset: true }),
})
const inputSchema = z.object({
  guestName: z.string().trim().min(1).max(120),
  attending: z.boolean(),
  guestCount: z.number().int().min(0).max(20),
  phone: z.string().trim().max(60).optional(),
  notes: z.string().trim().max(300).optional(),
})
export async function submitCloudRsvp(
  client: SupabaseClient,
  publicationId: string,
  token: string,
  input: z.input<typeof inputSchema>,
): Promise<RsvpResponse> {
  const values = inputSchema.parse(input)
  const { data, error } = await client
    .rpc('submit_card_rsvp', {
      p_publication_id: z.uuid().parse(publicationId),
      p_token: z.uuid().parse(token),
      p_guest_name: values.guestName,
      p_attending: values.attending,
      p_guest_count: values.attending ? Math.max(1, values.guestCount) : 0,
      p_phone: values.phone ?? '',
      p_notes: values.notes ?? '',
    })
    .abortSignal(AbortSignal.timeout(20000))
  if (error) throw error
  const response = responseSchema.parse(data)
  if (response.cardId !== publicationId) throw new Error('Invalid RSVP receipt')
  return { ...response, wishes: response.notes }
}
export async function listCloudRsvps(
  client: SupabaseClient,
  projectId: string,
) {
  const { data, error } = await client
    .rpc('list_my_card_rsvps', { p_project_id: projectId })
    .abortSignal(AbortSignal.timeout(20000))
  if (error) throw error
  return responseSchema
    .array()
    .parse(data)
    .map((r) => ({ ...r, wishes: r.notes, cloud: true }))
}
export async function deleteCloudRsvps(
  client: SupabaseClient,
  projectId: string,
  responseId?: string,
) {
  const { error } = await client
    .rpc('delete_my_card_rsvps', {
      p_project_id: projectId,
      p_response_id: responseId ? z.uuid().parse(responseId) : null,
    })
    .abortSignal(AbortSignal.timeout(20000))
  if (error) throw error
}
