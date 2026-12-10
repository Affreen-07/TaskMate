
const express = require('express');
const router = express.Router();

const Task = require('../models/Task');
const authMiddleware = require('../middleware/authMiddleware');

// Protect all routes below this line
router.use(authMiddleware);

// CREATE TASK
router.post('/', async (req, res) => {
    try {
        const { title } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Task title is required'
            });
        }

        const newTask = new Task({
            title: title.trim(),
            owner: req.userId
        });

        const savedTask = await newTask.save();

        res.status(201).json(savedTask);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// GET ALL TASKS
router.get('/', async (req, res) => {
    try {
        const tasks = await Task.find({
            owner: req.userId
        }).sort({
            createdAt: -1
        });

        res.status(200).json(tasks);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// UPDATE TASK
router.put('/:id', async (req, res) => {
    try {
        const { title, completed } = req.body;

        const updates = {};

        if (title !== undefined) {
            if (typeof title !== 'string' || !title.trim()) {
                return res.status(400).json({
                    message: 'Valid task title is required'
                });
            }
            updates.title = title.trim();
        }

        if (completed !== undefined) {
            if (typeof completed !== 'boolean') {
                return res.status(400).json({
                    message: 'Completed must be true or false'
                });
            }
            updates.completed = completed;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: 'No valid updates provided'
            });
        }

        const updatedTask = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                owner: req.userId
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTask) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        res.status(200).json(updatedTask);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// DELETE TASK
router.delete('/:id', async (req, res) => {
    try {
        const deletedTask = await Task.findOneAndDelete({
            _id: req.params.id,
            owner: req.userId
        });

        if (!deletedTask) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        res.status(200).json({
            message: 'Task deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
