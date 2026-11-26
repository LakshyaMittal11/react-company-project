const validateId = (req, res, next) => {
  const id = Number(req.params.id);

  if (
    !/^\d+$/.test(req.params.id) ||
    !Number.isSafeInteger(id) ||
    id <= 0 ||
    id > 2147483647
  ) {
    return res.status(400).json({
      error: {
        code: "INVALID_ID",
        message: "Invalid ID",
        details: [
          {
            field: "id",
            message: "ID must be a valid positive integer",
          },
        ],
      },
    });
  }

  req.resourceId = id;

  next();
};

module.exports = validateId;