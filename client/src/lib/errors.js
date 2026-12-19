export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.code === 'ERR_NETWORK') {
    return 'Cannot reach the server. Make sure the backend is running.';
  }
  if (error?.code === 'ECONNABORTED') {
    return 'The request timed out. Please try again.';
  }
  const data = error?.response?.data;
  if (typeof data?.message === 'string') return data.message;
  if (typeof data?.error === 'string') return data.error;
  return fallback;
}

// Normalises common validation-error shapes into { fieldName: message }.
// TODO: confirm against validate.middleware.js once verified.
export function getFieldErrors(error) {
  const raw = error?.response?.data?.errors;
  const result = {};

  if (Array.isArray(raw)) {
    for (const item of raw) {
      const field = item?.field ?? item?.path ?? item?.param;
      const message = item?.message ?? item?.msg;
      if (field && message && !result[field]) result[field] = message;
    }
  } else if (raw && typeof raw === 'object') {
    for (const [field, value] of Object.entries(raw)) {
      const message = Array.isArray(value) ? value[0] : (value?.message ?? value);
      if (message) result[field] = String(message);
    }
  }
  return result;
}