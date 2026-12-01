const Task = require('../models/Task.model');

// GET /api/tasks  — with filtering, sorting, search
exports.getTasks = async (req, res, next) => {
  try {
    const { filter, category, priority, search, sort, page = 1, limit = 50 } = req.query;
    const query = { user: req.user.id };

    // Filter
    if (filter === 'completed') query.completed = true;
    else if (filter === 'pending') query.completed = false;
    else if (filter === 'today') {
      const start = new Date(); start.setHours(0,0,0,0);
      const end   = new Date(); end.setHours(23,59,59,999);
      query.due = { $gte: start, $lte: end };
    } else if (filter === 'overdue') {
      query.completed = false;
      query.due = { $lt: new Date() };
    }

    if (category) query.category = category;
    if (priority)  query.priority = priority;
    if (search)    query.title = { $regex: search, $options: 'i' };

    // Sort
    const sortMap = {
      created: { createdAt: -1 },
      due:     { due: 1 },
      priority:{ priority: -1 },
      alpha:   { title: 1 },
      order:   { order: 1 },
    };
    const sortObj = sortMap[sort] || sortMap.created;

    const skip = (Number(page) - 1) * Number(limit);
    const [tasks, total] = await Promise.all([
      Task.find(query).sort(sortObj).skip(skip).limit(Number(limit)),
      Task.countDocuments(query),
    ]);

    res.json({ tasks, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
};

// POST /api/tasks
exports.createTask = async (req, res, next) => {
  try {
    const { title, desc, emoji, category, priority, due, tags, reminder } = req.body;
    if (!title) return res.status(400).json({ message: '⚠️ Title is required' });

    const task = await Task.create({
      user: req.user.id,
      title, desc, emoji, category, priority,
      due: due || null,
      tags: tags || [],
      reminder: reminder || {},
      order: Date.now(),
    });

    res.status(201).json({ message: '✨ Task created!', task });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/:id
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task });
  } catch (err) {
    next(err);
  }
};

// PUT /api/tasks/:id
exports.updateTask = async (req, res, next) => {
  try {
    const allowed = ['title','desc','emoji','category','priority','due','completed','tags','reminder','order'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      updates,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: '✏️ Task updated!', task });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: '🗑️ Task deleted' });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/tasks/:id/toggle
exports.toggleComplete = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    task.completed = !task.completed;
    await task.save();
    res.json({ message: task.completed ? '🎉 Task completed!' : '↩️ Marked incomplete', task });
  } catch (err) {
    next(err);
  }
};

// PUT /api/tasks/reorder  — bulk order update after drag-drop
exports.reorderTasks = async (req, res, next) => {
  try {
    const { order } = req.body; // array of { id, order }
    if (!Array.isArray(order)) return res.status(400).json({ message: 'Invalid order payload' });

    const ops = order.map(({ id, order: ord }) => ({
      updateOne: { filter: { _id: id, user: req.user.id }, update: { order: ord } }
    }));
    await Task.bulkWrite(ops);
    res.json({ message: '🔀 Order saved!' });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/stats
exports.getStats = async (req, res, next) => {
  try {
    const uid = req.user.id;
    const today = new Date(); today.setHours(0,0,0,0);
    const end   = new Date(); end.setHours(23,59,59,999);

    const [total, completed, overdue, dueToday, byCategory, byPriority] = await Promise.all([
      Task.countDocuments({ user: uid }),
      Task.countDocuments({ user: uid, completed: true }),
      Task.countDocuments({ user: uid, completed: false, due: { $lt: today } }),
      Task.countDocuments({ user: uid, due: { $gte: today, $lte: end } }),
      Task.aggregate([{ $match:{ user: uid } }, { $group:{ _id:'$category', count:{$sum:1} } }]),
      Task.aggregate([{ $match:{ user: uid } }, { $group:{ _id:'$priority', count:{$sum:1} } }]),
    ]);

    res.json({
      total, completed, pending: total - completed,
      overdue, dueToday,
      completionRate: total ? Math.round(completed / total * 100) : 0,
      byCategory: Object.fromEntries(byCategory.map(x => [x._id, x.count])),
      byPriority: Object.fromEntries(byPriority.map(x => [x._id, x.count])),
    });
  } catch (err) {
    next(err);
  }
};
