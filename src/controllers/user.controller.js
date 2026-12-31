const prisma = require('../../prisma/client');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        const hashed = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: { name, email, password: hashed },
        });

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role
            }, process.env.JWT_SECRET, {
            expiresIn: '1d',
        }
        )

        res.status(200).json({
            success: true,
            message: "User Register successfull",
            data: token
        });
    } catch (err) {
        if (err.code === 'P2002') {
            res.status(400).json({
                success: false,
                error: 'User already exists'
            });
        } else {
            res.status(500).json({
                success: false,
                error: 'There was a server side error'
            });
        }
    }
};





const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return res.status(404).json({ error: 'User not found' });

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return res.status(401).json({ error: 'Invalid password' });

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role
            }, process.env.JWT_SECRET, {
            expiresIn: '1d',
        });
        res.status(200).json({
            success: true,
            message: "Login Successfull",
            data: token
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'There was a server side error'
        });
    }
};



const allUser = async (req, res) => {
    try {
        const user = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true
            }
        });
        res.status(200).json({
            success: true,
            message: "User get successfull",
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "There was a server side error",
        });
    }
}



const singleUser = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: {
                email: req.params.email
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true
            }
        });
        res.status(200).json({
            success: true,
            message: "User get successfull",
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "There was a server side error",
        });
    }
}



const updateUser = async (req, res) => {
    const { emailId } = req.params;
    const { email } = req.body;
    try {
        const isAdmin = req.user?.role === 'admin';
        if (!isAdmin && req.user?.email !== emailId) {
            return res.status(403).json({
                success: false,
                message: "You can only update your own profile.",
            });
        }

        if (email) {
            return res.status(403).json({
                success: false,
                message: "You cannot change your email address.",
            });
        }


        const { id, password, role, ...updates } = req.body;
        if (isAdmin && role) updates.role = role;

        const data = await prisma.user.update({
            where: { email: emailId },
            data: updates
        });

        res.status(200).json({
            success: true,
            message: "User Update Successfull",
            data
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "There was a server side error",
        });
    }
}

module.exports = {
    register,
    login,
    allUser,
    singleUser,
    updateUser
}