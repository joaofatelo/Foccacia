import { randomUUID } from 'crypto';
import defaultFapi from './fapi-teams-data.mjs';
export default function servicesFunction(data) {

    async function validateUser(username, password) {
        const user = await data.getUserByUsername(username);
        if (!user) {
            return Promise.reject({ code: 'AUTH', message: 'User not found' });
        }
        if (user.password !== password) {
            return Promise.reject({ code: 'AUTH', message: 'Invalid credentials' });
        }
        const { password: _, ...userSafe } = user;
        return userSafe;
    }

    async function getUser(token) {
        if (!token) return Promise.reject({ code: 'AUTH', message: 'Missing token' });
        const parts = token.split(' ');
        const cleanToken = parts.length === 2 ? parts[1] : parts[0];
        
        const user = await data.getUserByToken(cleanToken);
        if (!user) return Promise.reject({ code: 'AUTH', message: 'Invalid token' });
        return user;
    }

    async function createUser(username, password) {
        if (!username || !password) return Promise.reject({ code: 'VALIDATION', message: 'Username and password required' });
        const existing = await data.getUserByUsername(username);
        if (existing) return Promise.reject({ code: 'VALIDATION', message: 'Username already exists' });

        const newUser = { username, password, token: randomUUID() };
        return data.createUser(newUser);
    }

    async function getGroups(token) {
        const user = await getUser(token);
        return data.getGroupsByUserId(user.token); 
    }

    async function createGroup(token, { name, description, competition, season }) {
        const user = await getUser(token);
        if (!name || !competition || !season) {
            return Promise.reject({ code: 'VALIDATION', message: 'Missing required fields' });
        }
        const newGroup = {
            userId: user.token,
            name,
            description: description || "",
            competition,
            season,
            players: []
        };
        return data.createGroup(newGroup);
    }

    async function getGroupDetails(token, groupId) {
        const user = await getUser(token);
        const group = await data.getGroupById(groupId);

        if (!group) return Promise.reject({ code: 'NOT_FOUND', message: 'Group not found' });
        if (group.userId !== user.token) return Promise.reject({ code: 'AUTH', message: 'Not authorized' });

        return group;
    }

    async function updateGroup(token, groupId, { name, description }) {
        await getGroupDetails(token, groupId); // Verifica autorização
        return data.updateGroup(groupId, name, description);
    }

    async function deleteGroup(token, groupId) {
        await getGroupDetails(token, groupId); // Verifica autorização
        return data.deleteGroup(groupId);
    }

    async function addPlayerToGroup(token, groupId, playerInfo, fapi = defaultFapi) {
        const group = await getGroupDetails(token, groupId);
        
        if (group.players.length >= 11) {
            return Promise.reject({ code: 'VALIDATION', message: 'Group is full (max 11)' });
        }
        const alreadyExists = group.players.find(p => String(p.playerId) === String(playerInfo.playerId));
        if (alreadyExists) {
            return Promise.reject({ code: 'VALIDATION', message: 'Player already in group' });
        }

        const allTeams = await fapi.getTeams(group.competition, group.season);
        const realTeam = allTeams.find(t => String(t.teamCode) === String(playerInfo.teamId));
        
        if (!realTeam) {
            return Promise.reject({ code: 'VALIDATION', message: `Team invalid for this competition` });
        }

        const realPlayer = realTeam.squad.find(p => String(p.playerId) === String(playerInfo.playerId));
        if (!realPlayer) {
            return Promise.reject({ code: 'VALIDATION', message: `Player not found in team` });
        }

        const calculateAge = (dob) => {
            if (!dob) return 0;
            const diff = Date.now() - new Date(dob).getTime();
            return Math.abs(new Date(diff).getUTCFullYear() - 1970);
        };

        const newPlayer = {
            playerId: realPlayer.playerId,
            playerName: realPlayer.name,       
            teamId: realTeam.teamCode,
            teamName: realTeam.teamName,       
            position: realPlayer.position,
            nationality: realPlayer.nationality || "Unknown",
            age: calculateAge(realPlayer.dateOfBirth)
        };
        return data.addPlayerToGroup(groupId, newPlayer);
    }

    async function removePlayerFromGroup(token, groupId, playerId) {
        await getGroupDetails(token, groupId); // Auth check
        return data.removePlayerFromGroup(groupId, playerId);
    }
    
    async function getCompetitions(fapi = defaultFapi) {
        return fapi.getCompetitions();
    }

    async function getTeams(competitionCode, season, fapi = defaultFapi) {
        return fapi.getTeams(competitionCode, season);
    }

    return {
        validateUser,
        createUser,
        getGroups,
        createGroup,
        getGroupDetails,
        updateGroup,
        deleteGroup,
        addPlayerToGroup,
        removePlayerFromGroup,
        getCompetitions,
        getTeams
    };
}