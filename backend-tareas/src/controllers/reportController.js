const Task = require('../models/Task');

async function getTasksByUser(req, res) {
  try {
    const results = await Task.aggregate([
      {
        $group: {
          _id: '$userId',
          tasks: {
            $push: {
              id: '$_id',
              title: '$title',
              description: '$description',
              status: '$status',
              createdAt: '$createdAt'
            }
          }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      { $unwind: '$userInfo' },
      {
        $project: {
          _id: 0,
          user: { id: '$userInfo._id', name: '$userInfo.name' },
          taskCount: { $size: '$tasks' },
          tasks: 1
        }
      }
    ]);

    return res.status(200).json(results);
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

module.exports = { getTasksByUser };
