module.exports = function fail(res, err) {
  let status = 500,
    message = 'Unable to complete request';
  if (err.code === 11000 || err.name === 'VersionError') {
    status = 409;
    message = 'Record already exists or has changed. Refresh and try again.';
  } else if (err.expose && err.status && !err.type) {
    status = err.status;
    message = err.message;
  } else if (
    ['ValidationError', 'CastError'].includes(err.name) ||
    err.type === 'entity.parse.failed'
  ) {
    status = 400;
    message = 'Invalid request fields';
  } else if (err.status === 413) {
    status = 413;
    message = 'Request too large';
  }
  if (status === 500) console.error('Request failed', err.name);
  return res.status(status).json({ success: false, message });
};
