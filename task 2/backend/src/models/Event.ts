import mongoose, { Document, Schema, Model, Types } from 'mongoose';

export type EventStatus = 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';

export interface IEvent extends Document {
  _id: Types.ObjectId;
  title: string;
  description: string;
  category: string;
  date: string; // ISO date string YYYY-MM-DD or full date
  startTime: string; // e.g. "10:00"
  endTime: string; // e.g. "17:00"
  venue: string;
  location: string;
  organizer: Types.ObjectId | any;
  capacity: number;
  registrationCount: number;
  image?: string;
  status: EventStatus;
  availableSeats?: number;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters']
    },
    category: {
      type: String,
      required: [true, 'Event category is required'],
      trim: true
    },
    date: {
      type: String,
      required: [true, 'Event date is required']
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required']
    },
    endTime: {
      type: String,
      required: [true, 'End time is required']
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true
    },
    organizer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Organizer is required']
    },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1']
    },
    registrationCount: {
      type: Number,
      default: 0,
      min: [0, 'Registration count cannot be negative']
    },
    image: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'],
      default: 'UPCOMING'
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete (ret as any).__v;
        return ret;
      }
    },
    toObject: {
      virtuals: true
    }
  }
);

// Virtual property for available seats
eventSchema.virtual('availableSeats').get(function (this: IEvent) {
  const remaining = (this.capacity || 0) - (this.registrationCount || 0);
  return Math.max(0, remaining);
});

// Index for search and filtering
eventSchema.index({ title: 'text', description: 'text', category: 'text', location: 'text' });
eventSchema.index({ date: 1, status: 1 });
eventSchema.index({ organizer: 1 });

export const Event: Model<IEvent> = mongoose.model<IEvent>('Event', eventSchema);
