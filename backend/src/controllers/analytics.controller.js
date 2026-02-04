const { Task, Sprint, ProjectMember } = require('../models');
const { Op } = require('sequelize');

exports.getBurndownData = async (req, res) => {
  try {
    const { sprintId } = req.params;

    // 1. Fetch Sprint Info
    const sprint = await Sprint.findByPk(sprintId);
    if (!sprint) {
      return res.status(404).json({ message: 'Sprint not found' });
    }

    const member = await ProjectMember.findOne({
      where: { 
        projectId: sprint.projectId, 
        userId: req.user.id          
      }
    });
    // 2. Fetch All Tasks in Sprint
    const tasks = await Task.findAll({
      where: { sprintId }
    });

    if (!member) {
      return res.status(403).json({ message: 'Access denied. You are not a member of this project.' });
    }
    
    // 3. Calculate Total Scope (Sum of Story Points)
    const totalPoints = tasks.reduce((sum, task) => sum + (task.storyPoints || 1), 0);

    // 4. Generate Date Range (Day by Day)
    const startDate = new Date(sprint.startDate);
    const endDate = new Date(sprint.endDate);
    
    // Safety check: if dates are invalid
    if (isNaN(startDate) || isNaN(endDate)) {
        return res.status(400).json({ message: "Invalid Sprint Dates" });
    }

    const dateLabels = [];
    const idealTrend = [];
    const actualRemaining = [];

    const oneDay = 24 * 60 * 60 * 1000;
    // Total duration in days (inclusive)
    const totalDays = Math.round(Math.abs((endDate - startDate) / oneDay)) + 1;
    
    // Ideal burn rate per day
    const pointsPerDay = totalPoints / (totalDays - 1 > 0 ? totalDays - 1 : 1); 

    let currentIdeal = totalPoints;

    // Loop through each day of the sprint
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      // Format date as YYYY-MM-DD for labels
      const dateStr = d.toISOString().split('T')[0];
      dateLabels.push(dateStr);

      // --- Ideal Trend Logic ---
      // Ensure we don't go below 0
      idealTrend.push(Math.max(0, Math.round(currentIdeal * 10) / 10)); 
      currentIdeal -= pointsPerDay;

      // --- Actual Remaining Logic ---
      // We only plot actual data up to "today". Future dates get 'null'.
      // A task is "burned" if status is DONE and updatedAt <= end of current day 'd'
      
      const endOfDay = new Date(d);
      endOfDay.setHours(23, 59, 59, 999);

      if (endOfDay <= new Date() || endOfDay.toDateString() === new Date().toDateString()) {
          const pointsCompleted = tasks.reduce((sum, task) => {
            const taskUpdated = new Date(task.updatedAt);
            // Check if task is DONE and was marked done by this point in time
            if (task.status === 'DONE' && taskUpdated <= endOfDay) {
              return sum + (task.storyPoints || 1);
            }
            return sum;
          }, 0);

          actualRemaining.push(totalPoints - pointsCompleted);
      } else {
          actualRemaining.push(null);
      }
    }

    res.json({
      dates: dateLabels,
      ideal: idealTrend,
      actual: actualRemaining,
      totalScope: totalPoints
    });

  } catch (err) {
    console.error("Burndown Error:", err);
    res.status(500).json({ error: err.message });
  }
};