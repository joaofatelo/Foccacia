import 'dotenv/config';
import express from 'express';
import hbs from 'hbs';
import expressSession from 'express-session';
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';

//import data from './foccacia-data-mem.mjs';
import data from './foccacia-data-elastic.mjs'; // Ou data-mem
import servicesInit from './foccacia-services.mjs';
import webApiInit from './foccacia-web-api.mjs';
import webSiteInit from './foccacia-web-site.mjs';
import authWebUiInit from './foccacia-auth-web-ui.mjs';

const services = servicesInit(data);
const webApi = webApiInit(services);
const webSite = webSiteInit(services);
const authWebUi = authWebUiInit(services);

const app = express();
const PORT = 8080;

hbs.registerHelper('lt', (a, b) => a < b);
hbs.registerHelper('eq', (a, b) => a == b);
hbs.registerHelper('json', (context) => JSON.stringify(context, null, 2));
app.set('view engine', 'hbs');

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(expressSession({
    secret: process.env.SESSION_SECRET || 'dev-only-secret-change-me',
    resave: false, 
    saveUninitialized: false
}));

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(async (username, password, done) => {
    try {
        const user = await services.validateUser(username, password);
        return done(null, user);
    } catch (err) {
        // Se err.code for AUTH, é falha de login (user ou pass errados)
        if (err.code === 'AUTH') {
            return done(null, false, { message: err.message });
        }
        return done(err);
    }
}));

passport.serializeUser((user, done) => {
    done(null, user);
});
passport.deserializeUser((user, done) => {
    done(null, user);
});

app.use((req, res, next) => {
    res.locals.user = req.user;
    next();
});

function ensureAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    res.redirect('/login');
}

//rotas de autenticação
app.get('/login', authWebUi.getLogin);
app.post('/login', authWebUi.postLogin);
app.post('/logout', authWebUi.postLogout);
app.get('/register', authWebUi.getRegister);
app.post('/register', authWebUi.postRegister);

//rotas API
app.get('/api/competitions', webApi.getCompetitions);
app.get('/api/competitions/:competitionCode/teams', webApi.getTeams);

//Grupos Favoritos API
app.get('/api/favoriteXI', webApi.getGroups);
app.post('/api/favoriteXI', webApi.createGroup);
app.get('/api/favoriteXI/:groupId', webApi.getGroupDetails);
app.put('/api/favoriteXI/:groupId', webApi.updateGroup);
app.delete('/api/favoriteXI/:groupId', webApi.deleteGroup);

//Jogadores API
app.post('/api/favoriteXI/:groupId/players', webApi.addPlayerToGroup);
app.delete('/api/favoriteXI/:groupId/players/:playerId', webApi.removePlayerFromGroup);

//User API
app.post('/api/user', webApi.createUser);


//rotas site
app.get('/', webSite.getHome);
app.get('/site/home', webSite.getHome);
app.get('/site/competitions', webSite.getCompetitions);

//Grupos UI
app.use('/site/groups', ensureAuthenticated);
app.get('/site/groups', webSite.getGroups);
app.get('/site/groups/create', webSite.createGroupForm);
app.post('/site/groups', webSite.createGroup);
app.get('/site/groups/:groupId', webSite.getGroupDetails);

//Ações nos Grupos
app.post('/site/groups/:groupId/update', webSite.updateGroup);
app.post('/site/groups/:groupId/delete', webSite.deleteGroup);

//Jogadores UI
app.get('/site/groups/:groupId/addPlayer', webSite.getAddPlayerView);
app.post('/site/groups/:groupId/players', webSite.addPlayer);
app.post('/site/groups/:groupId/players/:playerId/delete', webSite.removePlayer);

app.listen(PORT, () => console.log(`Listening Foccacia on http://localhost:${PORT}`));