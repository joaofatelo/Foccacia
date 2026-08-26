const baseURL = "http://localhost:9200/";

function handleResponse(response) {
    if (!response.ok) return Promise.reject({ code: response.status, message: response.statusText });
    return response.json();
}

//users
function createUser(user) {
    return fetch(baseURL + `users/_doc?refresh=wait_for`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user)
    })
    .then(handleResponse)
    .then(result => ({ ...user, id: result._id }));
}

function getUserByToken(token) {
    return fetch(baseURL + `users/_search?q=token:"${token}"`, { headers: { "Accept": "application/json" } })
    .then(handleResponse)
    .then(body => {
        if (body.hits.hits.length === 0) return undefined;
        const t = body.hits.hits[0];
        return { ...t._source, id: t._id };
    });
}

function getUserByUsername(username) {
    return fetch(baseURL + `users/_search?q=username:"${username}"`, { headers: { "Accept": "application/json" } })
    .then(handleResponse)
    .then(body => {
        if (body.hits.hits.length === 0) return undefined;
        const t = body.hits.hits[0];
        return { ...t._source, id: t._id };
    });
}

//groups
function createGroup(group) {
    const { id, ...groupData } = group; 
    return fetch(baseURL + `groups/_doc?refresh=wait_for`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(groupData)
    })
    .then(handleResponse)
    .then(result => ({ ...groupData, id: result._id }));
}

function getGroupsByUserId(userToken) {
    return fetch(baseURL + `groups/_search?q=userId:"${userToken}"&size=100`, { headers: { "Accept": "application/json" } })
    .then(handleResponse)
    .then(body => body.hits.hits.map(h => ({ ...h._source, id: h._id })));
}

function getGroupById(groupId) {
    return fetch(baseURL + `groups/_doc/${groupId}`, { headers: { "Accept": "application/json" } })
    .then(response => {
        if(response.status === 404) return undefined;
        return response.json();
    })
    .then(body => {
        if(!body) return undefined;
        return { ...body._source, id: body._id };
    });
}

function updateGroup(groupId, newName, newDescription) {
    return getGroupById(groupId)
        .then(group => {
            if (!group) return undefined;
            if (newName) group.name = newName;
            if (newDescription) group.description = newDescription;
            const { id, ...doc } = group;

            return fetch(baseURL + `groups/_doc/${groupId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(doc)
            }).then(() => ({ ...doc, id: groupId }));
        });
}

function deleteGroup(groupId) {
    return fetch(baseURL + `groups/_doc/${groupId}`, { method: "DELETE" })
    .then(res => res.status === 200 || res.status === 204);
}

//players
function addPlayerToGroup(groupId, player) {
    return getGroupById(groupId)
        .then(group => {
            if (!group) throw { code: "NOT_FOUND" };
            if (!group.players) group.players = [];
            
            group.players.push(player);
            
            const { id, ...doc } = group;
            return fetch(baseURL + `groups/_doc/${groupId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(doc)
            }).then(() => player);
        });
}

function removePlayerFromGroup(groupId, playerId) {
    return getGroupById(groupId)
        .then(group => {
            if (!group) throw { code: "NOT_FOUND" };
            
            const initialLen = group.players.length;
            group.players = group.players.filter(p => String(p.playerId) !== String(playerId));
            
            if (group.players.length === initialLen) return Promise.resolve();

            const { id, ...doc } = group;
            return fetch(baseURL + `groups/_doc/${groupId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(doc)
            });
        });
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