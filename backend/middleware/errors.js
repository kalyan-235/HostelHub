import mongoose from 'mongoose';

export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` });
}

export function handleError(error, _req, res, _next) {
  if (error instanceof mongoose.Error.ValidationError || error.name === 'ZodError') {
    const details = error.errors
      ? Object.values(error.errors).map((item) => item.message)
      : error.issues.map((item) => item.message);
    return res.status(400).json({ message: details[0] || 'Invalid request.', details });
  }
  if (error.code === 11000) return res.status(409).json({ message: 'That record already exists.' });
  if (error instanceof mongoose.Error.CastError) return res.status(400).json({ message: 'Invalid record ID.' });
  console.error(error);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
}
