const express=require('express'),http=require('http'),{Server}=require('socket.io');
const app=express();app.get('/',(_,r)=>r.sendFile(__dirname+'/index.html'));app.get('/health',(_,r)=>r.send('ok'));
const srv=http.createServer(app),io=new Server(srv),rooms=new Map(),MAX=6;
const list=()=>[...rooms].map(([id,r])=>({id,name:r.name,n:r.m.size}));
function leave(s){const id=s.data.room;if(!id)return;s.leave(id);s.data.room=null;const r=rooms.get(id);
 if(r){r.m.delete(s.id);if(!r.m.size)rooms.delete(id);}s.to(id).emit('left',s.id);io.emit('rooms',list());}
io.on('connection',s=>{
 s.emit('rooms',list());
 s.on('list',()=>s.emit('rooms',list()));
 s.on('create',(name,cb)=>{const id=Math.random().toString(36).slice(2,8);rooms.set(id,{name:String(name).slice(0,40),m:new Map()});cb(id);});
 s.on('join',({id,name})=>{const r=rooms.get(id);if(!r)return;if(r.m.size>=MAX)return s.emit('full');
  leave(s);s.emit('peers',[...r.m.keys()]);r.m.set(s.id,String(name).slice(0,30));s.join(id);s.data.room=id;io.emit('rooms',list());});
 s.on('signal',({to,data})=>io.to(to).emit('signal',{from:s.id,data}));
 s.on('leave',()=>leave(s));
 s.on('disconnect',()=>leave(s));
});
srv.listen(process.env.PORT||3000,()=>console.log('çalışıyor'));
