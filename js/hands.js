/* 森林谜影 · 手势感应。画面由页面提供，仅读取中心方形区域。
 * 原始坐标不镜像，手指编号采用 MediaPipe 约定（食指尖 8、中指尖 12）。
 * 本地线程负责解压和推理，页面关闭相机时调用 dispose() 释放该线程。
 */
;(() => {
  'use strict'
  const size = navigator.maxTouchPoints > 0 ? 320 : 384
  const empty = () => ({points:null, gesture:'none'})

  // 该函数整体进入独立的经典 Worker，避免从 file:// 读取模块或模型。
  function handWorker() {
    const unpack = async (s, type) => {
      // 公网版的浏览器已解压二进制文件。离线版保留内嵌的 gzip 字符串。
      if(s instanceof ArrayBuffer)return type?URL.createObjectURL(new Blob([s],{type})):new Uint8Array(s)
      let bytes
      if (Uint8Array.fromBase64) bytes = Uint8Array.fromBase64(s)
      else {
        const str = atob(s)
        bytes = new Uint8Array(str.length)
        for (let i=0;i<str.length;i++) bytes[i] = str.charCodeAt(i)
      }
      const source = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
      const response = new Response(source,{headers:{'Content-Type':type || 'application/octet-stream'}})
      return type ? URL.createObjectURL(await response.blob()) : new Uint8Array(await response.arrayBuffer())
    }
    let detector, lastTime = 0
    const start = async pack => {
      const urls = []
      const asURL = async (src, type='text/javascript') => {
        const url = await unpack(src,type)
        urls.push(url)
        return url
      }
      try {
        const {HandLandmarker} = await import(await asURL(pack.runtime))
        const wasmLoaderPath = await asURL(pack.loader)
        const wasmBinaryPath = await asURL(pack.wasm,'application/wasm')
        const modelAssetBuffer = await unpack(pack.model)
        detector = await HandLandmarker.createFromOptions({wasmLoaderPath,wasmBinaryPath},{
          baseOptions:{modelAssetBuffer,delegate:'CPU'},
          runningMode:'VIDEO',numHands:1,
          minHandDetectionConfidence:.52, minHandPresenceConfidence:.56, minTrackingConfidence:.55
        })
      } finally {
        urls.forEach(url => URL.revokeObjectURL(url))
      }
    }
    self.onmessage = async ({data}) => {
      try {
        if (!detector) {
          await start(data)
          self.postMessage({ready:true})
          return
        }
        lastTime = Math.max(lastTime+1,Math.round(performance.now()))
        const result = detector.detectForVideo(data,lastTime)
        self.postMessage({points:result.landmarks[0] || null})
      } catch (error) {
        self.postMessage({error:String(error?.message || error)})
      }
    }
  }

  // 用掌心尺寸和指节方向判断伸展程度，不依赖左右手、手指朝向或人与镜头的距离。
  function gesture(p) {
    const d = (i,j) => Math.hypot(p[i].x-p[j].x,p[i].y-p[j].y)
    const palm = (d(0,9)+d(5,17))*.5
    // 切换手或快速移动时，偶有一帧关键点被错误拉长，过滤过度缩短或拉伸的手掌。
    if (palm < .055 || d(5,17) < .33*palm || d(5,17) > 1.46*palm) return 'none'
    const finger = i => {
      const length = d(i,i+1)+d(i+1,i+2)+d(i+2,i+3)
      const reach = d(0,i+3)-d(0,i+1)
      const span = d(i,i+3)
      if (span > .85*length && reach > .14*palm && span > .43*palm) return 1
      if (reach < .055*palm || span < .72*length) return -1
      return 0
    }
    const [index,middle,ring,little] = [5,9,13,17].map(finger)
    if (index!==1 || d(5,8)<.56*palm) return 'none'
    if (middle===1 && ring===1 && little===1) return 'open'
    if (ring!==-1 || little!==-1) return 'none'
    // 比 V 时两指尖距离应明显大于两指近端关节的间距，避免并指触发。
    if (middle===1 && d(8,12)>Math.max(.44*palm,1.17*d(6,10))) return 'peace'
    return middle===-1 ? 'point' : 'none'
  }

  window.createHandSensor = async () => {
    const pack = window.yyHandResources
    if (!pack || !window.Worker || !window.WebAssembly || (!window.DecompressionStream && !(pack.runtime instanceof ArrayBuffer)))
      throw Error('当前浏览器无法载入本地手势模型')
    const frame = document.createElement('canvas')
    frame.width = frame.height = size
    const ctx = frame.getContext('2d',{alpha:false,willReadFrequently:true})
    if (!ctx) throw Error('无法读取本地画面')

    const code = '('+handWorker.toString()+')()'
    const url = URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
    let worker, active, stopped = false
    const settle = ({error,points}) => {
      if (!active) return
      const {resolve,reject,timer} = active
      active = null
      clearTimeout(timer)
      if (error) reject(new Error('本地手势识别失败 · '+error))
      else resolve(points)
    }
    const dispose = () => {
      if (stopped) return
      stopped = true
      worker?.terminate()
      settle({points:null})
      frame.width = frame.height = 0
    }
    const fail = error => {
      settle({error})
      dispose()
    }
    const request = (data,transfer,timeout) => new Promise((resolve,reject) => {
      active = {resolve,reject,timer:setTimeout(()=>fail('处理超时'),timeout)}
      try { worker.postMessage(data,transfer) }
      catch (error) { fail(error.message) }
    })
    try {
      worker = new Worker(url)
      worker.onmessage = ({data}) => data.error ? fail(data.error) : settle(data)
      worker.onerror = e => { e.preventDefault(); fail(e.message || '无法启动本地线程') }
      worker.onmessageerror = () => fail('无法读取图像')
      await request(pack,[],18000)
    } catch (error) {
      dispose()
      throw error
    } finally {
      URL.revokeObjectURL(url)
    }
    return {
      async sample(video) {
        if (stopped || active || !video || video.readyState<2) return empty()
        const w = video.videoWidth ?? video.naturalWidth ?? video.width
        const h = video.videoHeight ?? video.naturalHeight ?? video.height
        const side = Math.min(w,h)
        if (!side) return empty()
        ctx.drawImage(video,(w-side)/2,(h-side)/2,side,side,0,0,size,size)
        const pixels = ctx.getImageData(0,0,size,size)
        ctx.clearRect(0,0,size,size)
        const raw = await request(pixels,[pixels.data.buffer],6000)
        if (stopped || raw?.length!==21) return empty()
        const unit = n => Math.min(1,Math.max(0,n))
        const points = raw.map(({x,y})=>({x:unit(x),y:unit(y)}))
        return {points,gesture:gesture(raw)}
      },
      dispose
    }
  }
})()
