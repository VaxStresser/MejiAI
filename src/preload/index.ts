import {contextBridge,ipcRenderer} from 'electron';
const api={
 settings:{get:()=>ipcRenderer.invoke('settings:get'),save:(s:unknown)=>ipcRenderer.invoke('settings:save',s)},
 chats:{list:()=>ipcRenderer.invoke('chats:list'),get:(id:string)=>ipcRenderer.invoke('chats:get',id),create:(title:string)=>ipcRenderer.invoke('chats:create',title),rename:(id:string,title:string)=>ipcRenderer.invoke('chats:rename',id,title),delete:(id:string)=>ipcRenderer.invoke('chats:delete',id)},
 messages:{save:(m:unknown)=>ipcRenderer.invoke('messages:save',m)},
 ai:{stream:(input:unknown)=>ipcRenderer.invoke('ai:stream',input),stop:(id:string)=>ipcRenderer.invoke('ai:stop',id),onToken:(cb:(x:unknown)=>void)=>{const f=(_e:unknown,x:unknown)=>cb(x);ipcRenderer.on('ai:token',f);return()=>ipcRenderer.removeListener('ai:token',f)}},
 updates:{check:()=>ipcRenderer.invoke('update:check'),download:()=>ipcRenderer.invoke('update:download'),install:()=>ipcRenderer.invoke('update:install'),on:(cb:(event:string,data:unknown)=>void)=>{const names=['update:checking','update:available','update:none','update:progress','update:downloaded','update:error'];const handlers=names.map(n=>{const f=(_e:unknown,d:unknown)=>cb(n,d);ipcRenderer.on(n,f);return [n,f] as const});return()=>handlers.forEach(([n,f])=>ipcRenderer.removeListener(n,f))}},
 version:()=>ipcRenderer.invoke('app:version')
};
contextBridge.exposeInMainWorld('terraai',api);
