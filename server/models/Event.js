
import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true
    },

    eventName: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      required: true
    },

    eventDate: {
      type: Date,
      required: true
    },

    startTime: {
      type: String,
      required: true
    },

    endTime: {
      type: String,
      required: true
    },

    venue: {
      type: String,
      required: true
    },

    location: {
      type: String,
      required: true
    },

    eventMode: {
      type: String,
      enum: ["Online", "Offline"],
      required: true
    },

    organizerName: {
      type: String,
      required: true
    },

    organizerEmail: {
      type: String,
      required: true
    },

    ticketCapacity: {
      type: Number,
      required: true,
      min: 1
    },

    registrationCount: {
      type: Number,
      default: 0
    },

    status: {
      type: String,
      enum: ["Draft", "Published", "Closed"],
      default: "Draft"
    }
  },
  {
    timestamps: true
  }
);

const Event = mongoose.model("Event", eventSchema);

export default Event;
