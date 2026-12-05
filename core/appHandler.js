var db = require('../models')
var bCrypt = require('bcrypt')
var execFile = require('child_process').execFile
var net = require('net')
var mathjs = require('mathjs')
var libxmljs = require("libxmljs");
const Op = db.Sequelize.Op

function isValidPingAddress(address) {
	if (typeof address !== 'string' || address.length === 0 || address.length > 253) {
		return false
	}
	if (net.isIP(address)) {
		return true
	}
	return /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.?$/.test(address)
}

module.exports.userSearch = function (req, res) {
	if (typeof req.body.login !== 'string') {
		req.flash('warning', 'User not found')
		res.render('app/usersearch', {
			output: null
		})
		return
	}
	db.User.findOne({
		where: {
			login: req.body.login
		},
		attributes: ['name', 'id']
	}).then(user => {
		if (user) {
			var output = {
				user: {
					name: user.name,
					id: user.id
				}
			}
			res.render('app/usersearch', {
				output: output
			})
		} else {
			req.flash('warning', 'User not found')
			res.render('app/usersearch', {
				output: null
			})
		}
	}).catch(err => {
		req.flash('danger', 'Internal Error')
		res.render('app/usersearch', {
			output: null
		})
	})
}

module.exports.ping = function (req, res) {
	var address = req.body.address
	if (!isValidPingAddress(address)) {
		res.render('app/ping', {
			output: 'Invalid address'
		})
		return
	}
	execFile('ping', ['-c', '2', address], function (err, stdout, stderr) {
		var output = (stdout || '') + (stderr || '')
		res.render('app/ping', {
			output: output
		})
	})
}

module.exports.listProducts = function (req, res) {
	db.Product.findAll().then(products => {
		output = {
			products: products
		}
		res.render('app/products', {
			output: output
		})
	})
}

module.exports.productSearch = function (req, res) {
	db.Product.findAll({
		where: {
			name: {
				[Op.like]: '%' + req.body.name + '%'
			}
		}
	}).then(products => {
		output = {
			products: products,
			searchTerm: req.body.name
		}
		res.render('app/products', {
			output: output
		})
	})
}

module.exports.modifyProduct = function (req, res) {
	if (!req.query.id || req.query.id == '') {
		output = {
			product: {}
		}
		res.render('app/modifyproduct', {
			output: output
		})
	} else {
		db.Product.find({
			where: {
				'id': req.query.id
			}
		}).then(product => {
			if (!product) {
				product = {}
			}
			output = {
				product: product
			}
			res.render('app/modifyproduct', {
				output: output
			})
		})
	}
}

module.exports.modifyProductSubmit = function (req, res) {
	if (!req.body.id || req.body.id == '') {
		req.body.id = 0
	}
	db.Product.find({
		where: {
			'id': req.body.id
		}
	}).then(product => {
		if (!product) {
			product = new db.Product()
		}
		product.code = req.body.code
		product.name = req.body.name
		product.description = req.body.description
		product.tags = req.body.tags
		product.save().then(p => {
			if (p) {
				req.flash('success', 'Product added/modified!')
				res.redirect('/app/products')
			}
		}).catch(err => {
			console.log(err)
			output = {
				product: product
			}
			req.flash('danger', 'Internal Error')
			res.render('app/modifyproduct', {
				output: output
			})
		})
	})
}

module.exports.userEdit = function (req, res) {
	res.render('app/useredit', {
		userId: req.user.id,
		userEmail: req.user.email,
		userName: req.user.name
	})
}

module.exports.userEditSubmit = function (req, res) {
	db.User.find({
		where: {
			'id': req.user.id
		}
	}).then(user =>{
		if(req.body.password.length>0){
			if(req.body.password.length>0){
				if (req.body.password == req.body.cpassword) {
					user.password = bCrypt.hashSync(req.body.password, bCrypt.genSaltSync(10), null)
				}else{
					req.flash('warning', 'Passwords dont match')
					res.render('app/useredit', {
						userId: req.user.id,
						userEmail: req.user.email,
						userName: req.user.name,
					})
					return
				}
			}else{
				req.flash('warning', 'Invalid Password')
				res.render('app/useredit', {
					userId: req.user.id,
					userEmail: req.user.email,
					userName: req.user.name,
				})
				return
			}
		}
		user.email = req.body.email
		user.name = req.body.name
		user.save().then(function () {
			req.flash('success',"Updated successfully")
			res.render('app/useredit', {
				userId: user.id,
				userEmail: user.email,
				userName: user.name,
			})
		})
	})
}

