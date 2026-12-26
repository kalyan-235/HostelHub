

export const api = async (path, options = {}) => {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
  } catch (error) {
    if (error instanceof TypeError) throw new Error('Unable to reach the server. Please check that the backend is running.');
    throw error;
  }
  if (!response.ok && !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Unable to reach the server. Please check that the backend is running.');
  }
  const result = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(result?.message || 'Something went wrong.');
  return result;
};
