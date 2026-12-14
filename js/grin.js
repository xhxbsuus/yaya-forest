/* 森林谜影 · 微笑寻宝
 * 页面负责授权、启动与停止视频流。此处只读当前画面，返回嘴形开合与上扬程度。
 * 仅做互动触发，不识别身份，不判断情绪，不保存照片或人脸数据。
 */
;(() => {
  'use strict'
  const size = 288
  const empty = () => ({face:false,score:0,mode:'landmark'})
  const unit = n => Math.min(1, Math.max(0, n))
  const ramp = (x,a,b) => unit((x-a)/(b-a))

  // 把随页附带的模型在本地线程中运行。无须跨域读取模型，file:// 下也能使用。
  async function workerLoop(load) {
    try {
      const predict = await load()
      self.onmessage = async ({data}) => {
        try { self.postMessage({points:await predict(data)}) }
        catch { self.postMessage({failed:true}) }
      }
      self.postMessage({ready:true})
    } catch { self.postMessage({failed:true}) }
  }

  // 兼容模式共用同一份静态权重，重复打开相机时不重复注册后端。
  let inlineModel
  async function localModel() {
    const load = window.yyLoadSmileModel
    if (typeof load !== 'function') throw Error('未加载本地微笑感应模型')
    let worker, url, active
    const settle = result => {
      if (!active) return
      const {resolve,reject,timer} = active
      active = null
      clearTimeout(timer)
      if (result.failed) reject(Error('本地微笑感应暂不可用'))
      else resolve(result.points || null)
    }
    const request = pixels => new Promise((resolve,reject) => {
      active = {resolve,reject,timer:setTimeout(()=>settle({failed:true}),8000)}
      if (pixels) worker.postMessage(pixels,[pixels.data.buffer])
    })
    const stop = () => {
      worker?.terminate()
      settle({points:null})
    }
    try {
      const code = '('+workerLoop.toString()+')('+load.toString()+');'
      url = URL.createObjectURL(new Blob([code],{type:'application/javascript'}))
      worker = new Worker(url)
      worker.onmessage = e => settle(e.data)
      worker.onerror = e => { e.preventDefault(); settle({failed:true}) }
      await request(null)
      return {predict:request, stop}
    } catch {
      // 某些内嵌浏览器禁用 Blob Worker，会在页面内运行同一套模型。
      stop()
      if (!inlineModel) inlineModel = load().catch(error=>{inlineModel=null; throw error})
      return {predict:await inlineModel, stop:()=>{}}
    } finally {
      if (url) URL.revokeObjectURL(url)
    }
  }

  // 转到以眼睛连线为横轴的局部坐标，降低远近、左右倾斜对阈值的影响。
  function measure(p) {
    if (!p || p.length !== 68) return null
    const center = (start,axis) => {
      let total = 0
      for (let i=start;i<start+6;i++) total += p[i][axis]
      return total/6
    }
    const dx = center(42,'x')-center(36,'x')
    const dy = center(42,'y')-center(36,'y')
    const d2 = dx*dx+dy*dy
    if (d2<22*22 || dx<Math.sqrt(d2)*0.72) return null
    const y = i => ((p[i].y-p[48].y)*dx-(p[i].x-p[48].x)*dy)/d2
    const width = ((p[54].x-p[48].x)*dx+(p[54].y-p[48].y)*dy)/d2
    const top = (y(61)+2*y(62)+y(63))/4
    const bottom = (y(67)+2*y(66)+y(65))/4
    const lift = (top+bottom-y(54))/2
    const gap = Math.max(0,bottom-top)
    if (!(width>.4 && width<1.52 && gap<.8 && Math.abs(lift)<.36)) return null
    if ([48,54,57].some(i=>p[i].x<1 || p[i].x>=size-1 || p[i].y>=size-1)) return null
    return {width,lift,gap}
  }

  function strength({width,lift,gap},base) {
    const wide = ramp(width,.71,.97)
    const up = ramp(lift,-.004,.092)
    const open = ramp(gap,.018,.105)
    // 用绝对嘴形支持一开始就在笑的用户，再用本轮变化量兼顾不同脸型。
    const shape = .38*wide + .46*up + .22*open
    const change = .43*ramp(width-base.width,.018,.135)
                 + .42*ramp(lift-base.lift,.008,.075)
                 + .22*ramp(gap-base.gap,.012,.09)
    const rising = .82*change + .35*shape
    // 仅张大嘴或打哈欠时降低触发机会。
    return unit(Math.max(shape,rising) * (1 - .82*ramp(gap/width,.24,.42)))
  }

  window.createSmileSensor = async () => {
    const model = await localModel()
    const frame = document.createElement('canvas')
    frame.width = frame.height = size
    const ctx = frame.getContext('2d',{alpha:false,willReadFrequently:true})
    if (!ctx) { model.stop(); throw Error('无法读取本地画面') }
    let base = null, last = 0, score = 0, stopped = false, busy = false
    return {
      async sample(video) {
        if (stopped || busy || !video || video.readyState<2) return empty()
        const w = video.videoWidth ?? video.width
        const h = video.videoHeight ?? video.height
        const side = Math.min(w,h)
        if (!side) return empty()
        busy = true
        try {
          ctx.drawImage(video,(w-side)/2,(h-side)/2,side,side,0,0,size,size)
          const pixels = ctx.getImageData(0,0,size,size)
          ctx.clearRect(0,0,size,size)
          const points = await model.predict(pixels)
          const m = measure(points)
          const now = performance.now()
          if (stopped || !m) {
            score = 0
            if (now-last>850) base = null
            return empty()
          }
          if (!base || now-last>1400) { base = {...m}; score = 0 }
          last = now
          const raw = strength(m,base)
          if (raw<.46) {
            for (const k of ['width','lift','gap']) {
              base[k] += (m[k]-base[k])*(m[k]<base[k] ? .24 : .026)
            }
          }
          score += (raw-score)*.59
          return {face:true,score,mode:'landmark',points:points.map(({x,y})=>({x:1000*(1-x/size),y:1000*y/size}))}
        } finally {
          busy = false
        }
      },
      dispose() {
        if (stopped) return
        stopped = true
        model.stop()
        base = null
        frame.width = frame.height = 0
      }
    }
  }
})()
