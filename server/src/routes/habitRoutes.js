const express = require('express');
const controller = require('../controllers/habitController');
const { validateObjectId } = require('../middleware/errorHandler');

const router = express.Router();

// /stats must be declared before /:id so it is not read as an id.
router.get('/stats', controller.getStats);

router.route('/').get(controller.listHabits).post(controller.createHabit);

router
  .route('/:id')
  .all(validateObjectId)
  .get(controller.getHabit)
  .put(controller.updateHabit)
  .delete(controller.deleteHabit);

router.post('/:id/toggle', validateObjectId, controller.toggleCompletion);

module.exports = router;
