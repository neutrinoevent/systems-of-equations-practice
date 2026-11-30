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

  globalThis.SATMath = { variables, shops, admissions };
})();
