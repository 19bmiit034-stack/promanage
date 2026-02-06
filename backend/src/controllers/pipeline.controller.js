const { Pipeline, PipelineRun, Repository } = require('../models');
const axios = require('axios');
const fs = require('fs'); 
const path = require('path'); 

// Helper: GitHub Status Update
const updateGithubStatus = async (repoUrl, sha, state, description, targetUrl) => {
    try {
        const cleanUrl = repoUrl.replace(/\.git$/, '');
        const parts = cleanUrl.split('/');
        const owner = parts[parts.length - 2];
        const repo = parts[parts.length - 1];

        await axios.post(
            `https://api.github.com/repos/${owner}/${repo}/statuses/${sha}`,
            {
                state: state,
                description: description,
                context: "ProManage CI/CD", // Updated Context name
                target_url: targetUrl
            },
            {
                headers: {
                    'Authorization': `token ${process.env.GITHUB_ACCESS_TOKEN}`,
                    'Accept': 'application/vnd.github.v3+json'
                }
            }
        );
    } catch (err) {
        console.error("Failed to update GitHub status:", err.message);
    }
};

/**
 * 1. TRIGGER PIPELINE (Called by Webhook)
 */
exports.triggerPipeline = async (repoId, branch, commitSha, commitMessage, io) => {
    try {
        const repository = await Repository.findByPk(repoId);
        if (!repository) return;

        let [pipeline] = await Pipeline.findOrCreate({
            where: { projectId: repository.projectId, name: 'Default CI' },
            defaults: { type: 'CI' }
        });

        const run = await PipelineRun.create({
            pipelineId: pipeline.id,
            commitHash: commitSha,
            branch: branch,
            message: commitMessage,
            status: 'PENDING',
            logs: 'Initializing build...'
        });

        const targetUrl = `http://localhost:3000/projects/${repository.projectId}/pipelines/${run.id}`;
        await updateGithubStatus(repository.repoUrl, commitSha, 'pending', 'Build Started...', targetUrl);

        if (io) io.to(repository.projectId).emit('pipeline_update', { runId: run.id, status: 'PENDING' });

        // --- SIMULATE BUILD PROCESS ---
        setTimeout(async () => {
            await run.update({ status: 'IN_PROGRESS', logs: 'Downloading dependencies...\nRunning tests...' });
            if (io) io.to(repository.projectId).emit('pipeline_update', { runId: run.id, status: 'IN_PROGRESS' });

            setTimeout(async () => {
                const isSuccess = true; 
                
                if (isSuccess) {
                    let logs = run.logs + '\n\n✅ Tests Passed!\nBuild Complete.';
                    let deployStatus = 'NONE';

                    // CD LOGIC: If branch is main, deploy!
                    if (branch === 'main' || branch === 'master') {
                        logs += '\n\n🚀 Starting Deployment to Production...';
                        await run.update({ logs, deploymentStatus: 'DEPLOYING' });
                        if (io) io.to(repository.projectId).emit('pipeline_update', { runId: run.id, status: 'IN_PROGRESS' });

                        // Simulate Deploy Delay (1 sec)
                        await new Promise(r => setTimeout(r, 1000));

                        try {
                            // Create Deployments Folder
                            const deployDir = path.join(__dirname, '../../deployments', `project-${repository.projectId}`);
                            if (!fs.existsSync(deployDir)) {
                                fs.mkdirSync(deployDir, { recursive: true });
                            }

                            // Write "Live" Manifest
                            const manifest = {
                                deployedAt: new Date(),
                                version: commitSha,
                                message: commitMessage,
                                branch: branch
                            };
                            fs.writeFileSync(path.join(deployDir, 'live_version.json'), JSON.stringify(manifest, null, 2));

                            logs += '\n✅ Deployed successfully to Production Environment.';
                            deployStatus = 'DEPLOYED';
                        } catch (e) {
                            logs += `\n❌ Deployment Failed: ${e.message}`;
                            deployStatus = 'FAILED';
                        }
                    }

                    await run.update({ 
                        status: 'SUCCESS', 
                        logs: logs,
                        endTime: new Date(),
                        deploymentStatus: deployStatus
                    });
                    
                    // GitHub gets a specific "Deployed" description if applicable
                    const desc = deployStatus === 'DEPLOYED' ? 'Build Passed & Deployed!' : 'Build Passed!';
                    await updateGithubStatus(repository.repoUrl, commitSha, 'success', desc, targetUrl);

                } else {
                    await run.update({ 
                        status: 'FAILED', 
                        logs: run.logs + '\n\n❌ Tests Failed.',
                        endTime: new Date()
                    });
                    await updateGithubStatus(repository.repoUrl, commitSha, 'failure', 'Build Failed.', targetUrl);
                }

                if (io) io.to(repository.projectId).emit('pipeline_update', { 
                    runId: run.id, 
                    status: isSuccess ? 'SUCCESS' : 'FAILED',
                    // Pass extra data so frontend knows to re-fetch
                    deploymentStatus: isSuccess ? 'DEPLOYED' : 'NONE' 
                });

            }, 5000); 

        }, 2000); 

    } catch (err) {
        console.error("Pipeline Trigger Error:", err);
    }
};

/**
 * 2. GET PIPELINE HISTORY (API)
 */
exports.getProjectPipelines = async (req, res) => {
    try {
        const { projectId } = req.params;
        
        // Get all pipelines and their runs
        const pipelines = await Pipeline.findAll({
            where: { projectId },
            include: [{
                model: PipelineRun,
                limit: 10, // Last 10 runs
                order: [['createdAt', 'DESC']]
            }]
        });

        res.json(pipelines);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

/**
 * 3. GET RUN DETAILS (API)
 */
exports.getPipelineRun = async (req, res) => {
    try {
        const { runId } = req.params;
        const run = await PipelineRun.findByPk(runId);
        if(!run) return res.status(404).json({error: "Run not found"});
        res.json(run);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};