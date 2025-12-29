// middleware/auth.js

const auth = (req, res, next) => {
  // Expect frontend to send userId in body, headers, or query
  const userId = req.body.userId || req.headers["x-user-id"] || req.query.userId;

  if (!userId) {
    console.log(userId);
    return res.status(401).json({ message: "Unauthorized: No userId provided" });
  }
  // Attach userId to request object for route handlers
  req.userId = userId;
  next();
};

export default auth;
