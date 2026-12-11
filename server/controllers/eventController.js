
import Event from "../models/Event.js";

// Create a new event
export const createEvent = async (req, res) => {
  try {
    const {
      eventName,
      description,
      category,
      eventDate,
      startTime,
      endTime,
      venue,
      location,
      eventMode,
      organizerName,
      organizerEmail,
      ticketCapacity
    } = req.body;

    if (
      !eventName ||
      !description ||
      !category ||
      !eventDate ||
      !startTime ||
      !endTime ||
      !venue ||
      !location ||
      !eventMode ||
      !organizerName ||
      !organizerEmail ||
      ticketCapacity === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required event details."
      });
    }

    if (
      !Number.isInteger(Number(ticketCapacity)) ||
      Number(ticketCapacity) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Ticket capacity must be a positive whole number."
      });
    }

    if (!["Online", "Offline"].includes(eventMode)) {
      return res.status(400).json({
        success: false,
        message: "Event mode must be Online or Offline."
      });
    }

    const newEvent = await Event.create({
      organization: req.organizationId,
      eventName,
      description,
      category,
      eventDate,
      startTime,
      endTime,
      venue,
      location,
      eventMode,
      organizerName,
      organizerEmail,
      ticketCapacity: Number(ticketCapacity)
    });

    res.status(201).json({
      success: true,
      message: "Event created successfully!",
      event: newEvent
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to create event."
    });
  }
};


// Get events belonging to the logged-in organization
export const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({
      organization: req.organizationId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: events.length,
      events
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch events."
    });
  }
};
// Update event details
export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const allowedFields = [
      "eventName",
      "description",
      "category",
      "eventDate",
      "startTime",
      "endTime",
      "venue",
      "location",
      "eventMode",
      "organizerName",
      "organizerEmail",
      "ticketCapacity"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No event details provided."
      });
    }

    if (
      updates.ticketCapacity !== undefined &&
      (
        !Number.isInteger(Number(updates.ticketCapacity)) ||
        Number(updates.ticketCapacity) < 1
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Ticket capacity must be a positive whole number."
      });
    }

    if (
      updates.eventMode !== undefined &&
      !["Online", "Offline"].includes(updates.eventMode)
    ) {
      return res.status(400).json({
        success: false,
        message: "Event mode must be Online or Offline."
      });
    }

    if (updates.ticketCapacity !== undefined) {
      updates.ticketCapacity = Number(updates.ticketCapacity);
    }

    const event = await Event.findOneAndUpdate(
      {
        _id: id,
        organization: req.organizationId
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Event updated successfully!",
      event
    });
  } catch (error) {
    console.error("Update event error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update event."
    });
  }
};


// Update event status
export const updateEventStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!["Draft", "Published", "Closed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event status."
      });
    }

    const event = await Event.findOneAndUpdate(
      {
        _id: id,
        organization: req.organizationId
      },
      { status },
      {
        new: true,
        runValidators: true
      }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found."
      });
    }

    res.status(200).json({
      success: true,
      message: `Event status updated to ${status}.`,
      event
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update event status."
    });
  }
};


// Get a published event for public visitors
export const getPublicEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findOne({
      _id: id,
      status: "Published"
    }).select("-organization");

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found or not available."
      });
    }

    res.status(200).json({
      success: true,
      event
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid event ID."
    });
  }
};
