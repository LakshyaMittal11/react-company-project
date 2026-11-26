const errorMiddleware = (err, req, res, next) => {

  if (res.headersSent) {
    return next(err);
  }

  // Invalid JSON
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: {
        code: "INVALID_JSON",
        message: "Invalid JSON request body",
        details: [],
      },
    });
  }

  // Request body too large
  if (err.type === "entity.too.large") {
    return res.status(413).json({
      error: {
        code: "PAYLOAD_TOO_LARGE",
        message: "Request body is too large",
        details: [],
      },
    });
  }

  console.error(err.message);

  return res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "Something went wrong",
      details: [],
    },
  });
};

module.exports = errorMiddleware;