const mongoose = require('mongoose');
const { CATEGORIES, PRIORITIES, STATUSES } = require('../constants/issue.constants');

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title must be at most 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [5000, 'Description must be at most 5000 characters'],
    },
    category: { type: String, enum: CATEGORIES, required: [true, 'Category is required'] },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    status: { type: String, enum: STATUSES, default: 'Open' },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    priorityRank: { type: Number, select: false }, // derived, used only for sorting
  },
  { timestamps: true }
);

issueSchema.index({ createdAt: -1 });

issueSchema.pre('validate', function () {
  if (this.isNew || this.isModified('priority')) {
    this.priorityRank = PRIORITIES.indexOf(this.priority);
  }
});

module.exports = mongoose.model('Issue', issueSchema);