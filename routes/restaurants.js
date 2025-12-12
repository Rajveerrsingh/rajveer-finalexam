var express = require('express');
var router = express.Router();
var Restaurant = require('../models/restaurant');

// GET /api/restaurants
router.get('/', async function (req, res, next) {
  try {
   
    let page = parseInt(req.query.page, 10) || 1;
    if (page < 1) page = 1;

    const limit = 10;            
    const skip = (page - 1) * limit;

    const [restaurants, totalCount] = await Promise.all([
      Restaurant.find().skip(skip).limit(limit),
      Restaurant.countDocuments()
    ]);

    const totalPages = Math.max(Math.ceil(totalCount / limit), 1);

    res.json({
      page: page,
      totalPages: totalPages,
      totalCount: totalCount,
      itemsPerPage: limit,
      data: restaurants
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async function (req, res, next) {
  try {
    const { restaurantName, address, phoneNumber, emailAddress, rating } = req.body;

    const restaurant = new Restaurant({
      restaurantName,
      address,
      phoneNumber,
      emailAddress,
      rating
    });

    const savedRestaurant = await restaurant.save();
    res.status(201).json(savedRestaurant);
  } catch (err) {
    next(err);
  }
});

router.delete('/:_id', async function (req, res, next) {
  try {
    const id = req.params._id;

    const deleted = await Restaurant.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    res.json({
      message: 'Restaurant deleted successfully',
      restaurant: deleted
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
