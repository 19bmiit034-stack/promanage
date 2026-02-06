const { Repository, ProjectMember, ActivityLog, User } = require('../models');
const axios = require('axios');
const { Op } = require('sequelize');
const { processCommitMessage } = require('../utils/commitLinker');
const pipelineController = require('./pipeline.controller');

// Helper: Get GitHub Headers
const getGithubHeaders = () => ({
    headers: {
        'Authorization': `token ${process.env.GITHUB_ACCESS_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json'
    }
});

// Helper: Extract Owner/Repo from URL
const parseRepoUrl = (url) => {
    const cleanUrl = url.replace(/\.git$/, '');
    const parts = cleanUrl.split('/');
    return {
        owner: parts[parts.length - 2],
        repo: parts[parts.length - 1]
    };
};

/**
 * 1. GET BRANCHES (Updated for Empty Repo Handling)
 */
exports.getBranches = async (req, res) => {
    try {
        const { repoId } = req.params;
        const repository = await Repository.findByPk(repoId);
        if (!repository) return res.status(404).json({ message: 'Repository not found' });

        const { owner, repo } = parseRepoUrl(repository.repoUrl);
        const apiUrl = `https://api.github.com/repos/${owner}/${repo}/branches`;

        const response = await axios.get(apiUrl, getGithubHeaders());
        const branches = response.data.map(b => b.name);
        res.json(branches);
    } catch (err) {
        // Handle Empty Repository Case
        if (err.response && err.response.status === 404 && err.response.data.message === 'This repository is empty.') {
            return res.json([]); // Return empty list instead of error
        }
        console.error("GitHub API Error:", err.message);
        res.status(500).json({ error: 'Failed to fetch branches' });
    }
};

/**
 * 2. GET REPO FILE TREE (Updated for Empty Repo Handling)
 */
exports.getRepoContents = async (req, res) => {
    try {
        const { repoId } = req.params;
        const { path = '', ref = 'main' } = req.query;

        const repository = await Repository.findByPk(repoId);
        if (!repository) return res.status(404).json({ message: 'Repository not found' });

        const { owner, repo } = parseRepoUrl(repository.repoUrl);

        // If ref is undefined or empty (because no branches exist), don't pass it
        const queryParams = ref && ref !== 'undefined' ? `?ref=${ref}` : '';
        const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}${queryParams}`;

        const response = await axios.get(apiUrl, getGithubHeaders());

        if (Array.isArray(response.data)) {
            const sortedData = response.data.sort((a, b) => {
                if (a.type === b.type) return a.name.localeCompare(b.name);
                return a.type === 'dir' ? -1 : 1;
            });
            res.json(sortedData);
        }else{
            res.json([response.data]);
        }
    } catch (err) {
        //  Handle Empty Repository Case
        if (err.response && err.response.status === 404 && err.response.data.message === 'This repository is empty.') {
            return res.json([]); // Return empty list
        }
        console.error("GitHub API Error:", err.response?.data || err.message);
        res.status(500).json({ error: 'Failed to fetch repository contents' });
    }
};

/**
 * 3. GET FILE CONTENT (Updated for Branch Support)
 */
exports.getFileContent = async (req, res) => {
    try {
        const { repoId } = req.params;
        const { path, ref = 'main' } = req.query; // Default to main

        if (!path) return res.status(400).json({ message: "File path is required" });

        const repository = await Repository.findByPk(repoId);
        if (!repository) return res.status(404).json({ message: 'Repository not found' });

        const { owner, repo } = parseRepoUrl(repository.repoUrl);
        // Add ?ref=branchName
        const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${ref}`;

        const response = await axios.get(apiUrl, getGithubHeaders());

        if (response.data.content) {
            const content = Buffer.from(response.data.content, 'base64').toString('utf-8');
            res.json({ content, size: response.data.size, name: response.data.name });
        } else {
            res.json({ content: "", message: "Empty file" });
        }
    } catch (err) {
        res.status(500).json({ error: 'Failed to read file' });
    }
};

