import { supabase } from './supabase'
import type { RideCategory } from '../types'

function client() {
  if (!supabase) throw new Error('خدمة السائقين غير مهيأة. أضف إعدادات Supabase أولاً.')
  return supabase
}

export async function submitDriverApplication(input: {
  make: string; model: string; year: number; color: string; plate: string;
  category: Exclude<RideCategory, 'delivery'>; seats?: number
}) {
  const { error } = await client().rpc('submit_driver_application', {
    p_make: input.make, p_model: input.model, p_year: input.year, p_color: input.color,
    p_plate: input.plate, p_category: input.category, p_seats: input.seats ?? 4
  })
  if (error) throw error
}

export async function setDriverAvailability(online: boolean) {
  const { error } = await client().rpc('set_driver_availability', { p_online: online })
  if (error) throw error
}

export async function updateDriverLocation(latitude: number, longitude: number) {
  const { error } = await client().rpc('update_driver_location', { p_lat: latitude, p_lng: longitude })
  if (error) throw error
}
