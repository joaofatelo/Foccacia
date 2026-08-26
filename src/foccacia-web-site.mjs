export default function webSiteFunction(services) {
    function getToken(req) {
        return req.user && req.user.token;
    }

    function getHome(req, res){
        res.render('home', {title: 'Foccacia APP'});
    }

    async function getCompetitions(req, res){
        try {
            const competitions = await services.getCompetitions();
            res.render('competitionsList', {competitions});
        } catch (err) {
            res.render('error', {error: err});
        }
    }

    async function getGroups(req, res) {
        try {
            const token = getToken(req); // Token do utilizador logado
            const groups = await services.getGroups(token);
            res.render('groupList', { groups });
        } catch (err) {
            res.render('error', { error: err });
        }
    }

    async function getGroupDetails(req, res) {
        try {
            const token = getToken(req);
            const group = await services.getGroupDetails(token, req.params.groupId);
            res.render('groupDetails', { group });
        } catch (err) {
            res.render('error', { error: err });
        }
    }

    function createGroupForm(req, res) {
        res.render('createGroup');
    }

async function createGroup(req, res) {
        try {
            const token = getToken(req);
            const { name, description, competition, season } = req.body;
            const newGroup = await services.createGroup(token, { name, description, competition, season: parseInt(season) });
            // Redireciona para a página de detalhes do novo grupo
            res.redirect(`/site/groups/${newGroup.id}`);
        } catch (err) {
            res.render('error', { error: err });
        }
    }

    async function updateGroup(req, res) {
        try {
            const token = getToken(req);
            const { groupId } = req.params;
            const { name, description } = req.body;
            await services.updateGroup(token, groupId, { name, description });
            res.redirect(`/site/groups/${groupId}`);
        } catch (err) {
            res.render('error', { error: err });
        }
    }

    async function deleteGroup(req, res) {
        try {
            const token = getToken(req);
            const { groupId } = req.params;
            await services.deleteGroup(token, groupId);
            res.redirect('/site/groups');
        } catch (err) {
            res.render('error', { error: err });
        }
    }

    async function addPlayer(req, res) {
        try {
            const token = getToken(req);
            const groupId = req.params.groupId;
            const playerInfo = {
                playerId: parseInt(req.body.playerId),
                teamId: parseInt(req.body.teamId),
                name: req.body.playerName,
                teamName: req.body.teamName,
                position: req.body.position
            };
            await services.addPlayerToGroup(token, groupId, playerInfo);
            res.redirect(`/site/groups/${groupId}`);
        } catch (err) {
            console.log(err);
            res.render('error', { error: err });
        }
    }

    async function getAddPlayerView(req, res) {
        try {
            const token = getToken(req);
            const { groupId } = req.params;
            const { teamId } = req.query;

            const group = await services.getGroupDetails(token, groupId);
            const allTeams = await services.getTeams(group.competition, group.season);

            let players = [];
            let selectedTeamName = "";
            if (teamId) {
                const team = allTeams.find(t => String(t.teamCode) === String(teamId));
                if (team) {
                    players = team.squad;
                    selectedTeamName = team.teamName;
                }
            }

            res.render('addPlayer', { 
                group, 
                teams: allTeams, 
                players, 
                selectedTeamId: teamId,
                selectedTeamName
            });
        } catch (err) {
            console.log(err);
            res.render('error', { error: err });
        }
    }

    async function removePlayer(req, res) {
        try {
            const token = getToken(req);
            const { groupId, playerId } = req.params;
            await services.removePlayerFromGroup(token, groupId, playerId);
            res.redirect(`/site/groups/${groupId}`);
        } catch (err) {
            res.render('error', { error: err });
        }
    }

    return {
        getHome,
        getCompetitions,
        getGroups,
        getGroupDetails,
        createGroupForm,
        createGroup,
        updateGroup,
        deleteGroup,
        addPlayer,
        getAddPlayerView,
        removePlayer
    };
}