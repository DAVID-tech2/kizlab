import { Router } from 'express';
import multer from 'multer';
import { getImageKit } from '../config/imagekit.js';
import { verifyAdmin } from '../middleware/auth.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB max image size
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed.'));
    }
  },
});

router.get('/auth', verifyAdmin, (_req, res) => {
  try {
    const ik = getImageKit();
    const authParams = ik.getAuthenticationParameters();
    return res.json({
      ...authParams,
      publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
      urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/upload', verifyAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Image file is required.' });
    }
    const ik = getImageKit();
    const rawName = (req.body.fileName || req.file.originalname || 'kizlab-product.jpg')
      .replace(/[^a-zA-Z0-9._-]/g, '-');
    const folder = req.body.folder || '/kizlab/products';

    const result = await ik.upload({
      file: req.file.buffer,
      fileName: rawName,
      folder,
      useUniqueFileName: true,
    });

    return res.json({
      url: result.url,
      fileId: result.fileId,
      name: result.name,
      thumbnailUrl: result.thumbnailUrl,
    });
  } catch (err) {
    console.error('[POST /api/imagekit/upload] Error:', err.message);
    return res.status(500).json({ error: err.message || 'ImageKit upload failed.' });
  }
});

router.delete('/:fileId', verifyAdmin, async (req, res) => {
  try {
    const ik = getImageKit();
    await ik.deleteFile(req.params.fileId);
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to delete ImageKit file.' });
  }
});

export default router;
