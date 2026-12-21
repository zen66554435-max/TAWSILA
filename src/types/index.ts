export type UserRole = 'passenger' | 'driver' | 'admin'
export type DriverStatus = 'offline' | 'online' | 'on_trip' | 'pending' | 'suspended'
export type RideStatus = 'searching' | 'accepted' | 'arriving' | 'in_progress' | 'completed' | 'cancelled'
export type RideCategory = 'economy' | 'comfort' | 'family' | 'premium' | 'delivery'
export interface Profile { id:string; full_name:string; phone:string|null; role:UserRole; avatar_url:string|null; created_at:string }
export interface RideQuote { city_id:string; category:RideCategory; distance_km:number; duration_minutes:number; estimated_fare_minor:number; currency_code:string; pricing_version:number }
export interface RideRequest { pickup_label:string; destination_label:string; pickup_lat:number; pickup_lng:number; destination_lat:number; destination_lng:number; category:RideCategory; city_id:string }
export interface Ride { id:string; passenger_id:string; driver_id:string|null; status:RideStatus; pickup_label:string; destination_label:string; estimated_fare_minor:number; currency_code:string; created_at:string }
