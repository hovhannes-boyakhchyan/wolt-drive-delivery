export const WOLT_ERRORS = {
  MERCHANT_NOT_FOUND: {
    key: 'wolt.merchant_not_found',
    message: 'Wolt merchant config not found for this business',
  },
  VENUE_REQUIRED: {
    key: 'wolt.venue_required',
    message: 'Wolt venue id is required for a venueful merchant',
  },
  QUOTE_NOT_FOUND: {
    key: 'wolt.quote_not_found',
    message: 'Wolt quote not found',
  },
  QUOTE_MODE_MISMATCH: {
    key: 'wolt.quote_mode_mismatch',
    message: 'Wolt quote was taken for a different integration mode',
  },
  DELIVERY_NOT_FOUND: {
    key: 'wolt.delivery_not_found',
    message: 'Wolt delivery not found',
  },
  AUTH_FAILED: {
    key: 'wolt.auth_failed',
    message: 'Wolt Drive authentication failed',
  },
  RESOURCE_NOT_FOUND: {
    key: 'wolt.resource_not_found',
    message: 'Wolt Drive resource not found',
  },
  REQUEST_REJECTED: {
    key: 'wolt.request_rejected',
    message: 'Wolt Drive rejected the request',
  },
  RATE_LIMITED: {
    key: 'wolt.rate_limited',
    message: 'Wolt Drive rate limit reached',
  },
  UNAVAILABLE: {
    key: 'wolt.unavailable',
    message: 'Wolt Drive is unavailable',
  },
} as const;
