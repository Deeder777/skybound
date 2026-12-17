// Compress the large files once at deploy time so the server never does it during a match
const fs=require('fs'),zlib=require('zlib')
for(const dir of ['client','shared','assets','.'])for(const f of fs.readdirSync(dir))if(/\.(js|css|glb|html)$/.test(f)&&(dir!='.'||/html$/.test(f)))fs.writeFileSync(dir+'/'+f+'.gz',zlib.gzipSync(fs.readFileSync(dir+'/'+f),{level:9}))
console.log('Compressed files ready')
