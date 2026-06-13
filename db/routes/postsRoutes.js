import { Router } from "express";
import { verifyToken } from "../middlewares/verifyToken.js";
import {
  getFeed,
  getFriendsFeed,
  createPost,
  deletePost,
  toggleLike,
  addComment,
  deleteComment,
  getPostById
} from "../controllers/postsController.js";

const router = Router();

// Todas las rutas requieren autenticación
router.use(verifyToken);

// Feed
router.get("/", getFeed);                       
router.get("/friends", getFriendsFeed);        

// Posts
router.get("/:postId", getPostById);
router.post("/", createPost);                   
router.delete("/:postId", deletePost);        

// Comentarios y likes
router.post("/:postId/like", toggleLike);       
router.post("/:postId/comment", addComment);    
router.delete(                                
  "/:postId/comment/:commentId",
  deleteComment
);

export default router;