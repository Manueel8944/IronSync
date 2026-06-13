import Posts from "../models/Posts.js";
import Users from "../models/Users.js";
import Friendships from "../models/Friendships.js";

const POST_POPULATE = [
  {
    path: "userId",
    model: "Users",
    select: "username xp profilePicture",
  },
  {
    path: "comments.userId",
    model: "Users",
    select: "username",
  },
];

function formatPost(post, currentUserId) {
  const uid = currentUserId?.toString();
  return {
    ...post,
    likesCount: post.likes?.length ?? 0,
    commentsCount: post.comments?.length ?? 0,
    isLiked: post.likes?.some((l) => l.toString() === uid) ?? false,
    isOwn:
      post.userId?._id?.toString() === uid || post.userId?.toString() === uid,
    // No mandamos el array completo de likes al cliente
    likes: undefined,
  };
}

// Listar el feed global (publico)
export const getFeed = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const skip = (page - 1) * limit;

    const posts = await Posts.find({ visibility: "public" })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate(POST_POPULATE)
      .lean();

    const total = await Posts.countDocuments({ visibility: "public" });

    res.json({
      posts: posts.map((p) => formatPost(p, req.user.id)),
      pagination: {
        page,
        limit,
        total,
        hasMore: skip + posts.length < total,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Feed de amigos
export const getFriendsFeed = async (req, res) => {
  try {
    const myId = String(req.user.id);

    const accepted = await Friendships.find({
      $or: [{ requester: myId }, { recipient: myId }],
      status: "accepted",
    }).lean();

    const friendIds = accepted.map((f) =>
      String(f.requester) === myId ? f.recipient : f.requester,
    );

    const allowedUsers = [...friendIds, myId];

    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const skip = (page - 1) * limit;

    const query = {
      userId: { $in: allowedUsers },
      visibility: { $in: ["public", "friends"] },
    };

    const posts = await Posts.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate(POST_POPULATE)
      .lean();

    const total = await Posts.countDocuments(query);

    res.json({
      posts: posts.map((p) => formatPost(p, req.user.id)),
      pagination: { page, limit, total, hasMore: skip + posts.length < total },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Crear post
export const createPost = async (req, res) => {
  try {
    const { content, mediaUrl, workoutId, workoutSnapshot, visibility } =
      req.body;

    if (!content && !mediaUrl && !workoutId) {
      return res
        .status(400)
        .json({ message: "El post necesita contenido, imagen o entreno." });
    }

    const post = await Posts.create({
      userId: req.user.id,
      content,
      mediaUrl,
      workoutId: workoutId || null,
      workoutSnapshot: workoutSnapshot || null,
      visibility: visibility || "public",
    });

    const populated = await post.populate(POST_POPULATE);
    res.status(201).json(formatPost(populated.toObject(), req.user.id));
  } catch (err) {
    console.error("CREATE POST ERROR:", err); // <-- ya está, pero comprueba que lo ves
    res.status(500).json({ message: err.message });
  }
};

// Borrar post
export const deletePost = async (req, res) => {
  try {
    const post = await Posts.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: "Post no encontrado" });
    if (String(post.userId) !== String(req.user.id))
      return res.status(403).json({ message: "No autorizado" });

    await post.deleteOne();
    res.json({ message: "Post eliminado" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Dar like y quitar a un post
export const toggleLike = async (req, res) => {
  try {
    const post = await Posts.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: "Post no encontrado" });

    const uid = req.user.id.toString();
    const liked = post.likes.map((l) => l.toString()).includes(uid);

    if (liked) {
      post.likes = post.likes.filter((l) => l.toString() !== uid);
    } else {
      post.likes.push(req.user.id);
    }

    await post.save();
    res.json({ liked: !liked, likesCount: post.likes.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Añadir comentario a un post
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim())
      return res.status(400).json({ message: "Comentario vacío" });

    const post = await Posts.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: "Post no encontrado" });

    post.comments.push({ userId: req.user.id, text: text.trim() });
    await post.save();

    const newComment = post.comments[post.comments.length - 1];
    const user = await Users.findById(req.user.id).select("username").lean();

    res.status(201).json({
      _id: newComment._id,
      text: newComment.text,
      createdAt: newComment.createdAt,
      user: { _id: req.user.id, username: user?.username },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Borrar comentario de un post
export const deleteComment = async (req, res) => {
  try {
    const post = await Posts.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: "Post no encontrado" });

    const comment = post.comments.id(req.params.commentId);
    if (!comment)
      return res.status(404).json({ message: "Comentario no encontrado" });

    const isOwner = String(comment.userId) === String(req.user.id);
    const isPostOwner = String(post.userId) === String(req.user.id);
    if (!isOwner && !isPostOwner)
      return res.status(403).json({ message: "No autorizado" });

    comment.deleteOne();
    await post.save();
    res.json({ message: "Comentario eliminado" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Ver post especifico
export const getPostById = async (req, res) => {
  try {
    const post = await Posts.findById(req.params.postId)
      .populate(POST_POPULATE)
      .lean();

    if (!post) return res.status(404).json({ message: "Post no encontrado" });

    res.json(formatPost(post, req.user.id));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
