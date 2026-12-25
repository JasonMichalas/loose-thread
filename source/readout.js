import {T} from './foundry.js'
// Direct native render to limited-range BT.709 NV12, in a single shader pass.
// No video intermediate and no CPU texture resize. The master never passes through JPEG.
export function readout(renderer) {
 const W=renderer.domElement.width,H=renderer.domElement.height
 if(W%4||H%2)throw Error('Use an even frame with width divisible by four.')
 const src=new T.FramebufferTexture(W,H)
 src.minFilter=src.magFilter=T.NearestFilter
 const dst=new T.WebGLRenderTarget(W/4,H*1.5,{depthBuffer:false,stencilBuffer:false})
 const full=new T.PlaneGeometry(2,2),camera=new T.OrthographicCamera(-1,1,1,-1,.1,3)
 camera.position.z=1
 const out=new T.RawShaderMaterial({glslVersion:T.GLSL3,depthWrite:false,depthTest:false,
 uniforms:{image:{value:src},rows:{value:H}},
 vertexShader:`precision highp float;in vec3 position;
 void main(){gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`precision highp float;precision highp int;
 uniform sampler2D image;uniform int rows;out vec4 bytes;
 const vec3 luma=vec3(.2126,.7152,.0722);
 vec3 imageAt(int x,int y){return texelFetch(image,ivec2(x,rows-1-y),0).rgb;}
 vec2 pair(int x,int y){
  vec3 c=.25*(imageAt(x,y)+imageAt(x+1,y)+imageAt(x,y+1)+imageAt(x+1,y+1));
  float g=dot(c,luma);
  return vec2(128./255.)+(vec2(c.b,c.r)-g)*vec2(.538909,.635001)*(224./255.);
 }
 void main(){
  int x=int(gl_FragCoord.x)*4,y=int(gl_FragCoord.y);
  if(y<rows){
   bytes=vec4(dot(luma,imageAt(x,y)),dot(luma,imageAt(x+1,y)),dot(luma,imageAt(x+2,y)),dot(luma,imageAt(x+3,y)))*(219./255.)+vec4(16./255.);
  }else{
   y=2*(y-rows);
   bytes=vec4(pair(x,y),pair(x+2,y));
  }
 }`})
 let quad=new T.Mesh(full,out)
 quad.frustumCulled=false
 let stage=new T.Scene()
 stage.add(quad)
 let pool=[0,1,2].map(()=>new Uint8Array(W*H*1.5))
 return i=>{
   let bytes=pool[i%3]
   renderer.copyFramebufferToTexture(src)
   renderer.setRenderTarget(dst);renderer.render(stage,camera)
   renderer.readRenderTargetPixels(dst,0,0,W/4,H*1.5,bytes)
   renderer.setRenderTarget(null)
   return bytes
 }
}
