var db = require('../models')
var bCrypt = require('bcrypt')
var crypto = require('crypto')

var resetSecret = process.env.PASSWORD_RESET_SECRET
if (!resetSecret) {
	resetSecret = crypto.randomBytes(32).toString('hex')
}

var RESET_TOKEN_TTL = 60 * 60 * 1000

function isNonEmptyString(value) {
	return typeof value === 'string' && value.length > 0
}

function createResetToken(login) {
	var expiry = String(Date.now() + RESET_TOKEN_TTL)
	var signature = crypto.createHmac('sha256', resetSecret)
		.update(String(login) + ':' + expiry)
		.digest('hex')
	return expiry + '.' + signature
}

function verifyResetToken(login, token) {
	if (!isNonEmptyString(login) || !isNonEmptyString(token)) {
		return false
	}
	var parts = token.split('.')
	if (parts.length !== 2) {
		return false
	}
	var expiry = parts[0]
	var provided = parts[1]
	if (!/^\d+$/.test(expiry) || !/^[0-9a-f]+$/.test(provided)) {
		return false
	}
	if (parseInt(expiry, 10) < Date.now()) {
		return false
	}
	var expected = crypto.createHmac('sha256', resetSecret)
		.update(String(login) + ':' + expiry)
		.digest('hex')
	var expectedBuffer = Buffer.from(expected)
	var providedBuffer = Buffer.from(provided)
	if (expectedBuffer.length !== providedBuffer.length) {
		return false
	}
	return crypto.timingSafeEqual(expectedBuffer, providedBuffer)
}

module.exports.isAuthenticated = function (req, res, next) {
	if (req.isAuthenticated()) {
		req.flash('authenticated', true)
		return next();
	}
	res.redirect('/login');
}

module.exports.isNotAuthenticated = function (req, res, next) {
	if (!req.isAuthenticated())
		return next();
	res.redirect('/learn');
}

module.exports.forgotPw = function (req, res) {
	var login = req.body.login
	if (isNonEmptyString(login)) {
		db.User.find({
			where: {
				'login': login
			}
		}).then(function (user) {
			if (user) {
				createResetToken(login)
			}
			req.flash('info', 'Check email for reset link')
			res.redirect('/login')
		})
	} else {
		req.flash('danger', 'Invalid login username')
		res.redirect('/forgotpw')
	}
}

module.exports.resetPw = function (req, res) {
	var login = req.query.login
	var token = req.query.token
	if (!isNonEmptyString(login)) {
		req.flash('danger', 'Non Existant login username')
		return res.redirect('/forgotpw')
	}
	if (!verifyResetToken(login, token)) {
		req.flash('danger', 'Invalid reset token')
		return res.redirect('/forgotpw')
	}
	db.User.find({
		where: {
			'login': login
		}
	}).then(function (user) {
		if (user) {
			res.render('resetpw', {
				login: login,
				token: token
			})
		} else {
			req.flash('danger', 'Invalid reset token')
			res.redirect('/forgotpw')
		}
	})
}

module.exports.resetPwSubmit = function (req, res) {
	var password = req.body.password
	var cpassword = req.body.cpassword
	var login = req.body.login
	var token = req.body.token
	if (isNonEmptyString(password) && isNonEmptyString(cpassword) && isNonEmptyString(login) && isNonEmptyString(token)) {
		if (password === cpassword) {
			if (!verifyResetToken(login, token)) {
				req.flash('danger', 'Invalid reset token')
				return res.redirect('/forgotpw')
			}
			db.User.find({
				where: {
					'login': login
				}
			}).then(function (user) {
				if (user) {
					user.password = bCrypt.hashSync(password, bCrypt.genSaltSync(10), null)
					user.save().then(function () {
						req.flash('success', 'Passowrd successfully reset')
						res.redirect('/login')
					})
				} else {
					req.flash('danger', 'Invalid reset token')
					res.redirect('/forgotpw')
				}
			})
		} else {
			req.flash('danger', 'Passowords do not match')
			res.render('resetpw', {
				login: login,
				token: token
			})
		}
	} else {
		req.flash('danger', 'Invalid request')
		res.redirect('/forgotpw')
	}
}
