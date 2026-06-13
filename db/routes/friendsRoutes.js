import express from "express";
import { verifyToken } from "../middlewares/verifyToken.js";
import {
  getAllUsers,
  getRequests,
  getMyFriends,
  sendRequest,
  acceptRequest,
  rejectRequest,
  removeFriend,
  getPublicProfile,
} from "../controllers/friendsController.js";

const router = express.Router();

// Para que todos los endopints requieran auth
router.use(verifyToken);

router.get("/users", getAllUsers);
router.get("/requests", getRequests);
router.get("/my", getMyFriends); 
router.get("/profile/:userId", getPublicProfile);

router.post("/request/:targetId", sendRequest);
router.post("/accept/:requesterId", acceptRequest); 
router.post("/reject/:requesterId", rejectRequest); 
router.delete("/:friendId", removeFriend); 

export default router;