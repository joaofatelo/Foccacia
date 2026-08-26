//npm start em outro terminal
import { expect } from 'chai';

const BASE_URL = 'http://localhost:8080';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

describe('Integration Tests (API End-to-End)', function () {
    this.timeout(10000); 

    let userToken;
    let groupId;

    before(async () => {
        // 1. Criar Utilizador
        const userRes = await fetch(`${BASE_URL}/api/user`, { 
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: `IntUser_${Date.now()}` })
        });

        if (userRes.status !== 201) {
            const err = await userRes.json();
            throw new Error(`Failed to create initial user: ${err.message}`);
        }
        const user = await userRes.json();
        userToken = user.token;
        await delay(1500); 

        // 2. Criar Grupo
        const groupRes = await fetch(`${BASE_URL}/api/favoriteXI`, { 
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${userToken}`
            },
            body: JSON.stringify({
                name: "Integration Test Group",
                description: "Created via automated test",
                competition: "PL",
                season: 2023
            })
        });

        if (groupRes.status !== 201) {
            const err = await groupRes.json();
            throw new Error(`Failed to create group: ${err.message}`);
        }
        
        const group = await groupRes.json();
        groupId = group.id;
    });

    it('GET /api/favoriteXI/:id - Should return group details', async () => {
        const response = await fetch(`${BASE_URL}/api/favoriteXI/${groupId}`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${userToken}` }
        });

        expect(response.status).to.equal(200);
        
        const body = await response.json();
        expect(body).to.have.property('name', 'Integration Test Group');
        expect(body).to.have.property('competition', 'PL');
        expect(body.players).to.be.an('array');
    });

    it('POST /api/favoriteXI/:id/players - Should add a player to the group', async () => {
        const playerBody = {
            playerId: 4832,
            teamId: 57,
            playerName: "David Raya",
            teamName: "Arsenal FC"
        };
        const response = await fetch(`${BASE_URL}/api/favoriteXI/${groupId}/players`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${userToken}`
            },
            body: JSON.stringify(playerBody)
        });
        if (response.status !== 201) {
            const err = await response.json();
            console.error("Error adding player:", err);
        }

        expect(response.status).to.equal(201);
        
        const player = await response.json();
        expect(player).to.have.property('playerName', 'David Raya');
        expect(player).to.have.property('teamName', 'Arsenal FC');
    });

    it('DELETE /api/favoriteXI/:id - Should delete the group', async () => {
        const response = await fetch(`${BASE_URL}/api/favoriteXI/${groupId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${userToken}` }
        });

        expect(response.status).to.be.oneOf([200, 204]);

        // Verificar se foi mesmo apagado
        const checkResponse = await fetch(`${BASE_URL}/api/favoriteXI/${groupId}`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${userToken}` }
        });
        expect(checkResponse.status).to.equal(404);
    });
});