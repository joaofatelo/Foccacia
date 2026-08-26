// foccacia-web-api.mjs

export default function webApiFunction(services) {

    // competition
    function getCompetitions(req, res) {
        services.getCompetitions()
            .then(list => res.status(200).json(list))
            .catch(err => {
                console.error(err);
                res.status(500).json({ message: 'Internal Server Error' });
            });
    }

    function getTeams(req, res) {
        const { competitionCode } = req.params;
        const { season } = req.query;

        services.getTeams(competitionCode, season)
            .then(list => res.status(200).json(list))
            .catch(err => {
                console.error(err);
                res.status(500).json({ message: 'Internal Server Error' });
            });
    }

    // favorite groups
    function createGroup(req, res) {
        const token = req.header('Authorization');
        const { name, description, competition, season } = req.body;

        services.createGroup(token, { name, description, competition, season })
            .then(group => res.status(201).json(group))
            .catch(err => {
                console.error(err);
                res.status(err.code === 'AUTH' ? 401 : 400).json({ message: err.message });
            });
    }

    function updateGroup(req, res) {
        const token = req.header('Authorization');
        const { groupId } = req.params;
        const { name, description } = req.body;

        services.updateGroup(token, groupId, { name, description })
            .then(group => res.status(200).json(group))
            .catch(err => {
                console.error(err);
                res.status(err.code === 'AUTH' ? 401 : 400).json({ message: err.message });
            });
    }

    function getGroups(req, res) {
        const token = req.header('Authorization');

        services.getGroups(token)
            .then(groups => res.status(200).json(groups))
            .catch(err => {
                console.error(err);
                res.status(err.code === 'AUTH' ? 401 : 400).json({ message: err.message });
            });
    }

    function deleteGroup(req, res) {
        const token = req.header('Authorization');
        const { groupId } = req.params;

        services.deleteGroup(token, groupId)
            .then(() => res.status(204).end())
            .catch(err => {
                console.error(err);
                res.status(err.code === 'AUTH' ? 401 : 400).json({ message: err.message });
            });
    }

    function getGroupDetails(req, res) {
        const token = req.header('Authorization');
        const { groupId } = req.params;

        services.getGroupDetails(token, groupId)
            .then(group => {
                if (!group) return res.status(404).json({ message: 'group not found' });
                res.status(200).json(group);
            })
            .catch(err => {
                console.error(err);
                if (err.code === 'AUTH') {
                    res.status(401).json({ message: err.message });
                } else if (err.code === 'NOT_FOUND') {
                    res.status(404).json({ message: err.message });
                } else {
                    res.status(400).json({ message: err.message });
                }
            });
    }

    // players
    function addPlayerToGroup(req, res) {
        const token = req.header('Authorization');
        const { groupId } = req.params;
        const { playerId, playerName, teamId, teamName } = req.body;

        services.addPlayerToGroup(token, groupId, { playerId, playerName, teamId, teamName })
            .then(player => res.status(201).json(player))
            .catch(err => {
                console.error(err);
                res.status(err.code === 'AUTH' ? 401 : 400).json({ message: err.message });
            });
    }

    function removePlayerFromGroup(req, res) {
        const token = req.header('Authorization');
        const { groupId, playerId } = req.params;

        services.removePlayerFromGroup(token, groupId, playerId)
            .then(() => res.status(204).end())
            .catch(err => {
                console.error(err);
                res.status(err.code === 'AUTH' ? 401 : 400).json({ message: err.message });
            });
    }

    // user
    function createUser(req, res) {
        const { username } = req.body;

        services.createUser(username)
            .then(user => res.status(201).json(user))
            .catch(err => {
                console.error(err);
                res.status(400).json({ message: err.message });
            });
    }
    
    return {
        getCompetitions,
        getTeams,
        createGroup,
        updateGroup,
        getGroups,
        deleteGroup,
        getGroupDetails,
        addPlayerToGroup,
        removePlayerFromGroup,
        createUser
    };
}