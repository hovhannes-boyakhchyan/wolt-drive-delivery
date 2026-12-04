export interface WoltPrice {
  amount: number;
  currency: string;
}

export interface WoltCoordinates {
  lat: number;
  lon: number;
}

export interface WoltLocation {
  coordinates: WoltCoordinates;
  formatted_address?: string;
}

export interface WoltParcelDimensions {
  weight_gram?: number;
  width_cm?: number;
  height_cm?: number;
  depth_cm?: number;
}

export interface WoltParcel {
  count: number;
  description?: string;
  identifier?: string;
  price?: WoltPrice;
  dimensions?: WoltParcelDimensions;
  dropoff_restrictions?: { id_check_required?: boolean };
  tags?: string[];
}

export interface WoltAddress {
  street: string;
  city: string;
  post_code?: string;
  lat: number;
  lon: number;
}

export interface WoltShipmentPromiseRequest extends WoltAddress {
  language?: string;
  /** Wolt rejects values outside 0..60 (API validation, not in the docs). */
  min_preparation_time_minutes?: number;
  scheduled_dropoff_time?: string;
}

export interface WoltShipmentPromiseResponse {
  id: string;
  created_at: string;
  valid_until: string;
  pickup: {
    venue_id: string;
    location: WoltLocation;
    options: { min_preparation_time_minutes?: number };
    eta_minutes: number;
  };
  dropoff: {
    location: WoltLocation;
    options: { scheduled_time?: string | null };
    eta_minutes: number | null;
  };
  price: WoltPrice;
  delivery_distance_meters?: number;
  time_estimate_minutes: number;
  is_binding: boolean;
  parcels?: WoltParcel[];
}

export interface WoltCreateDeliveryRequest {
  shipment_promise_id: string;
  pickup?: { comment?: string };
  dropoff: {
    location: { coordinates: WoltCoordinates };
    comment?: string;
    options?: { is_no_contact?: boolean; scheduled_time?: string };
  };
  recipient: {
    name: string;
    phone_number: string;
    email?: string;
  };
  parcels: WoltParcel[];
  customer_support?: { url?: string; email?: string; phone_number?: string };
  merchant_order_reference_id: string;
  sms_notifications?: { received?: string; picked_up?: string };
  tips?: { type: 'pre_delivery_courier_tip'; price: WoltPrice }[];
  order_number?: string;
  cash?: { amount_to_collect?: number; amount_to_expect?: number };
  handshake_delivery?: {
    is_required: boolean;
    should_send_sms_to_dropoff_contact?: boolean;
  };
}

export interface WoltCreateDeliveryResponse {
  id: string;
  status: string;
  tracking: { id?: string; url?: string };
  pickup: {
    location: WoltLocation;
    comment?: string;
    options: { min_preparation_time_minutes?: number };
    eta?: string;
    display_name?: string;
  };
  dropoff: {
    location: WoltLocation;
    comment?: string;
    options: { is_no_contact?: boolean; scheduled_time?: string };
    eta?: string;
  };
  price: WoltPrice;
  recipient: {
    name: string;
    phone_number: string;
    email?: string;
  };
  parcels?: WoltParcel[];
  customer_support?: { url?: string; email?: string; phone_number?: string };
  wolt_order_reference_id: string;
  merchant_order_reference_id?: string;
  tips?: { type: 'pre_delivery_courier_tip'; price: WoltPrice }[];
  order_number?: string;
}

export interface WoltCancelOrderResponse {
  status: string;
}

export interface WoltContactDetails {
  name: string;
  phone_number: string;
  send_tracking_link_sms?: boolean;
}

export interface WoltDeliveryFeeRequest {
  pickup: { location: WoltLocation };
  dropoff: { location: WoltLocation };
  min_preparation_time_minutes?: number;
  scheduled_dropoff_time?: string;
}

export interface WoltDeliveryFeeResponse {
  created_at: string;
  pickup: { location: WoltLocation };
  dropoff: { location: WoltLocation };
  fee: WoltPrice;
  time_estimate_minutes: number;
  scheduled_dropoff_time?: string;
}

export interface WoltDeliveryOrderRequest {
  pickup: {
    location: WoltLocation;
    comment?: string;
    contact_details: WoltContactDetails;
    display_name?: string;
  };
  dropoff: {
    location: WoltLocation;
    comment?: string;
    contact_details: WoltContactDetails;
  };
  contents: WoltParcel[];
  merchant_order_reference_id: string;
  order_number?: string;
  scheduled_dropoff_time?: string;
  min_preparation_time_minutes?: number;
  is_no_contact?: boolean;
  customer_support?: { email?: string };
  tips?: { type: 'pre_delivery_courier_tip'; price: WoltPrice }[];
}

export interface WoltDeliveryOrderResponse {
  pickup: {
    eta?: string;
    location: WoltLocation;
    comment?: string;
    contact_details?: WoltContactDetails;
    display_name?: string;
  };
  dropoff: {
    eta?: string;
    location: WoltLocation;
    comment?: string;
    contact_details?: WoltContactDetails;
  };
  scheduled_dropoff_time?: string;
  customer_support?: { email?: string };
  is_no_contact?: boolean;
  merchant_order_reference_id: string;
  contents?: WoltParcel[];
  tips?: { type: 'pre_delivery_courier_tip'; price: WoltPrice }[];
  price: WoltPrice;
  tracking: { id?: string; url?: string };
  wolt_order_reference_id: string;
  min_preparation_time_minutes?: number;
  order_number?: string;
}

export interface WoltWebhookCallbackConfig {
  exponential_retry_backoff: {
    exponent_base: number;
    max_retry_count: number;
  };
}

export interface WoltCreateWebhookRequest {
  callback_url: string;
  client_secret: string;
  callback_config?: WoltWebhookCallbackConfig;
  disabled?: boolean;
}

export interface WoltWebhookResponse {
  id: string;
  callback_url: string;
  callback_config?: WoltWebhookCallbackConfig;
  disabled: boolean;
  subscribed_events: string[];
  created_at: string;
  modified_at: string;
}

export interface WoltWebhookDetails {
  id?: string;
  venue_id?: string;
  wolt_order_reference_id?: string;
  merchant_order_reference_id?: string;
  tracking_reference?: string;
  order_number?: string;
  price?: WoltPrice;
  pickup?: { eta?: string };
  dropoff?: {
    eta?: { min?: string; max?: string };
    completed_at?: string;
  };
  courier?: { id?: string; vehicle_type?: string };
  parcels?: WoltParcel[];
  purchase_rejected_reason?: string;
  not_delivered_details?: { reason?: string };
}

export interface WoltWebhookPayload {
  type: string;
  dispatched_at?: string;
  details?: WoltWebhookDetails;
}
