// Every photograph on the page, in one place. Hosted by Unsplash (free to use under the Unsplash License).
// `src(id, width)` asks Unsplash's image CDN for a cropped, compressed size so nothing heavy is loaded.

const src = (id, w = 1200, h) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=75&w=${w}${h ? `&h=${h}` : ""}`;

export const photo = (key, w, h) => ({ src: src(PHOTOS[key].id, w, h), alt: PHOTOS[key].alt });

export const PHOTOS = {
  heroRoom: { id: "1555396273-367ea4eb4db5", alt: "A bright restaurant dining room with tall windows, wooden tables and hanging lights" },
  heroPill: { id: "1592861956120-e524fc739696", alt: "Friends sharing plates at a restaurant table" },
  introTable: { id: "1528605248644-14dd04022da1", alt: "A group of friends talking over dinner at a long table" },
  chef: { id: "1577219491135-ce391730fb2c", alt: "A chef in an apron under warm pendant lights" },
  barRoom: { id: "1514933651103-005eec06c04b", alt: "A dark wood bar and dining room lit by pendant lamps" },
  dimRoom: { id: "1517248135467-4c7edcad34c4", alt: "An evening dining room with low lights and set tables" },
  fireKitchen: { id: "1600565193348-f74bd3c7ccdf", alt: "A chef cooking over a flaming pan in an open kitchen" },

  // round thumbnails in the preferences menu
  spread: { id: "1559329007-40df8a9345d8", alt: "A table of shared plates and salads" },
  pizza: { id: "1513104890138-7c749659a591", alt: "A wood-fired pizza with fresh toppings" },
  bowl: { id: "1546069901-ba9599a7e63c", alt: "A colourful vegetable and grain bowl" },
  groupTable: { id: "1424847651672-bf20a4b0982b", alt: "Hands reaching across a table of dishes" },
  plated: { id: "1414235077428-338989a2e8c0", alt: "A finely plated dish on a white plate" },
  rooftop: { id: "1559339352-11d035aa65de", alt: "A rooftop terrace restaurant by the water" },

  // traveller rail
  roadTrip: { id: "1469854523086-cc02fe5d8800", alt: "A yellow van on a desert road between red rocks" },
  sharedMeal: { id: "1466978913421-dad2ebd01d17", alt: "Friends sharing burgers and fries around a table" },
  business: { id: "1600880292203-757bb62b4baf", alt: "Two colleagues celebrating at a work table" },
  veganBowl: { id: "1512621776951-a57141f2eefd", alt: "A vegan bowl with avocado, greens and vegetables" },
  curry: { id: "1585937421612-70a008356fbe", alt: "Two bowls of Indian curry seen from above" },
  flight: { id: "1436491865332-7a61a109cc05", alt: "An aeroplane wing above the clouds at sunset" },
};
