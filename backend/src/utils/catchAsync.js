/**
 * Wrapper pour gérer les erreurs asynchrones dans les controllers
 * @param {Function} fn - Fonction asynchrone du controller
 * @returns {Function}
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = catchAsync;
