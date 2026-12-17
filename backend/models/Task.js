const mongoose = require('mongoose');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
    // Stored as local calendar date "YYYY-MM-DD" and time "HH:mm" so that deadlines
    // mean the same thing for the user regardless of server timezone.
    dueDate: {
      type: String,
      required: true,
      validate: {
        validator: (v) => DATE_RE.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)),
        message: 'dueDate must be a valid date in YYYY-MM-DD format',
      },
    },
    dueTime: {
      type: String,
      default: '',
      validate: {
        validator: (v) => v === '' || TIME_RE.test(v),
        message: 'dueTime must be in HH:mm format',
      },
    },
    // Owner. Always set from the verified JWT, never from the request body.
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

taskSchema.index({ user: 1, status: 1, dueDate: 1 });
taskSchema.index({ user: 1, createdAt: -1 });

taskSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Task', taskSchema);
