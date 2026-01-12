import net from 'net';
import fs from 'fs';

const port = 5000;
const logFile = 'port_check_output.txt';

const server = net.createServer();

server.once('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        fs.writeFileSync(logFile, 'PORT_TAKEN');
    } else {
        fs.writeFileSync(logFile, 'ERROR: ' + err.message);
    }
});

server.once('listening', () => {
    server.close();
    fs.writeFileSync(logFile, 'PORT_FREE');
});

server.listen(port);
