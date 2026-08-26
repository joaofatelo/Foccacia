function authWebUiFunction(services) {
    // login
    function getLogin(req, resp) {
        resp.render('login', { title: 'Login' });
    }

    function postLogin(req, resp) {
        const username = req.body.username;
        const password = req.body.password;

        services.validateUser(username, password)
            .then(user => login(req, user))
            .then(() => resp.redirect('/site/groups'))    
            .catch((err) => resp.render('login', { error: 'Invalid Credentials', username })); 
    }

    function postLogout(req, resp) {
        req.logout((err) => {
            if (err) { return next(err); }
            resp.redirect('/');
        });
    }

    // register
    function getRegister(req, resp) {
        resp.render('register', { title: 'Register' });
    }

    function postRegister(req, resp) {
        const { username, password } = req.body;
        services.createUser(username, password)
            .then(user => login(req, user)) // Faz login automático após registo
            .then(() => resp.redirect('/site/groups'))
            .catch(err => resp.render('register', { error: err.message }));
    }

    // Função auxiliar do Passport
    function login(req, user) {
        return new Promise((resolve, reject) => {
            req.login(user, (error) => {
                if (error) reject(error);
                else resolve(user);
            });
        });
    }

    return {
        getLogin,
        postLogin,
        postLogout,
        getRegister,
        postRegister
    };
}

export default authWebUiFunction;