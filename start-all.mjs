import { spawn } from "node:child_process";
import net from "node:net";

const children = [];
const backendPort = Number(process.env.PORT || 3000);
const frontendPort = Number(process.env.APP_PORT || 5174);

function isPortInUse(port) {
    return new Promise((resolve) => {
        const socket = new net.Socket();

        socket.once("connect", () => {
            socket.destroy();
            resolve(true);
        });

        socket.once("error", () => {
            resolve(false);
        });

        socket.connect(port, "127.0.0.1");
    });
}

function launch(name, script) {
    const child = spawn(process.execPath, [script], {
        stdio: "inherit",
        env: process.env
    });

    children.push(child);

    child.on("exit", (code, signal) => {
        if (signal) {
            console.log(`${name} exited with signal ${signal}`);
        } else {
            console.log(`${name} exited with code ${code}`);
        }

        for (const other of children) {
            if (other !== child && !other.killed) {
                other.kill("SIGTERM");
            }
        }

        process.exit(code ?? 0);
    });
}

function shutdown() {
    for (const child of children) {
        if (!child.killed) {
            child.kill("SIGTERM");
        }
    }
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

if (await isPortInUse(backendPort)) {
    console.log(`backend already running on http://localhost:${backendPort}`);
} else {
    launch("backend", "server.js");
}

if (await isPortInUse(frontendPort)) {
    console.log(`frontend already running on http://localhost:${frontendPort}`);
} else {
    launch("frontend", "local-app-server.mjs");
}

if (children.length === 0) {
    console.log("Nothing to start. Backend and frontend are already running.");
}
