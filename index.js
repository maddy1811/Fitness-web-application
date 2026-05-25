const mongoose = require('mongoose')
const express = require('express')
const path = require("path")
const session = require('express-session')
const bcrypt = require('bcrypt')
const multer = require('multer')
const app = express()

const storage = multer.diskStorage({

    destination: function(req, file, cb){

        cb(null, 'uploads/')

    },

    filename: function(req, file, cb){

        cb(null, Date.now() + '-' + file.originalname)

    }

})

const upload = multer({ storage: storage })

function isLoggedIn(req, res, next){

    if(req.session.admin){

        next()

    }else{

        res.redirect('/login')

    }

}

app.use(session({
  secret: 'titangymsecret',

  resave: false,

  saveUninitialized: false
}))
mongoose.connect('mongodb://127.0.0.1:27017/titanGym')

mongoose.connection.once('open', () => {

    console.log("MongoDB Connected Successfully")

})
const memberSchema = new mongoose.Schema({
  name: String,
  email: String,
  plan: String
})
const adminSchema = new mongoose.Schema({
  username: String,

  password: String
})

const Admin = mongoose.model("Admin", adminSchema)

const Member = mongoose.model("Member", memberSchema)
app.use(express.urlencoded({ extended: true}))
app.set('view engine', 'ejs')
const port = 3000

app.get('/delete/:id', isLoggedIn, async (req, res) => {

    await Member.findByIdAndDelete(req.params.id)

    res.redirect('/members')

})

app.use(express.static(path.join(__dirname, "static")))

app.use('/uploads', express.static('uploads'))

app.get('/', isLoggedIn, (req, res) => {

    res.render("index")

})
app.get('/about', isLoggedIn, (req, res) => {
  res.render("about")
})
app.get('/services', isLoggedIn, (req, res) => {
  res.render("services")
})
app.get('/contact', isLoggedIn, (req, res) => {
  res.render("contact")
})

app.get('/signup',(req, res) => {
  res.render("signup")
})

app.post('/signup', async (req, res) => {

    const hashedPassword = await bcrypt.hash(req.body.password, 10)

    const newAdmin = new Admin({

        username: req.body.username,

        password: hashedPassword

    })

    await newAdmin.save()

    res.send("Admin Created Successfully")

})

app.post('/join', isLoggedIn, async (req, res)=> {

    const newMember = new Member({

        name: req.body.name,

        email: req.body.email,

        plan: req.body.plan

    })

    await newMember.save()

    console.log("Member Saved")

    res.render("success", {

        name: req.body.name,

        plan: req.body.plan

    })

})


app.get('/login', (req, res) => {

    res.render("login")

})


app.post('/login', async (req, res) => {

    const admin = await Admin.findOne({

        username: req.body.username

    })

    if(!admin){

        return res.send("Admin Not Found")

    }

    const validPassword = await bcrypt.compare(

        req.body.password,

        admin.password

    )

    if(!validPassword){

        return res.send("Incorrect Password")

    }

    req.session.admin = admin.username

    res.redirect('/')

})

app.get('/logout', (req, res) => {

    req.session.destroy()

    res.redirect('/login')

})


app.get('/members', isLoggedIn, async (req, res) => {

    const members = await Member.find()

    const totalMembers = members.length

    const premiumMembers = members.filter(member =>
        member.plan === "Premium"
    ).length

    const basicMembers = members.filter(member =>
        member.plan === "Basic"
    ).length

    const eliteMembers = members.filter(member =>
        member.plan === "Elite"
    ).length

    res.render("members", {

        members: members,

        totalMembers: totalMembers,

        premiumMembers: premiumMembers,

        basicMembers: basicMembers,

        eliteMembers: eliteMembers

    })

})

app.get('/payments', isLoggedIn, async (req, res) => {

    const payments = await Payment.find()

    res.render("payments", {

        payments: payments

    })

})

app.get('/payment/:plan', isLoggedIn, (req, res) => {

    const plan = req.params.plan

    let price = 0

    if(plan === "basic"){

        price = 999

    }else if(plan === "premium"){

        price = 1999

    }else if(plan === "elite"){

        price = 3499

    }

    res.render("payment", {

        plan: plan,

        price: price

    })

})

app.post(
    '/payment-success',

    isLoggedIn,

    upload.single('paymentProof'),

    (req, res) => {

        console.log(req.file)

        res.render("payment-success")

})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})