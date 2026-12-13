import mongoose from 'mongoose';
import { Schema, model, type InferSchemaType, type Model } from 'mongoose';

const permissionSchema = new Schema(
  {
    schoolId: {
      type: Schema.Types.ObjectId,
      ref: 'School',
      default: null,
      index: true,
    },
    key: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxLength: 120,
    },
    name: { type: String, required: true, trim: true, maxLength: 160 },
    description: { type: String, trim: true, maxLength: 500 },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true, versionKey: '__v', collection: 'permissions' },
);

permissionSchema.index(
  { schoolId: 1, key: 1 },
  { unique: true, partialFilterExpression: { deletedAt: null } },
);

export type PermissionDocument = InferSchemaType<typeof permissionSchema>;
export const PermissionModel =
  (mongoose.models.Permission as Model<PermissionDocument> | undefined) ??
  model<PermissionDocument>('Permission', permissionSchema);
