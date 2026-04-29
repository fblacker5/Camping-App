import { Router, Request, Response, NextFunction } from 'express';
import { SearchParams, SearchResponse } from '@campdate/shared';
import { searchAvailableCampgrounds } from '../services/recreationGovApi';

const router = Router();

// POST /api/search
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const params: SearchParams = req.body;

    // Validate required fields
    if (!params.arrivalDate || !params.departureDate) {
      res.status(400).json({
        message: 'arrivalDate and departureDate are required',
        code: 'MISSING_DATES',
        statusCode: 400,
      });
      return;
    }

    const arrival = new Date(params.arrivalDate);
    const departure = new Date(params.departureDate);
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    if (isNaN(arrival.getTime()) || isNaN(departure.getTime())) {
      res.status(400).json({
        message: 'Invalid date format. Use YYYY-MM-DD.',
        code: 'INVALID_DATE',
        statusCode: 400,
      });
      return;
    }

    if (arrival < now) {
      res.status(400).json({
        message: 'Arrival date cannot be in the past.',
        code: 'PAST_DATE',
        statusCode: 400,
      });
      return;
    }

    if (departure <= arrival) {
      res.status(400).json({
        message: 'Departure date must be after arrival date.',
        code: 'INVALID_DATE_RANGE',
        statusCode: 400,
      });
      return;
    }

    const campgrounds = await searchAvailableCampgrounds(params);

    const response: SearchResponse = {
      campgrounds,
      totalResults: campgrounds.length,
      searchParams: params,
      fetchedAt: new Date().toISOString(),
    };

    res.json(response);
  } catch (err) {
    next(err);
  }
});

export default router;