module.exports.redirect = function (req, res) {
	var url = req.query.url
	switch (url) {
		case '/':
			res.redirect('/')
			break
		case '/learn':
			res.redirect('/learn')
			break
		case '/login':
			res.redirect('/login')
			break
		case '/register':
			res.redirect('/register')
			break
		case '/forgotpw':
			res.redirect('/forgotpw')
			break
		case '/logout':
			res.redirect('/logout')
			break
		case '/app':
			res.redirect('/app')
			break
		case '/app/products':
			res.redirect('/app/products')
			break
		case '/app/usersearch':
			res.redirect('/app/usersearch')
			break
		case '/app/ping':
			res.redirect('/app/ping')
			break
		case '/app/calc':
			res.redirect('/app/calc')
			break
		case '/app/bulkproducts':
			res.redirect('/app/bulkproducts')
			break
		case '/app/bulkproducts?legacy=true':
			res.redirect('/app/bulkproducts?legacy=true')
			break
		case '/app/bulkproducts?legacy=false':
			res.redirect('/app/bulkproducts?legacy=false')
			break
		case '/app/modifyproduct':
			res.redirect('/app/modifyproduct')
			break
		case '/app/useredit':
			res.redirect('/app/useredit')
			break
		case '/app/admin':
			res.redirect('/app/admin')
			break
		case '/app/admin/users':
			res.redirect('/app/admin/users')
			break
		case '/app/admin/usersapi':
			res.redirect('/app/admin/usersapi')
			break
		default:
			res.send('invalid redirect url')
	}
}

module.exports.calc = function (req, res) {
	var eqn = req.body.eqn
	if (typeof eqn === 'string' && eqn.length > 0 && eqn.length <= 100 && /^[0-9+\-*\/%^().\s]+$/.test(eqn)) {
		try {
			res.render('app/calc', {
				output: mathjs.eval(eqn)
			})
		} catch (err) {
			res.render('app/calc', {
				output: 'Enter a valid math string like (3+3)*2'
			})
		}
	} else {
		res.render('app/calc', {
			output: 'Enter a valid math string like (3+3)*2'
		})
	}
}

module.exports.listUsersAPI = function (req, res) {
	if (!req.user || req.user.role !== 'admin') {
		res.status(403).json({
			success: false,
			message: 'Forbidden'
		})
		return
	}
	db.User.findAll({
		attributes: { exclude: ['password'] }
	}).then(users => {
		res.status(200).json({
			success: true,
			users: users
		})
	}).catch(err => {
		console.log(err)
		res.status(500).json({
			success: false,
			message: 'Internal Error'
		})
	})
}

module.exports.bulkProductsLegacy = function (req,res){
	if(req.files.products){
		var products
		try {
			products = JSON.parse(req.files.products.data.toString('utf8'))
		} catch (err) {
			res.render('app/bulkproducts',{messages:{danger:'Invalid file'},legacy:true})
			return
		}
		if (!Array.isArray(products)) {
			res.render('app/bulkproducts',{messages:{danger:'Invalid file'},legacy:true})
			return
		}
		products.forEach( function (product) {
			if (!product || typeof product !== 'object' || Array.isArray(product)) {
				return
			}
			var newProduct = new db.Product()
			newProduct.name = product.name
			newProduct.code = product.code
			newProduct.tags = product.tags
			newProduct.description = product.description
			newProduct.save()
		})
		res.redirect('/app/products')
	}else{
		res.render('app/bulkproducts',{messages:{danger:'Invalid file'},legacy:true})
	}
}

module.exports.bulkProducts =  function(req, res) {
	var file = req.files.products
	if (file && file.mimetype=='text/xml'){
		var xml = file.data.toString('utf8')
		if (/<!DOCTYPE/i.test(xml)) {
			res.render('app/bulkproducts',{messages:{danger:'Invalid file'},legacy:false})
			return
		}
		var products
		try {
			products = libxmljs.parseXmlString(xml, {noent:false,noblanks:true})
		} catch (err) {
			res.render('app/bulkproducts',{messages:{danger:'Invalid file'},legacy:false})
			return
		}
		products.root().childNodes().forEach( product => {
			var newProduct = new db.Product()
			newProduct.name = product.childNodes()[0].text()
			newProduct.code = product.childNodes()[1].text()
			newProduct.tags = product.childNodes()[2].text()
			newProduct.description = product.childNodes()[3].text()
			newProduct.save()
		})
		res.redirect('/app/products')
	}else{
		res.render('app/bulkproducts',{messages:{danger:'Invalid file'},legacy:false})
	}
}
