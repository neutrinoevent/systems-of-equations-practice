(() => {
  const variables = ['a', 'b', 'c', 'd', 'h', 'j', 'k', 'm', 'n', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'];
  const shops = [
    { place: 'At a winter fair', items: [['plushie', 'plushies'], ['cup of cocoa', 'cups of cocoa'], ['cookie', 'cookies'], ['sticker pack', 'sticker packs']] },
    { place: 'At a campus bookstore', items: [['notebook', 'notebooks'], ['pen', 'pens'], ['folder', 'folders'], ['bookmark', 'bookmarks']] },
    { place: 'At a farmers market', items: [['basket of peaches', 'baskets of peaches'], ['jar of jam', 'jars of jam'], ['loaf of bread', 'loaves of bread'], ['bunch of flowers', 'bunches of flowers']] },
    { place: 'At a museum shop', items: [['postcard', 'postcards'], ['keychain', 'keychains'], ['magnet', 'magnets'], ['poster', 'posters']] },
    { place: 'At an art supply shop', items: [['brush', 'brushes'], ['sketchpad', 'sketchpads'], ['canvas', 'canvases'], ['eraser', 'erasers']] },
    { place: 'At a school fundraiser', items: [['tote bag', 'tote bags'], ['bracelet', 'bracelets'], ['brownie', 'brownies'], ['button', 'buttons']] },
  ];
  const admissions = [
    { event: 'a school play', items: [['adult ticket', 'adult tickets'], ['student ticket', 'student tickets']] },
    { event: 'a science museum', items: [['guided tour ticket', 'guided tour tickets'], ['general admission ticket', 'general admission tickets']] },
    { event: 'a skating rink', items: [['evening pass', 'evening passes'], ['afternoon pass', 'afternoon passes']] },
    { event: 'a community concert', items: [['reserved seat ticket', 'reserved seat tickets'], ['lawn ticket', 'lawn tickets']] },
  ];

  const models = [
    { setting: 'A bike shop tracks the total cost of a rental.', measure: 'rental cost', units: 'dollars', interval: 'hour', intervals: 'hours', direction: 1 },
    { setting: 'A hiker starts partway up a trail and climbs at a steady pace.', measure: 'elevation', units: 'meters', interval: 'minute', intervals: 'minutes', direction: 1 },
    { setting: 'A school club adds the same amount to its fundraiser each day.', measure: 'amount raised', units: 'dollars', interval: 'day', intervals: 'days', direction: 1 },
    { setting: 'Water flows out of a tank at a constant rate.', measure: 'amount of water in the tank', units: 'liters', interval: 'minute', intervals: 'minutes', direction: -1 },
    { setting: 'A shop uses the same number of fabric rolls each day.', measure: 'remaining inventory', units: 'rolls', interval: 'day', intervals: 'days', direction: -1 },
    { setting: 'A café sells one batch of muffins at a steady rate throughout the morning.', measure: 'remaining inventory', units: 'muffins', interval: 'hour', intervals: 'hours', direction: -1 },
  ];

  globalThis.SATMath = { variables, shops, admissions, models };
})();
