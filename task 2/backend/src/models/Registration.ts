import mongoose, { Document, Schema, Model, Types } from 'mongoose';

export type RegistrationStatus = 'REGISTERED' | 'CANCELLED';

export interface IRegistration extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId | any;
  event: Types.ObjectId | any;
  registrationDate: Date;
  status: RegistrationStatus;
  createdAt: Date;
  updatedAt: Date;
}

const registrationSchema = new Schema<IRegistration>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required']
    },
    event: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event reference is required']
    },
    registrationDate: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['REGISTERED', 'CANCELLED'],
      default: 'REGISTERED'
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete (ret as any).__v;
        return ret;
      }
    }
  }
);

// CRITICAL REQUIREMENT: Unique compound index on (user + event)
// Prevents duplicate registrations at the database level
registrationSchema.index({ user: 1, event: 1 }, { unique: true });
registrationSchema.index({ user: 1, status: 1 });
registrationSchema.index({ event: 1, status: 1 });

export const Registration: Model<IRegistration> = mongoose.model<IRegistration>(
  'Registration',
  registrationSchema
);
