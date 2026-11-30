function allowRoles(...allowedRoles) {

  return (req, res, next) => {

    if (!req.user) {

      return res.status(401).json({
        error: {
          code: "UNAUTHORIZED",
          message: "Authentication is required.",
          details: [],
        },
      });

    }


    if (!allowedRoles.includes(req.user.role)) {

      return res.status(403).json({
        error: {
          code: "ACCESS_DENIED",
          message: "You do not have permission to access this resource.",
          details: [],
        },
      });

    }


    next();

  };

}


module.exports = allowRoles;