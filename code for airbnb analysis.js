-- --------------------------
-- Part2_code
-- --------------------------


//solo
db.listingsAndReviews.aggregate([
  {
    $match: {
      "address.country": "United States",
      "address.market": { $in: ["Maui","Kauai","Oahu","The Big Island"] },
      "availability.availability_30": { $gt: 0 },
      "number_of_reviews": { $gte: 5 },
      "review_scores.review_scores_rating": { $gte: 80 },
      "room_type": { $in: ["Private room", "Entire home/apt"] },
      "accommodates": { $gte: 1 }
    }
  },
  {
    $set: {
      soloNightly: "$price"
    }
  },

  // PPPN = (3 * nightlyprice + cleaning_fee) / 3
  {
    $set: {
      soloPPPN: {
        $divide: [
          { $add: [ { $multiply: ["$soloNightly", 3] }, "$cleaning_fee" ] },
          3
        ]
      }
    }
  },

  {
    $group: {
      _id: "$address.market",
      avg_pppn: { $avg: "$soloPPPN" },
      min_pppn: { $min: "$soloPPPN" },
      listings: { $sum: 1 },
      under_budget: {
        $sum: { $cond: [{ $lt: ["$soloPPPN", 100] }, 1, 0] }
      }
    }
  },

  {
    $set: {
      pct_under_budget: {
        $round: [
          {
            $multiply: [
              { $divide: ["$under_budget", "$listings"] },
              100
            ]
          },
          1
        ]
      },
      avg_pppn: { $round: ["$avg_pppn", 2] },
      min_pppn: { $round: ["$min_pppn", 2] }
    }
  },

  {
    $project: {
      _id: 0,
      market: "$_id",
      avg_pppn: 1,
      min_pppn: 1,
      listings: 1,
      pct_under_budget: 1
    }
  },

  { $sort: { avg_pppn: 1 } }
]);

///family

db.listingsAndReviews.aggregate([
  {
    $match: {
      "address.country": "United States",
      "address.market": { $in: ["Maui","Kauai","Oahu","The Big Island"] },
      "availability.availability_30": { $gt: 0 },
      "number_of_reviews": { $gte: 5 },
      "review_scores.review_scores_rating": { $gte: 80 },
      "room_type": "Entire home/apt",
      "accommodates": { $gte: 4 }
    }
  },

  // extra guests beyond what's included
  {
    $set: {
      famExtraGuests: { $max: [0, { $subtract: [4, "$guests_included"] }] },
      famNightly: {
        $add: [
          "$price",
          { $multiply: ["$extra_people",
                        { $max: [0, { $subtract: [4, "$guests_included"] }] }
                       ]
          }
        ]
      }
    }
  },

  // PPPN = ((5 * nightly) + cleaning_fee) / (5 * 4)
  {
    $set: {
      famPPPN: {
        $divide: [
          { $add: [ { $multiply: ["$famNightly", 5] }, "$cleaning_fee" ] },
          20
        ]
      }
    }
  },

  {
    $group: {
      _id: "$address.market",
      avg_pppn: { $avg: "$famPPPN" },
      min_pppn: { $min: "$famPPPN" },
      listings: { $sum: 1 },
      under_budget: {
        $sum: { $cond: [{ $lt: ["$famPPPN", 50] }, 1, 0] }
      }
    }
  },

  {
    $set: {
      pct_under_budget: {
        $round: [
          {
            $multiply: [
              { $divide: ["$under_budget", "$listings"] },
              100
            ]
          },
          1
        ]
      },
      avg_pppn: { $round: ["$avg_pppn", 2] },
      min_pppn: { $round: ["$min_pppn", 2] }
    }
  },

  {
    $project: {
      _id: 0,
      market: "$_id",
      avg_pppn: 1,
      min_pppn: 1,
      listings: 1,
      pct_under_budget: 1
    }
  },

  { $sort: { avg_pppn: 1 } }
]);