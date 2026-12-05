var router = require('express').Router()
var appHandler = require('../core/appHandler')
var authHandler = require('../core/authHandler')

function isAdmin(req, res, next) {
    if (req.user && req.user.role === 'admin') {
        return next()
    }
    res.redirect('/learn')
}

function safeRedirect(req, res) {
    switch (req.query.url) {
        case '/':
            return res.redirect('/')
        case '/learn':
            return res.redirect('/learn')
        case '/login':
            return res.redirect('/login')
        case '/register':
            return res.redirect('/register')
        case '/forgotpw':
            return res.redirect('/forgotpw')
        case '/logout':
            return res.redirect('/logout')
        case '/app':
            return res.redirect('/app')
        case '/app/products':
            return res.redirect('/app/products')
        case '/app/usersearch':
            return res.redirect('/app/usersearch')
        case '/app/ping':
            return res.redirect('/app/ping')
        case '/app/calc':
            return res.redirect('/app/calc')
        case '/app/bulkproducts':
            return res.redirect('/app/bulkproducts')
        case '/app/bulkproducts?legacy=true':
            return res.redirect('/app/bulkproducts?legacy=true')
        case '/app/bulkproducts?legacy=false':
            return res.redirect('/app/bulkproducts?legacy=false')
        case '/app/modifyproduct':
            return res.redirect('/app/modifyproduct')
        case '/app/useredit':
            return res.redirect('/app/useredit')
        case '/app/admin':
            return res.redirect('/app/admin')
        case '/app/admin/users':
            return res.redirect('/app/admin/users')
        case '/app/admin/usersapi':
            return res.redirect('/app/admin/usersapi')
        default:
            return res.send('invalid redirect url')
    }
}

module.exports = function () {
    router.get('/', authHandler.isAuthenticated, function (req, res) {
        res.redirect('/learn')
    })

    router.get('/usersearch', authHandler.isAuthenticated, function (req, res) {
        res.render('app/usersearch', {
            output: null
        })
    })

    router.get('/ping', authHandler.isAuthenticated, function (req, res) {
        res.render('app/ping', {
            output: null
        })
    })

    router.get('/bulkproducts', authHandler.isAuthenticated, function (req, res) {
        res.render('app/bulkproducts',{legacy:req.query.legacy})
    })

    router.get('/products', authHandler.isAuthenticated, appHandler.listProducts)

    router.get('/modifyproduct', authHandler.isAuthenticated, appHandler.modifyProduct)

    router.get('/useredit', authHandler.isAuthenticated, appHandler.userEdit)

    router.get('/calc', authHandler.isAuthenticated, function (req, res) {
        res.render('app/calc',{output:null})
    })

    router.get('/admin', authHandler.isAuthenticated, function (req, res) {
        res.render('app/admin', {
            admin: (req.user.role == 'admin')
        })
    })

    router.get('/admin/usersapi', authHandler.isAuthenticated, isAdmin, appHandler.listUsersAPI)

    router.get('/admin/users', authHandler.isAuthenticated, isAdmin, function(req, res){
        res.render('app/adminusers')
    })

    router.get('/redirect', safeRedirect)

    router.post('/usersearch', authHandler.isAuthenticated, appHandler.userSearch)

    router.post('/ping', authHandler.isAuthenticated, appHandler.ping)

    router.post('/products', authHandler.isAuthenticated, appHandler.productSearch)

    router.post('/modifyproduct', authHandler.isAuthenticated, appHandler.modifyProductSubmit)

    router.post('/useredit', authHandler.isAuthenticated, appHandler.userEditSubmit)

    router.post('/calc', authHandler.isAuthenticated, appHandler.calc)

    router.post('/bulkproducts',authHandler.isAuthenticated, appHandler.bulkProducts);

    router.post('/bulkproductslegacy',authHandler.isAuthenticated, appHandler.bulkProductsLegacy);

    return router
}
