const authService = require("../services/authService");

const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const me = async (req, res, next) => {
  try {
    // req.user es inyectado por authMiddleware
    const user = await authService.getMe(req.user._id);
    res.json(user);
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, me };
