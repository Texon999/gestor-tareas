const Task = require('../models/Task');

const VALID_STATUSES = ['pending', 'in-progress', 'done'];

async function createTask(req, res) {
  try {
    const { title, description, status } = req.body;

    if (!title || !title.trim()) return res.status(400).json({ error: 'El título es requerido' });
    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'El status debe ser pending, in-progress o done' });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() || '',
      status: status || 'pending',
      userId: req.user.id
    });

    return res.status(201).json({
      id: task._id,
      title: task.title,
      description: task.description,
      status: task.status,
      userId: task.userId,
      createdAt: task.createdAt
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function getTasks(req, res) {
  try {
    const tasks = await Task.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json(
      tasks.map(t => ({ id: t._id, title: t.title, description: t.description, status: t.status, createdAt: t.createdAt }))
    );
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function updateTask(req, res) {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body;

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'El status debe ser pending, in-progress o done' });
    }

    const task = await Task.findOne({ _id: id, userId: req.user.id });
    if (!task) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (status !== undefined) task.status = status;

    await task.save();

    return res.status(200).json({
      id: task._id,
      title: task.title,
      description: task.description,
      status: task.status,
      createdAt: task.createdAt
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

async function deleteTask(req, res) {
  try {
    const { id } = req.params;

    const task = await Task.findOneAndDelete({ _id: id, userId: req.user.id });
    if (!task) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    return res.status(200).json({ message: 'Tarea eliminada' });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

module.exports = { createTask, getTasks, updateTask, deleteTask };
