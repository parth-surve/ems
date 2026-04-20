const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  requestExtension, getTeamExtensions, reviewExtension, getMyExtensions,
} = require('../controllers/extension.controller');

router.use(protect);
router.post('/', requestExtension);
router.get('/my', getMyExtensions);
router.get('/team', authorize('admin', 'manager'), getTeamExtensions);
router.put('/:id/review', authorize('admin', 'manager'), reviewExtension);

module.exports = router;
