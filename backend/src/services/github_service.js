const { Octokit } = require("@octokit/rest");

class GitHubService {
    constructor(accessToken) {
        this.octokit = new Octokit({ auth: accessToken });
    }

    async getUserRepositories() {
        try {
            const { data } = await this.octokit.rest.repos.listForAuthenticatedUser({
                sort: 'updated',
                per_page: 100
            });
            return data;
        } catch (error) {
            console.error('Error fetching GitHub repos:', error);
            throw error;
        }
    }

    async getRepositoryDetails(owner, repo) {
        try {
            const { data } = await this.octokit.rest.repos.get({ owner, repo });
            return data;
        } catch (error) {
            console.error('Error fetching repo details:', error);
            throw error;
        }
    }

    async createPullRequest(owner, repo, title, body, head, base) {
        try {
            const { data } = await this.octokit.rest.pulls.create({
                owner,
                repo,
                title,
                body,
                head,
                base
            });
            return data;
        } catch (error) {
            console.error('Error creating PR:', error);
            throw error;
        }
    }

    async getRepoContent(owner, repo, path) {
        try {
            const { data } = await this.octokit.rest.repos.getContent({ owner, repo, path });
            return data;
        } catch (error) {
            console.error('Error fetching repo content:', error);
            throw error;
        }
    }
}

module.exports = GitHubService;
