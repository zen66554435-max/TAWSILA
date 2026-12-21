import { supabase } from './supabase'
import type { RideRequest } from '../types'

export async function createRideRequest(input: RideRequest) {
  if (!supabase) throw new Error('خدمة الرحلات غير مهيأة بعد. أضف إعدادات Supabase أولاً.')
  const { data, error } = await supabase.rpc('create_ride_request', {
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
  return data
}
