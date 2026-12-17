# Hosting a game for friends

The Windows launcher serves only this PC. To play over the internet, deploy the same game as a single persistent Node.js web service. Both players need to use the same public URL.

1. Create a project with a host that supports long-running Node.js processes and WebSocket upgrades. Choose a region near both players.
2. Use the Skybound directory as the project root. Include package.json, package-lock.json, server.js, shared, client, assets, index.html and Survival.html. Skip node_modules when uploading source.
3. Select Node.js 22 or newer. Set the install command to `npm ci --omit=dev` and the start command to `npm start`. The service reads the host's PORT variable and defaults to 8080.
4. Run one instance. Route HTTPS and WebSocket upgrades for the root path to the same service. Allow long-lived connections. A GET of / returns the menu. Static-only hosting cannot run the combat server.
5. Open the assigned HTTPS address. Create a room and copy the invitation from that page. Have a friend on a different network open it, enter a name, confirm the room code and press Ready.
6. Check that each side sees the same schools, moves and HP. Disconnect one client briefly and check that the match resumes.

Players use temporary names. Rooms, reconnect tokens, match results and queues are in memory. Restarts clear all sessions. The socket recovery flow works in the open page. Reloading loses that page's token. Keep the deployment private to your test group until you have set up access controls, abuse protection, monitoring and load testing.

No public deployment or cross-network test was performed in this build.
