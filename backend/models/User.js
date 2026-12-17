const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    // bcrypt hash. `select: false` keeps it out of every query unless explicitly requested.
    password: { type: String, required: true, select: false },
    themePreference: { type: String, enum: ['light', 'dark'], default: 'light' },
    bio: { type: String, trim: true, maxlength: 200, default: '' },
  },
  { timestamps: true }
);

// Defence in depth: even if the hash is selected, it is stripped from JSON output.
userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
