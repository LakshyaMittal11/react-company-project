const multer = require("multer");


// ==========================================
// 1. IMAGE STORAGE
// ==========================================

// Temporarily store uploaded image in memory
const storage = multer.memoryStorage();


// ==========================================
// 2. ALLOWED IMAGE TYPES
// ==========================================

const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];


// ==========================================
// 3. IMAGE FILE FILTER
// ==========================================

const fileFilter = (req, file, cb) => {

  if (!allowedTypes.includes(file.mimetype)) {

    return cb(
      new Error(
        "Only JPG, PNG and WebP images are allowed."
      ),
      false
    );

  }

  cb(null, true);

};


// ==========================================
// 4. MULTER CONFIGURATION
// ==========================================

const upload = multer({

  storage,

  fileFilter,

  limits: {

    // Maximum image size: 5 MB
    fileSize: 5 * 1024 * 1024,

    // Only one image at a time
    files: 1,

    fields: 0,

    parts: 2,

  },

});


// ==========================================
// 5. PROFILE PHOTO UPLOAD MIDDLEWARE
// ==========================================

function uploadProfilePhoto(req, res, next) {

  upload.single("profilePhoto")(req, res, (error) => {


    // Handle file size error
    if (error?.code === "LIMIT_FILE_SIZE") {

      return res.status(400).json({

        error: {

          code: "FILE_TOO_LARGE",

          message: "Profile photo cannot exceed 5 MB.",

          details: [],

        },

      });

    }


    // Handle other upload errors
    if (error) {

      return res.status(400).json({

        error: {

          code: "UPLOAD_ERROR",

          message: error.message,

          details: [],

        },

      });

    }


    // Check if image was provided
    if (!req.file) {

      return res.status(400).json({

        error: {

          code: "IMAGE_REQUIRED",

          message: "Please select a profile photo.",

          details: [],

        },

      });

    }


    // Continue to controller
    next();

  });

}


// ==========================================
// EXPORT MIDDLEWARE
// ==========================================

module.exports = uploadProfilePhoto;