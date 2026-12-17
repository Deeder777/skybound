const app=require('./server')
const {spawn}=require('node:child_process')
const port=Number(process.env.PORT)||8080
function open(){
let url='http://127.0.0.1:'+app.server.address().port+'/'
console.log('Skybound running at '+url+'\nKeep this window open while playing. Press Ctrl+C to stop.')
if(process.env.SKY_TEST){app.stop();return}
spawn('explorer.exe',[url],{windowsHide:true}).on('error',()=>console.log('Open '+url+' in your browser.'))
}
app.server.on('error',e=>{
if(e.code=='EADDRINUSE'&&port!==0){app.server.listen(0,'127.0.0.1');return}
console.error(e);app.stop();process.exitCode=1})
app.server.listen(port,'127.0.0.1',open)
