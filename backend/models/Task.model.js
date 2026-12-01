const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  title:    { type: String, required: true, trim: true, maxlength: 200 },
  desc:     { type: String, trim: true, maxlength: 1000, default: '' },
  emoji:    { type: String, default: '📌' },

  category: { type: String, enum: ['Study','Work','Personal','Other'], default: 'Other' },
  priority: { type: String, enum: ['low','medium','high'], default: 'medium' },

  due:      { type: Date, default: null },
  completed:{ type: Boolean, default: false },
  completedAt: { type: Date, default: null },

  order:    { type: Number, default: 0 }, // for drag-and-drop persistence
  tags:     [{ type: String, trim: true }],

  reminder: {
    enabled: { type: Boolean, default: false },
    time:    { type: Date, default: null },
    sent:    { type: Boolean, default: false },
  },
}, { timestamps: true });

// Virtual: isOverdue
taskSchema.virtual('isOverdue').get(function() {
  if (!this.due || this.completed) return false;
  return new Date(this.due) < new Date();
});

// Auto-set completedAt
taskSchema.pre('save', function(next) {
  if (this.isModified('completed')) {
    this.completedAt = this.completed ? new Date() : null;
  }
  next();
});

taskSchema.set('toJSON', { virtuals: true });

// Indexes for fast querying
taskSchema.index({ user: 1, completed: 1 });
taskSchema.index({ user: 1, priority: 1 });
taskSchema.index({ user: 1, due: 1 });
taskSchema.index({ user: 1, category: 1 });

module.exports = mongoose.model('Task', taskSchema);
