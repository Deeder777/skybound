# Online game

Address: https://skybound-51en.onrender.com

- Code: https://github.com/Deeder777/skybound, branch main. A push does not go live by itself: press Manual Deploy on the Render service page. Deploying ends running matches.
- Host: Render service "skybound", free plan, Frankfurt. Settings are in render.yaml.
- Build: `npm ci --omit=dev && npm run build`. Start: `npm start`. Node 22.
- The free server sleeps after 15 quiet minutes and takes about a minute to wake. Rooms live in memory, so sleeping or redeploying clears them.
- Run one instance only. Two instances would not see each other's rooms.

## Playing with a friend
Create Private Room, then Copy invitation, and send the link. Each player can pick a character or leave it on Random every round. Both press Ready. A lobby stays open for 90 seconds if a connection drops, a match for 20.

## Windows copy
START_GAME.bat runs the game from this PC, and its online buttons use the address above. The address is `ONLINE` at the top of client/play.js. Set it to '' to play only on the local server. Keep the copy up to date with the website, since both must use the same rules.
