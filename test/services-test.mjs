import { expect } from 'chai';
import servicesInit from '../src/foccacia-services.mjs'; 
import memData from '../src/foccacia-data-mem.mjs';

const services = servicesInit(memData);
const mockFapi = {
    getTeams: async (competition, season) => {
        if (competition === 'PL' && season === 2023) {
            return [{
                teamCode: 57,
                teamName: "Arsenal FC",
                squad: [{ 
                    playerId: 4832, 
                    name: "David Raya", 
                    position: "GK", 
                    nationality: "Spain", 
                    dateOfBirth: "1995-09-15" 
                }]
            }];
        }
        return [];
    },
    getCompetitions: async () => [] 
};;

describe('Services Tests - Add Player Logic', () => {
    let userToken;
    let groupId;

    beforeEach(async () => {
        const username = `TestUser_${Math.random()}`;
        const user = await services.createUser(username);
        userToken = user.token;

        const group = await services.createGroup(userToken, {
            name: "My Test Team",
            description: "Unit Test",
            competition: "PL",
            season: 2023
        });
        groupId = group.id; 
    });

    it('Teste adicionar jogador válido (Happy Path)', async () => {
        const playerInfo = {
            playerId: 4832,
            teamId: 57,
            playerName: "Nome Ignorado",
            teamName: "Nome Ignorado"
        };
        const result = await services.addPlayerToGroup(userToken, groupId, playerInfo, mockFapi);

        expect(result).to.have.property('playerName', 'David Raya');
        expect(result).to.have.property('nationality', 'Spain');
        expect(result).to.have.property('age').that.is.a('number');
    });

    it('Teste rejeitar equipa que não pertence à competição', async () => {
        const playerInfo = {
            playerId: 999,
            teamId: 88,
            playerName: "Jorge",
            teamName: "Jorge FC"
        };

        try {
            await services.addPlayerToGroup(userToken, groupId, playerInfo, mockFapi);
            throw new Error("Deveria ter falhado");
        } catch (err) {
            expect(err.code).to.equal('VALIDATION');
            expect(err.message).to.include('Team invalid');
        }
    });

    it('Teste rejeitar jogador que não está no plantel', async () => {
        const playerInfo = {
            playerId: 100,
            teamId: 57,
            playerName: "tó madeira",
            teamName: "Arsenal FC"
        };

        try {
            await services.addPlayerToGroup(userToken, groupId, playerInfo, mockFapi);
            throw new Error("Deveria ter falhado");
        } catch (err) {
            expect(err.code).to.equal('VALIDATION');
            expect(err.message).to.include('Player not found');
        }
    });

    it('Teste rejeitar jogador duplicado no grupo', async () => {
        const playerInfo = {
            playerId: 4832, 
            teamId: 57,
            playerName: "David Raya", 
            teamName: "Arsenal FC"
        };
        await services.addPlayerToGroup(userToken, groupId, playerInfo, mockFapi);

        try {
            await services.addPlayerToGroup(userToken, groupId, playerInfo, mockFapi);
            throw new Error("Deveria ter falhado");
        } catch (err) {
            expect(err.code).to.equal('VALIDATION');
            expect(err.message).to.equal('Player already in group');
        }
    });
});
