//documentação oficial da API usada https://docs.football-data.org/general/v4/index.html
import 'dotenv/config';

const TOKEN = process.env.FOOTBALL_API_TOKEN;
const BASE_URL = 'https://api.football-data.org/v4';

if (!TOKEN) {
    console.warn('[WARN] FOOTBALL_API_TOKEN não está definido. Cria um ficheiro .env com base em .env.example.');
}

//cache simples
const cache = new Map();
const CACHE_DURATION = 60 * 1000; // 60 segundos de cache

async function fetchFootballApi(endpoint) {
    if (cache.has(endpoint)) {
        const cached = cache.get(endpoint);
        if (Date.now() - cached.timestamp < CACHE_DURATION) {
            console.log(`[CACHE HIT] ${endpoint}`);
            return cached.data;
        }
    }

    console.log(`[API CALL] ${endpoint}`);
    const url = `${BASE_URL}${endpoint}`;
    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'X-Auth-Token': TOKEN
        }
    });

    if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const msg = errorBody.message || response.statusText;
        
        throw { 
            code: 'EXTERNAL_API_ERROR', 
            message: `Football API Error: ${response.status} - ${msg}` 
        };
    }

    const data = await response.json();
    cache.set(endpoint, {
        timestamp: Date.now(),
        data: data
    });

    return data;
}

export async function getCompetitions() {
    const data = await fetchFootballApi('/competitions');
    return data.competitions.map(comp => ({
        code: comp.code,
        name: comp.name
    }));
}

export async function getTeams(competitionCode, season) {
    const endpoint = `/competitions/${competitionCode}/teams?season=${season}`;
    const data = await fetchFootballApi(endpoint);

    if (!data.teams) {
        return [];
    }

    return data.teams.map(t => ({
        teamCode: t.id,
        teamName: t.name,
        country: t.area.name,
        squad: t.squad.map(p => ({
            playerId: p.id,
            name: p.name,
            position: p.position,
            nationality: p.nationality,
            dateOfBirth: p.dateOfBirth // Vem no formato "YYYY-MM-DD"
        }))
    }));
}

export const teamsData = {
    getCompetitions,
    getTeams
};

export default teamsData;