/**
 * 4. GET COMMITS (Updated for Branch Support)
 */
exports.getRepoCommits = async (req, res) => {
    try {
        const { repoId } = req.params;
        const { sha = 'main' } = req.query; // 'sha' parameter filters by branch/commit

        const repository = await Repository.findByPk(repoId);
        if (!repository) return res.status(404).json({ message: 'Repository not found' });

        const { owner, repo } = parseRepoUrl(repository.repoUrl);
        // Add ?sha=branchName
        const apiUrl = `https://api.github.com/repos/${owner}/${repo}/commits?sha=${sha}`;

        const response = await axios.get(apiUrl, getGithubHeaders());

        const commits = response.data.map(c => ({
            sha: c.sha,
            message: c.commit.message,
            author: c.commit.author.name,
            date: c.commit.author.date,
            avatar: c.author?.avatar_url
        }));

        res.json(commits);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch commits' });
    }
};

/**
 * LINK A REPOSITORY (PM ONLY)
 */
exports.addRepository = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { name, repoUrl } = req.body;

        const member = await ProjectMember.findOne({
            where: { projectId, userId: req.user.id, role: 'PROJECT_MANAGER' }
        });

        if (!member && req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Only Project Managers can link repositories' });
        }

        const repo = await Repository.create({ projectId, name, repoUrl });

        await ActivityLog.create({
            projectId,
            userId: req.user.id,
            action: 'REPO_LINKED',
            message: `Linked code repository: ${name}`
        });

        res.status(201).json(repo);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

/**
 * GET LINKED REPOSITORIES (ANY MEMBER)
 */
