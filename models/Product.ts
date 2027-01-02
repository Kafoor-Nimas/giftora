import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProductImage {
  url: string;
  publicId: string;
  isPrimary: boolean;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  category: mongoose.Types.ObjectId;
  shortDescription?: string;
  description: string;
  regularPrice: number;
  discountPrice?: number | null;
  images: IProductImage[];
  stockQuantity: number;
  isAvailable: boolean;
  sizeOptions: string[];
  colorOptions: string[];
  material: string;
  occasions: string[];
  personalizationEnabled: boolean;
  personalizationInstructions: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: {
  type: String,
  required: true,
  unique: true,
  lowercase: true,
  trim: true,
},
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    shortDescription: { type: String, maxlength: 200, default: "" },
    description: { type: String, required: true },
    regularPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    discountPrice: {
      type: Number,
      default: null,
      min: 0,
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
        isPrimary: { type: Boolean, default: false },
      },
    ],
    stockQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    isAvailable: { type: Boolean, default: true },
    sizeOptions: [{ type: String }],
    colorOptions: [{ type: String }],
    material: { type: String, default: "" },
    occasions: [{ type: String }],
    personalizationEnabled: { type: Boolean, default: false },
    personalizationInstructions: { type: String, default: "" },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

export default Product;
