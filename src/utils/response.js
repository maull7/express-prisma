export function success(res, data = null, message = "OK", code = 200) {
  return res.status(code).json({
    status: "success",
    code,
    message,
    data,
  });
}

export function error(res, message = "Something went wrong", code = 500) {
  return res.status(code).json({
    status: "error",
    code,
    message,
  });
}

export function notFound(res,message = "data not found", code = 404) {
  return res.status(code).json({
    status : "Not Found",
    code,
    message
  });
}
