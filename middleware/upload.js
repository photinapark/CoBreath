
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const uploadDir = path.join(__dirname, '../public/uploads');

fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 5,
    fieldSize: 50000
  },

  fileFilter: function(req, file, cb) {
    if (['image/jpeg', 'image/png'].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG and PNG images are allowed.'));
    }
  }
});

function saveImage(file) {
  if (!file) return '';

  const buffer = file.buffer;

  const isPNG = buffer.subarray(0, 8).equals(
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  );

  const isJPEG =
    buffer.length >= 3 &&
    buffer[0] === 255 &&
    buffer[1] === 216 &&
    buffer[2] === 255;

  if (!isPNG && !isJPEG) {
    throw new Error('Invalid image file.');
  }

  const extension = isPNG ? '.png' : '.jpg';
  const filename = crypto.randomUUID() + extension;

  fs.writeFileSync(path.join(uploadDir, filename), buffer);

  return '/uploads/' + filename;
}

function deleteImage(image) {
  if (!image || !image.startsWith('/uploads/')) {
    return;
  }

  const filename = path.basename(image);
  const filePath = path.join(uploadDir, filename);

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

module.exports = { upload, saveImage, deleteImage };
