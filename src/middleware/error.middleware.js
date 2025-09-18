export function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.name === "JsonWebTokenError" ? 401
               : err.name === "TokenExpiredError" ? 401
               : 400;
  res.status(status).json({ message: err.message || "Bad Request" });
}
