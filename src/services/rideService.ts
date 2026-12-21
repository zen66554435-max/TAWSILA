import { supabase } from './supabase'
import type { RideRequest } from '../types'

function client() {
  if (!supabase) throw new Error('خدمة الرحلات غير مهيأة. أضف إعدادات Supabase أولاً.')
  return supabase
}

export async function createRideRequest(input: RideRequest): Promise<string> {
  const { data, error } = await client().rpc('create_ride_request', {
    p_city_id: input.city_id,
    p_category: input.category,
    p_pickup_label: input.pickup_label,
    p_destination_label: input.destination_label,
    p_pickup_lat: input.pickup_lat,
    p_pickup_lng: input.pickup_lng,
    p_destination_lat: input.destination_lat,
    p_destination_lng: input.destination_lng
  })
  if (error) throw error
  return data as string
}

export async function acceptRide(rideId: string): Promise<void> {
  const { error } = await client().rpc('accept_ride', { p_ride_id: rideId })
  if (error) throw error
}

export async function setRideProgress(rideId: string, action: 'start' | 'complete'): Promise<void> {
  const { error } = await client().rpc('set_ride_progress', { p_ride_id: rideId, p_action: action })
  if (error) throw error
}

export async function cancelRide(rideId: string, reason?: string): Promise<void> {
  const { error } = await client().rpc('cancel_ride', { p_ride_id: rideId, p_reason: reason ?? null })
  if (error) throw error
}

export async function confirmCashPayment(rideId: string): Promise<void> {
  const { error } = await client().rpc('confirm_cash_payment', { p_ride_id: rideId })
  if (error) throw error
}