exports.getRepositories = async (req, res) => {
    try {
        const { projectId } = req.params;

        const member = await ProjectMember.findOne({
            where: { projectId, userId: req.user.id }
        });

        if (!member) {
            return res.status(403).json({ message: 'You are not a member of this project' });
        }

        const repos = await Repository.findAll({
            where: { projectId },
            order: [['createdAt', 'DESC']]
        });

        res.json(repos);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

/**
 * UNLINK REPOSITORY (PM ONLY)
 */
exports.removeRepository = async (req, res) => {
    try {
        const { repoId } = req.params;
        const repo = await Repository.findByPk(repoId);
        if (!repo) return res.status(404).json({ message: 'Repository not found' });

        const member = await ProjectMember.findOne({
            where: { projectId: repo.projectId, userId: req.user.id, role: 'PROJECT_MANAGER' }
        });

        if (!member && req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Only PM can unlink repositories' });
        }

        await repo.destroy();

        await ActivityLog.create({
            projectId: repo.projectId,
            userId: req.user.id,
            action: 'REPO_UNLINKED',
            message: `Unlinked repository: ${repo.name}`
        });

        res.json({ message: 'Repository unlinked successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

/**
 * 5. HANDLE GITHUB WEBHOOKS (Public Route)
 * Triggers when a 'push' happens on GitHub
 */
exports.handleWebhook = async (req, res) => {
    try {
        const io = req.app.get('io');
        const event = req.headers['x-github-event'];
        const payload = req.body;

        if (event === 'ping') {
            return res.status(200).json({ message: 'Ping received successfully' });
        }

        if (event === 'push') {
            const repoUrl = payload.repository.html_url; // e.g. https://github.com/user/repo
            const branchRef = payload.ref; // e.g. refs/heads/main
            const branchName = branchRef.replace('refs/heads/', '');
            const commits = payload.commits; // Array of commits in this push

            // Find the repository in our DB
            const repo = await Repository.findOne({
                where: {
                    repoUrl: {
                        [Op.like]: `%${payload.repository.full_name}%`
                    }
                }
            });

            if (repo) {
                console.log(`Received push for ${repo.name} on branch ${branchName}`);

                // 1. Real-time updates (Existing Logic)
                const io = req.app.get('io');
                if (io) {
                    io.to(repo.projectId).emit('repo_updated', {
                        repoId: repo.id,
                        branch: branchName,
                        message: `New code pushed to ${branchName}`,
                        pusher: payload.pusher.name
                    });
                }

                // 2. NEW: Process Smart Commits 
                // Loop through all new commits to find keywords
                for (const commit of commits) {
                    const user = await User.findOne({ where: { email: commit.author.email } });
                    const userId = user ? user.id : null;

                    await processCommitMessage(commit, repo.projectId, userId, io);
                }

                // 3. NEW: Trigger CI Pipeline (Only for the latest commit of the push)
                if (commits.length > 0) {
                    const latestCommit = commits[commits.length - 1]; // Head commit

                    // Call the trigger function
                    pipelineController.triggerPipeline(
                        repo.id,
                        branchName,
                        latestCommit.id,
                        latestCommit.message,
                        io
                    );
                }

            } else {
                console.log('Repo not found in DB for URL:', repoUrl);
            }
        }

        res.status(200).json({ success: true });
    } catch (err) {
        console.error('Webhook Error:', err);
        res.status(500).json({ error: 'Webhook failed' });
    }
};


/**
 * 3. GET FILE CONTENT (Updated to return SHA)
 */
exports.getFileContent = async (req, res) => {
    try {
        const { repoId } = req.params;
        const { path, ref = 'main' } = req.query;

        if (!path) return res.status(400).json({ message: "File path is required" });

        const repository = await Repository.findByPk(repoId);
        if (!repository) return res.status(404).json({ message: 'Repository not found' });

        const { owner, repo } = parseRepoUrl(repository.repoUrl);
        const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${ref}`;

        const response = await axios.get(apiUrl, getGithubHeaders());

        if (response.data.content) {
            const content = Buffer.from(response.data.content, 'base64').toString('utf-8');
            res.json({
                content,
                size: response.data.size,
                name: response.data.name,
                sha: response.data.sha
            });
        } else {
            res.json({ content: "", message: "Empty file" });
        }
    } catch (err) {
        res.status(500).json({ error: 'Failed to read file' });
    }
};

/**
 * 6. UPDATE FILE CONTENT (New: Commit Changes)
 */
exports.updateFileContent = async (req, res) => {
    try {
        const { repoId } = req.params;
        const { path, content, message, branch, sha } = req.body;

        const repository = await Repository.findByPk(repoId);
        if (!repository) return res.status(404).json({ message: 'Repository not found' });

        const { owner, repo } = parseRepoUrl(repository.repoUrl);
        const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;

        // GitHub API requires content to be Base64 encoded
        const contentBase64 = Buffer.from(content).toString('base64');

        const payload = {
            message: message || `Update ${path} via ProManage`,
            content: contentBase64,
            sha: sha, // The blob SHA of the file we are replacing
            branch: branch || 'main'
        };

        await axios.put(apiUrl, payload, getGithubHeaders());

        // Log this action
        await ActivityLog.create({
            projectId: repository.projectId,
            userId: req.user.id,
            action: 'CODE_COMMIT',
            message: `Updated file ${path} on branch ${branch}`
        });

        res.json({ success: true, message: 'File updated successfully' });
    } catch (err) {
        console.error("GitHub Commit Error:", err.response?.data || err.message);
        res.status(500).json({
            error: err.response?.data?.message || 'Failed to commit changes'
        });
    }
};


/**
 * 7. CREATE BRANCH
 */
exports.createBranch = async (req, res) => {
    try {
        const { repoId } = req.params;
        const { newBranchName, baseBranch = 'main' } = req.body;

        const repository = await Repository.findByPk(repoId);
        if (!repository) return res.status(404).json({ message: 'Repository not found' });

        const { owner, repo } = parseRepoUrl(repository.repoUrl);

        // Step A: Get SHA of the base branch (e.g., latest commit of main)
        const baseRefUrl = `https://api.github.com/repos/${owner}/${repo}/git/ref/heads/${baseBranch}`;
        const baseRefRes = await axios.get(baseRefUrl, getGithubHeaders());
        const baseSha = baseRefRes.data.object.sha;

        // Step B: Create new Reference (Branch)
        const createRefUrl = `https://api.github.com/repos/${owner}/${repo}/git/refs`;
        await axios.post(createRefUrl, {
            ref: `refs/heads/${newBranchName}`,
            sha: baseSha
        }, getGithubHeaders());

        await ActivityLog.create({
            projectId: repository.projectId,
            userId: req.user.id,
            action: 'BRANCH_CREATE',
            message: `Created branch ${newBranchName} from ${baseBranch}`
        });

        res.status(201).json({ success: true, message: `Branch ${newBranchName} created` });
    } catch (err) {
        console.error("Create Branch Error:", err.response?.data || err.message);
        res.status(500).json({ error: err.response?.data?.message || 'Failed to create branch' });
    }
};

/**
 * 8. DELETE BRANCH
 */
exports.deleteBranch = async (req, res) => {
    try {
        const { repoId, branchName } = req.params;

        // Safety check
        if (branchName === 'main' || branchName === 'master') {
            return res.status(400).json({ message: "Cannot delete default branch" });
        }

        const repository = await Repository.findByPk(repoId);
        if (!repository) return res.status(404).json({ message: 'Repository not found' });

        const { owner, repo } = parseRepoUrl(repository.repoUrl);

        // GitHub API: DELETE /repos/{owner}/{repo}/git/refs/heads/{branch}
        const deleteUrl = `https://api.github.com/repos/${owner}/${repo}/git/refs/heads/${branchName}`;
        await axios.delete(deleteUrl, getGithubHeaders());

        await ActivityLog.create({
            projectId: repository.projectId,
            userId: req.user.id,
            action: 'BRANCH_DELETE',
            message: `Deleted branch ${branchName}`
        });

        res.json({ success: true, message: `Branch ${branchName} deleted` });
    } catch (err) {
        console.error("Delete Branch Error:", err.response?.data || err.message);
        res.status(500).json({ error: 'Failed to delete branch' });
    }
};

/**
 * 9. GET COMMIT DETAILS (Diffs)
 */
exports.getCommitDetails = async (req, res) => {
    try {
        const { repoId, sha } = req.params;

        const repository = await Repository.findByPk(repoId);
        if (!repository) return res.status(404).json({ message: 'Repository not found' });

        const { owner, repo } = parseRepoUrl(repository.repoUrl);

        // GitHub API: Get a single commit
        const apiUrl = `https://api.github.com/repos/${owner}/${repo}/commits/${sha}`;
        const response = await axios.get(apiUrl, getGithubHeaders());

        const data = response.data;

        // Simplify payload for frontend
        const commitData = {
            sha: data.sha,
            message: data.commit.message,
            author: data.commit.author.name,
            date: data.commit.author.date,
            stats: data.stats, // { total, additions, deletions }
            files: data.files.map(f => ({
                filename: f.filename,
                status: f.status, // modified, added, removed
                additions: f.additions,
                deletions: f.deletions,
                patch: f.patch // This is the actual Diff text
            }))
        };

        res.json(commitData);
    } catch (err) {
        console.error("Fetch Commit Error:", err.message);
        res.status(500).json({ error: 'Failed to fetch commit details' });
    }
};

/**
 * 10. LIST PULL REQUESTS
 */
exports.getPullRequests = async (req, res) => {
    try {
        const { repoId } = req.params;
        const { state = 'open' } = req.query; // 'open', 'closed', 'all'

        const repository = await Repository.findByPk(repoId);
        if (!repository) return res.status(404).json({ message: 'Repository not found' });

        const { owner, repo } = parseRepoUrl(repository.repoUrl);
        const apiUrl = `https://api.github.com/repos/${owner}/${repo}/pulls?state=${state}`;

        const response = await axios.get(apiUrl, getGithubHeaders());

        // Simplify payload
        const prs = response.data.map(pr => ({
            number: pr.number,
            title: pr.title,
            user: pr.user.login,
            avatar: pr.user.avatar_url,
            state: pr.state,
            created_at: pr.created_at,
            head: pr.head.ref,
            base: pr.base.ref
        }));

        res.json(prs);
    } catch (err) {
        console.error("List PRs Error:", err.message);
        res.status(500).json({ error: 'Failed to fetch pull requests' });
    }
};

/**
 * 11. CREATE PULL REQUEST
 */
exports.createPullRequest = async (req, res) => {
    try {
        const { repoId } = req.params;
        const { title, body, head, base } = req.body;

        const repository = await Repository.findByPk(repoId);
        if (!repository) return res.status(404).json({ message: 'Repository not found' });

        const { owner, repo } = parseRepoUrl(repository.repoUrl);
        const apiUrl = `https://api.github.com/repos/${owner}/${repo}/pulls`;

        const response = await axios.post(apiUrl, {
            title,
            body,
            head,
            base
        }, getGithubHeaders());

        await ActivityLog.create({
            projectId: repository.projectId,
            userId: req.user.id,
            action: 'PR_CREATE',
            message: `Created PR #${response.data.number}: ${title}`
        });

        res.status(201).json(response.data);
    } catch (err) {
        console.error("Create PR Error:", err.response?.data || err.message);
        res.status(500).json({ error: err.response?.data?.errors?.[0]?.message || 'Failed to create PR' });
    }
};

/**
 * 12. GET PR DETAILS (Files & Diff)
 */
exports.getPullRequestDetails = async (req, res) => {
    try {
        const { repoId, number } = req.params;

        const repository = await Repository.findByPk(repoId);
        if (!repository) return res.status(404).json({ message: 'Repository not found' });

        const { owner, repo } = parseRepoUrl(repository.repoUrl);

        // 1. Get PR Info
        const prRes = await axios.get(`https://api.github.com/repos/${owner}/${repo}/pulls/${number}`, getGithubHeaders());

        // 2. Get Changed Files (Diffs)
        const filesRes = await axios.get(`https://api.github.com/repos/${owner}/${repo}/pulls/${number}/files`, getGithubHeaders());

        const prData = {
            ...prRes.data,
            changed_files_data: filesRes.data.map(f => ({
                filename: f.filename,
                status: f.status,
                additions: f.additions,
                deletions: f.deletions,
                patch: f.patch
            }))
        };

        res.json(prData);
    } catch (err) {
        console.error("Get PR Details Error:", err.message);
        res.status(500).json({ error: 'Failed to fetch PR details' });
    }
};

/**
 * 13. MERGE PULL REQUEST
 */
exports.mergePullRequest = async (req, res) => {
    try {
        const { repoId, number } = req.params;
        const { commit_title, merge_method = 'merge' } = req.body; // merge, squash, rebase

        const repository = await Repository.findByPk(repoId);
        if (!repository) return res.status(404).json({ message: 'Repository not found' });

        const { owner, repo } = parseRepoUrl(repository.repoUrl);
        const apiUrl = `https://api.github.com/repos/${owner}/${repo}/pulls/${number}/merge`;

        await axios.put(apiUrl, {
            commit_title,
            merge_method
        }, getGithubHeaders());

        await ActivityLog.create({
            projectId: repository.projectId,
            userId: req.user.id,
            action: 'PR_MERGE',
            message: `Merged PR #${number}`
        });

        res.json({ success: true, message: 'Pull Request Merged Successfully' });
    } catch (err) {
        if (err.response && (err.response.status === 405 || err.response.status === 422)) {
            return res.status(409).json({
                error: 'Merge Conflict: Please resolve conflicts locally in VS Code and push again.'
            });
        }

        console.error("Merge PR Error:", err.response?.data || err.message);
        res.status(500).json({ error: err.response?.data?.message || 'Failed to merge PR' });
    }
};
