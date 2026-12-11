
import Registration from "../models/Registration.js";

// Get all participants registered for this organization
export const getParticipants = async (req, res) => {
  try {
    const participants = await Registration.find({
      organization: req.organizationId
    })
      .populate("event", "eventName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: participants.length,
      participants
    });
  } catch (error) {
    console.error("Get participants error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch participants."
    });
  }
};
