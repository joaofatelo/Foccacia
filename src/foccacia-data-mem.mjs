import { randomUUID } from 'crypto';

const users = [];   // { username, token }
const groups = [];  // { id, userId, name, description, competition, season, players: []}

//user 

export function getUserByToken(token) {
    const user = users.find(u => u.token === token);
    return Promise.resolve(user);
}

export function getUserByUsername(username) {
    const user = users.find(u => u.username === username);
    return Promise.resolve(user);
}

export function createUser(user) {
    users.push(user);
    return Promise.resolve(user);
}

//group 

export function createGroup(group) {
    group.id = randomUUID();
    groups.push(group);
    return Promise.resolve(group);
}

export function getGroupsByUserId(userId) {
    const userGroups = groups.filter(g => g.userId === userId);
    return Promise.resolve(userGroups);
}

export function getGroupById(groupId) {
    const group = groups.find(g => g.id === groupId);
    return Promise.resolve(group);
}

export function updateGroup(groupId, newName, newDescription) {
    const group = groups.find(g => g.id === groupId);
    if (group) {
        if (newName) group.name = newName;
        if (newDescription) group.description = newDescription;
    }
    return Promise.resolve(group);
}

export function deleteGroup(groupId) {
    const index = groups.findIndex(g => g.id === groupId);
    if (index !== -1) {
        groups.splice(index, 1);
        return Promise.resolve(true);
    }
    return Promise.resolve(false);
}

//player
export function addPlayerToGroup(groupId, player) {
    const group = groups.find(g => g.id === groupId);
    if (group) {
        group.players.push(player);
    }
    return Promise.resolve(player);
}

export function removePlayerFromGroup(groupId, playerId) {
    const group = groups.find(g => g.id === groupId);
    if (group) {
        const index = group.players.findIndex(p => String(p.playerId) === String(playerId));
        if (index !== -1) {
            group.players.splice(index, 1);
        }
    }
    return Promise.resolve();
}

export default {
    getUserByToken,
    getUserByUsername,
    createUser,
    createGroup,
    getGroupsByUserId,
    getGroupById,
    updateGroup,
    deleteGroup,
    addPlayerToGroup,
    removePlayerFromGroup
};