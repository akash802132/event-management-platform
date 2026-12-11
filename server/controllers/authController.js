
import Organization from "../models/Organization.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const registerOrganization = async (req, res) => {
  try {
    const { organizationName, email, password } = req.body;

    // Check whether all fields are provided
    if (!organizationName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all fields."
      });
    }

    // Check password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters."
      });
    }

    // Check whether email already exists
    const existingOrganization = await Organization.findOne({
      email
    });

    if (existingOrganization) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    // Encrypt the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create organization
    const organization = await Organization.create({
      organizationName,
      email,
      password: hashedPassword
    });

    // Generate login token
    const token = jwt.sign(
      { id: organization._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(201).json({
      success: true,
      message: "Organization registered successfully!",
      token,
      organization: {
        id: organization._id,
        organizationName: organization.organizationName,
        email: organization.email
      }
    });

  } catch (error) {
    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error during registration."
    });
  }
};

export const loginOrganization = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter email and password."
      });
    }

    const organization = await Organization.findOne({
      email: email.toLowerCase().trim()
    });

    if (!organization) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      organization.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const token = jwt.sign(
      { id: organization._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      organization: {
        id: organization._id,
        organizationName: organization.organizationName,
        email: organization.email
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error during login."
    });
  }
};

export const getCurrentOrganization = async (req, res) => {
  try {
    const organization = await Organization.findById(
      req.organizationId
    ).select("-password");

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found."
      });
    }

    res.status(200).json({
      success: true,
      organization
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch organization."
    });
  }
};
