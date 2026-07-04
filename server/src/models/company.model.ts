import { Schema, model, Types, InferSchemaType } from "mongoose";

const CompanySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    website: {
      type: String,
      default: null,
    },

    logo: {
      type: String,
      default: null,
    },

    industry: {
      type: String,
      default: null,
    },

    size: {
      type: String,
      enum: ["1-10", "11-50", "51-200", "201-500", "501+"],
      default: null,
    },

    ownerId: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true, // platform admin can ban via this flag
    },
  },
  { timestamps: true },
);

export const CompanyModel = model("Company", CompanySchema);

export type TCompany = InferSchemaType<typeof CompanySchema>;
