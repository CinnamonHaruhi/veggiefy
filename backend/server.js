import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import adminRoute from './routes/admin/admin.js';
import memberRoute from './routes/member/member.js';
import authRoute from './routes/auth.js';
import { verifyToken } from './middleware/auth.js';
import { isAdmin } from './middleware/auth.js';
import { errorHandler } from './middleware/error-handler.js';
import profileRoute from './routes/profile.js';
import { ReadlineParser, SerialPort } from 'serialport';
import { Server } from 'socket.io';
import { createServer } from 'http';

dotenv.config();
const PORT = process.env.PORT || 5000;

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

app.use('/', authRoute);

app.use(verifyToken);
app.use('/', memberRoute);
app.use('/admin', isAdmin, adminRoute);
app.use('/profile', profileRoute);

//serial port and socket io stuff yayayay
const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || "http://localhost:5173"
    }
});

io.listen(9000, () => {
    console.log(`Listening on port 9000`);
});

io.on('connection', (socket) => {
    console.log("Connected");
});

const port = new SerialPort({
    path: "COM3",
    baudRate: 57600,
    autoOpen: false
});
const lineStream = port.pipe(new ReadlineParser());

port.open((err) => {
    if (err) {
        return console.log(err.message);
    }
});

port.on('open', () => {
    console.log('Port is open');
})

lineStream.on('data', (data) => {
    console.log(data);
    io.emit('load-cell-output', data);
});
//

app.use(errorHandler);

app.get('{*splat}', (req, res) => {
    res.status(404).json({"message": "Route not found"});
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

