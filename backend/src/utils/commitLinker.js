const { Task, ActivityLog } = require('../models');

/**
 * Scans commit messages for keywords like "Fixes #123" or "Updates #123"
 */
//  Added 'io' parameter
exports.processCommitMessage = async (commit, projectId, userId, io) => {
    const message = commit.message;
    const authorName = commit.author.name;

    // Regex to find patterns: (Keyword) space? (#ID)
    // Supports: Fix, Fixes, Fixed, Close, Closes, Closed, Update, Updates, Updated
    const regex = /(fix|fixes|fixed|close|closes|closed|update|updates|updated)\s+#(\d+)/gi;

    let match;
    while ((match = regex.exec(message)) !== null) {
        const keyword = match[1].toLowerCase();
        const taskId = match[2];

        try {
            // 1. Find the task in this project
            const task = await Task.findOne({ where: { id: taskId, projectId } });
            
            if (task) {
                let newStatus = null;
                let actionText = '';

                // 2. Determine Action
                if (['fix', 'fixes', 'fixed', 'close', 'closes', 'closed'].includes(keyword)) {
                    newStatus = 'Done'; // Ensure this matches your DB enum (DONE, QA, etc.)
                    actionText = 'completed';
                } else if (['update', 'updates', 'updated'].includes(keyword)) {
                    if (task.status === 'To Do' || task.status === 'Backlog') newStatus = 'In Progress';
                    actionText = 'updated';
                }

                // 3. Update Task Status (if changed)
                if (newStatus && task.status !== newStatus) {
                    await task.update({ status: newStatus });
                    console.log(`✅ Auto-updated Task #${taskId} to ${newStatus}`);

                    //  Emit Event (Now 'io' is defined)
                    if (io) {
                        io.to(parseInt(projectId)).emit('task_updated', {
                            taskId: task.id,
                            newStatus: newStatus,
                            message: `Task #${taskId} moved to ${newStatus} by commit`
                        });
                    }
                }

                // 4. Log Activity
                await ActivityLog.create({
                    projectId,
                    userId: userId || null, 
                    action: 'CODE_COMMIT',
                    message: `${authorName} ${actionText} task #${taskId} via commit`,
                    taskId: task.id
                });
            }
        } catch (err) {
            console.error(`Failed to process smart link for Task #${taskId}`, err);
        }
    }
};