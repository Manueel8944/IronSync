import Users from "../models/Users.js";
import Friendships from "../models/Friendships.js";
import Workouts from "../models/Workouts.js";

// Buscar los usuarios y ver el estado actual (amigos etc..)
export const getAllUsers = async (req, res) => {
  try {
    const myId = String(req.user.id || req.user._id);
    const search = req.query.search?.trim() || "";

    const query = {
      _id: { $ne: myId },
      ...(search && { username: { $regex: search, $options: "i" } }),
    };

    const [users, friendships] = await Promise.all([
      Users.find(query).select("username xp").limit(50).lean(),
      Friendships.find({
        $or: [{ requester: myId }, { recipient: myId }],
      }).lean(),
    ]);

    const fMap = {};
    for (const f of friendships) {
      const other =
        String(f.requester) === myId
          ? String(f.recipient)
          : String(f.requester);
      fMap[other] = f;
    }

    const result = users.map((u) => {
      const id = String(u._id);
      const f = fMap[id];
      let status = "none";
      if (f) {
        if (f.status === "accepted") status = "friend";
        else if (f.status === "pending") {
          status =
            String(f.requester) === myId ? "sent" : "received";
        }
      }
      return { ...u, status };
    });

    res.json({ users: result });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Error en el servidor" });
  }
};

// Solicitudes recibidas pendientes
export const getRequests = async (req, res) => {
  try {
    const myId = req.user.id || req.user._id;

    const pending = await Friendships.find({
      recipient: myId,
      status: "pending",
    })
      .populate("requester", "username xp")
      .lean();

    const requests = pending.map((f) => ({
      ...f.requester,
      friendshipId: f._id,
    }));

    res.json({ requests });
  } catch (e) {
    res.status(500).json({ message: "Error en el servidor" });
  }
};

// Lista de amigos aceptados
export const getMyFriends = async (req, res) => {
  try {
    const myId = String(req.user.id || req.user._id);

    const accepted = await Friendships.find({
      $or: [{ requester: myId }, { recipient: myId }],
      status: "accepted",
    })
      .populate("requester", "username xp")
      .populate("recipient", "username xp")
      .lean();

    const friends = accepted.map((f) =>
      String(f.requester._id) === myId ? f.recipient : f.requester,
    );

    res.json({ friends });
  } catch (e) {
    res.status(500).json({ message: "Error en el servidor" });
  }
};

// Enviar solicitud de amistad
export const sendRequest = async (req, res) => {
  try {
    const myId = String(req.user.id || req.user._id);
    const targetId = req.params.targetId;

    if (myId === targetId)
      return res.status(400).json({ message: "No puedes añadirte a ti mismo" });

    const exists = await Friendships.findOne({
      $or: [
        { requester: myId, recipient: targetId },
        { requester: targetId, recipient: myId },
      ],
    });

    if (exists) {
      if (exists.status === "accepted")
        return res.status(400).json({ message: "Ya sois amigos" });
      if (exists.status === "pending")
        return res.status(400).json({ message: "Solicitud ya existe" });
      // Si fue rechazada antes, la reabrimos
      exists.status = "pending";
      exists.requester = myId;
      exists.recipient = targetId;
      await exists.save();
      return res.json({ message: "Solicitud enviada" });
    }

    await Friendships.create({ requester: myId, recipient: targetId });
    res.json({ message: "Solicitud enviada" });
  } catch (e) {
    res.status(500).json({ message: "Error en el servidor" });
  }
};

// Aceptar solicitud
export const acceptRequest = async (req, res) => {
  try {
    const myId = String(req.user.id || req.user._id);
    const requesterId = req.params.requesterId;

    const friendship = await Friendships.findOne({
      requester: requesterId,
      recipient: myId,
      status: "pending",
    });

    if (!friendship)
      return res.status(404).json({ message: "Solicitud no encontrada" });

    friendship.status = "accepted";
    await friendship.save();

    res.json({ message: "Solicitud aceptada" });
  } catch (e) {
    res.status(500).json({ message: "Error en el servidor" });
  }
};

// Rechazar solicitud
export const rejectRequest = async (req, res) => {
  try {
    const myId = String(req.user.id || req.user._id);
    const requesterId = req.params.requesterId;

    await Friendships.findOneAndDelete({
      requester: requesterId,
      recipient: myId,
      status: "pending",
    });

    res.json({ message: "Solicitud rechazada" });
  } catch (e) {
    res.status(500).json({ message: "Error en el servidor" });
  }
};

// Eliminar amigo
export const removeFriend = async (req, res) => {
  try {
    const myId = String(req.user.id || req.user._id);
    const friendId = req.params.friendId;

    await Friendships.findOneAndDelete({
      $or: [
        { requester: myId, recipient: friendId },
        { requester: friendId, recipient: myId },
      ],
      status: "accepted",
    });

    res.json({ message: "Amigo eliminado" });
  } catch (e) {
    res.status(500).json({ message: "Error en el servidor" });
  }
};

// Conseguir el perfil de un usuario
export const getPublicProfile = async (req, res) => {
  try {
    const userId = req.params.userId;
    const user = await Users.findById(userId)
      .select("-password -email")
      .lean();

    if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

    const workouts = await Workouts.find({ userId: user._id });
    const workoutsCount = workouts.length;
    const totalVolume = workouts.reduce((acc, w) => acc + (w.totalVolume ?? 0), 0);

    const today = new Date(); today.setHours(0, 0, 0, 0);
    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const day = new Date(today); day.setDate(day.getDate() - i);
      const hasWorkout = workouts.some((w) => {
        const d = new Date(w.createdAt); d.setHours(0, 0, 0, 0);
        return d.getTime() === day.getTime();
      });
      if (hasWorkout) streak++;
      else if (i > 0) break;
    }

    // Número de amigos desde Friendships
    const friendsCount = await Friendships.countDocuments({
      $or: [{ requester: userId }, { recipient: userId }],
      status: "accepted",
    });

    res.json({ user: { ...user, workoutsCount, totalVolume, streak, friendsCount } });
  } catch (e) {
    res.status(500).json({ message: "Error en el servidor" });
  }
};