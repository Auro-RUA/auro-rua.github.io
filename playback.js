// The same cue lookup works in older mobile WebViews without Array.findLastIndex.
function cueIndex(items,test){
 for(let i=items.length-1;i>=0;i--)if(test(items[i]))return i;
 return -1;
}
function prepareVideo(video,muted=true){
 video.defaultMuted=muted;
 video.muted=muted;
 video.playsInline=true;
}

const blockedVideos=new Set();
const pendingSound=new WeakSet();
function playWhenVisible(video,enabled){
 const play=enabled&&!document.hidden&&video.hasAttribute('src');
 video.autoplay=play;
 blockedVideos.delete(video);
 if(!play){video.pause();return}
 if(!video.paused)return;
 const audible=!video.muted;
 video.play().catch(error=>{
  // A source change or leaving the viewport can also cancel a pending play.
  if(error.name==='NotAllowedError'&&video.autoplay&&video.isConnected&&video.paused){
   // Only an automatic fallback should be undone by a later gesture.
   if(audible&&!video.muted){
    pendingSound.add(video);
    video.muted=true;
    playWhenVisible(video,true);
    return;
   }
   blockedVideos.add(video);
   video.dispatchEvent(new Event('playblocked'));
  }
 });
}
function retryBlocked(event){
 for(const video of [...blockedVideos]){
  if(!video.isConnected||!video.autoplay||!video.paused)blockedVideos.delete(video);
  else if(!event.target.closest('button,video,input,a'))playWhenVisible(video,true);
 }
}
document.addEventListener('touchend',retryBlocked,{passive:true});
document.addEventListener('click',retryBlocked);

// Let mobile media elements stream seekable files immediately. If the host
// ignores Range, reuse that response as a seekable local file instead.
async function clipUrl(src,signal,stream=matchMedia('(pointer: coarse)').matches){
 if(location.protocol==='file:')return null;
 try{
  const response=await fetch(src,{signal,headers:stream?{Range:'bytes=0-1'}:{}});
  if(!response.ok||response.status===206)return null;
  const blob=await response.blob();
  if(!signal?.aborted)return URL.createObjectURL(blob.type==='video/mp4'?blob:blob.slice(0,blob.size,'video/mp4'));
 }catch{}
 return null;
}
