
import Registration from "../models/Registration.js";
import Event from "../models/Event.js";
import { randomUUID } from "crypto";

export const createRegistration = async (req, res) => {
  try {
    const { eventId, participantName, email, phone } = req.body;

    // Validate required fields
    if (!eventId || !participantName || !email) {
      return res.status(400).json({
        message: "Event, participant name and email are required."
      });
    }

    // Find a published event
    const event = await Event.findOne({
      _id: eventId,
      status: "Published"
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found or registration is unavailable."
      });
    }

    // Check event capacity
    if (event.registrationCount >= event.ticketCapacity) {
      return res.status(400).json({
        message: "Sorry, this event is fully booked."
      });
    }

    // Check whether this email is already registered
    const existingRegistration = await Registration.findOne({
      event: eventId,
      email: email.trim().toLowerCase()
    });

    if (existingRegistration) {
      return res.status(409).json({
        message: "This email is already registered for this event."
      });
    }

    // Generate a unique registration ID
    const registrationId = `EVT-${randomUUID()
      .replace(/-/g, "")
      .slice(0, 10)
      .toUpperCase()}`;

    // Save participant registration
    const registration = await Registration.create({
      event: eventId,
      organization: event.organization,
      registrationId,
      participantName: participantName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone || ""
    });

    // Update event registration count
    event.registrationCount += 1;
    await event.save();

    return res.status(201).json({
      message: "Registration successful!",
      registration: {
        registrationId: registration.registrationId,
        participantName: registration.participantName,
        email: registration.email,
        eventName: event.eventName
      }
    });
  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "This email is already registered for this event."
      });
    }

    return res.status(500).json({
      message: "Server error while registering."
    });
  }
};
