import * as PIXI from 'pixi.js'
import type { Point, Arrow, HitResult } from '../types'
import type { useGameStore } from '../stores/gameStore'

const GRAVITY = 0.25
const MAX_POWER = 25
const ARROW_SPEED_MULTIPLIER = 0.2

type GameStore = ReturnType<typeof useGameStore>

export class GameEngine {
  private app: PIXI.Application
  private stage: PIXI.Container
  private bow: PIXI.Graphics | null = null
  private target: PIXI.Container | null = null
  private arrows: PIXI.Container
  private aimLine: PIXI.Graphics
  private bg: PIXI.Graphics
  
  private isDragging: boolean = false
  private dragStart: Point = { x: 0, y: 0 }
  private bowX: number = 0
  private bowY: number = 0
  private targetX: number = 0
  private targetY: number = 0
  
  private activeArrows: Arrow[] = []
  private arrowId: number = 0
  private canShoot: boolean = true
  
  private gameStore: GameStore
  private onScore: (score: number) => void
  private onWindChange: () => void
  
  private canvas: HTMLCanvasElement
  private w: number = 0
  private h: number = 0
  private ready: boolean = false
  
  private targetRadius: number = 100
  private rings: { score: number; radius: number; color: number }[] = [
    { score: 10, radius: 15, color: 0xf39c12 },
    { score: 9, radius: 30, color: 0xe74c3c },
    { score: 8, radius: 45, color: 0x9b59b6 },
    { score: 7, radius: 60, color: 0x3498db },
    { score: 6, radius: 80, color: 0x1abc9c },
    { score: 5, radius: 100, color: 0x2ecc71 },
  ]
  
  private boundHandleDown: (e: MouseEvent) => void
  private boundHandleMove: (e: MouseEvent) => void
  private boundHandleUp: (e: MouseEvent) => void
  private boundHandleResize: () => void
  
  constructor(
    canvasEl: HTMLCanvasElement,
    store: GameStore,
    scoreCallback: (score: number) => void,
    windCallback: () => void
  ) {
    this.canvas = canvasEl
    this.gameStore = store
    this.onScore = scoreCallback
    this.onWindChange = windCallback
    
    this.boundHandleDown = this.handleDown.bind(this)
    this.boundHandleMove = this.handleMove.bind(this)
    this.boundHandleUp = this.handleUp.bind(this)
    this.boundHandleResize = this.handleResize.bind(this)
    
    const parent = this.canvas.parentElement
    this.w = parent ? parent.clientWidth : window.innerWidth
    this.h = parent ? parent.clientHeight : window.innerHeight
    
    this.app = new PIXI.Application({
      width: this.w,
      height: this.h,
      view: this.canvas,
      background: 0x87CEEB,
      antialias: true,
    })
    
    this.stage = this.app.stage
    
    this.bg = new PIXI.Graphics()
    this.arrows = new PIXI.Container()
    this.aimLine = new PIXI.Graphics()
    
    this.createBackground()
    this.createBow()
    this.createTarget()
    
    this.stage.addChild(this.aimLine)
    this.stage.addChild(this.arrows)
    
    this.setupEvents()
    this.ready = true
    
    this.app.ticker.add(this.gameLoop.bind(this))
  }
  
  private setupEvents(): void {
    this.canvas.addEventListener('mousedown', this.boundHandleDown)
    window.addEventListener('mousemove', this.boundHandleMove)
    window.addEventListener('mouseup', this.boundHandleUp)
    
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault()
      const t = e.touches[0]
      this.boundHandleDown({ clientX: t.clientX, clientY: t.clientY } as MouseEvent)
    }, { passive: false })
    
    window.addEventListener('touchmove', (e) => {
      if (this.isDragging) {
        e.preventDefault()
        if (e.touches.length > 0) {
          const t = e.touches[0]
          this.boundHandleMove({ clientX: t.clientX, clientY: t.clientY } as MouseEvent)
        }
      }
    }, { passive: false })
    
    window.addEventListener('touchend', (e) => {
      e.preventDefault()
      this.boundHandleUp({} as MouseEvent)
    })
    
    window.addEventListener('resize', this.boundHandleResize)
  }
  
  private removeEvents(): void {
    this.canvas.removeEventListener('mousedown', this.boundHandleDown)
    window.removeEventListener('mousemove', this.boundHandleMove)
    window.removeEventListener('mouseup', this.boundHandleUp)
    window.removeEventListener('resize', this.boundHandleResize)
  }
  
  private handleResize(): void {
    const parent = this.canvas.parentElement
    this.w = parent ? parent.clientWidth : window.innerWidth
    this.h = parent ? parent.clientHeight : window.innerHeight
    
    this.app.renderer.resize(this.w, this.h)
    
    this.stage.removeChildren()
    this.createBackground()
    this.createBow()
    this.createTarget()
    this.aimLine.clear()
    this.arrows.removeChildren()
    this.stage.addChild(this.aimLine)
    this.stage.addChild(this.arrows)
  }
  
  private createBackground(): void {
    this.bg.clear()
    
    for (let y = 0; y < this.h * 0.7; y += 3) {
      const ratio = y / (this.h * 0.7)
      const r = Math.round(135 + (152 - 135) * ratio)
      const g = Math.round(206 + (216 - 206) * ratio)
      const b = Math.round(235 + (200 - 235) * ratio)
      const color = (r << 16) | (g << 8) | b
      this.bg.beginFill(color)
      this.bg.drawRect(0, y, this.w, 3)
      this.bg.endFill()
    }
    
    this.bg.beginFill(0x7BC043)
    this.bg.drawRect(0, this.h * 0.7, this.w, this.h * 0.3)
    this.bg.endFill()
    
    this.stage.addChildAt(this.bg, 0)
    
    this.bowX = this.w * 0.15
    this.bowY = this.h * 0.6
    this.targetX = this.w * 0.8
    this.targetY = this.h * 0.45
  }
  
  private createBow(): void {
    if (this.bow) {
      this.stage.removeChild(this.bow)
    }
    
    this.bow = new PIXI.Graphics()
    
    this.bow.lineStyle(4, 0x8B4513)
    this.bow.arc(0, 0, 35, -Math.PI / 2, Math.PI / 2)
    
    this.bow.lineStyle(2, 0x4A4A4A)
    this.bow.moveTo(0, -35)
    this.bow.lineTo(0, 35)
    
    this.bow.position.set(this.bowX, this.bowY)
    this.stage.addChild(this.bow)
  }
  
  private createTarget(): void {
    if (this.target) {
      this.stage.removeChild(this.target)
    }
    
    this.target = new PIXI.Container()
    
    const targetGfx = new PIXI.Graphics()
    
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const ring = this.rings[i]
      targetGfx.beginFill(ring.color)
      targetGfx.drawCircle(0, 0, ring.radius)
      targetGfx.endFill()
      
      targetGfx.lineStyle(2, 0xFFFFFF)
      targetGfx.drawCircle(0, 0, ring.radius)
    }
    
    const stand = new PIXI.Graphics()
    stand.beginFill(0x8B4513)
    stand.drawRect(-5, 0, 10, 120)
    stand.endFill()
    stand.position.set(0, this.targetRadius)
    
    this.target.addChild(stand)
    this.target.addChild(targetGfx)
    
    this.target.position.set(this.targetX, this.targetY)
    this.stage.addChild(this.target)
  }
  
  private getCanvasPos(e: MouseEvent): Point {
    const rect = this.canvas.getBoundingClientRect()
    return {
      x: (e.clientX - rect.left) * (this.w / rect.width),
      y: (e.clientY - rect.top) * (this.h / rect.height)
    }
  }
  
  private handleDown(e: MouseEvent): void {
    if (!this.ready || !this.canShoot || this.gameStore.arrowsRemaining <= 0) return
    
    this.isDragging = true
    this.gameStore.setAiming(true)
    this.canShoot = false
    
    const pos = this.getCanvasPos(e)
    this.dragStart = { x: pos.x, y: pos.y }
  }
  
  private handleMove(e: MouseEvent): void {
    if (!this.isDragging || !this.ready) return
    
    const pos = this.getCanvasPos(e)
    
    const dx = this.dragStart.x - pos.x
    const dy = this.dragStart.y - pos.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    const power = Math.min(100, (distance / 120) * 100)
    let angle = Math.atan2(-dy, dx) * (180 / Math.PI)
    angle = Math.max(-85, Math.min(85, angle))
    
    this.gameStore.updateAiming(power, angle)
    
    const radians = angle * (Math.PI / 180)
    if (this.bow) {
      this.bow.rotation = radians
    }
    
    this.drawAimPreview(power, angle)
  }
  
  private handleUp(_e: MouseEvent): void {
    if (!this.isDragging || !this.ready) return
    
    this.isDragging = false
    this.gameStore.setAiming(false)
    this.aimLine.clear()
    
    const power = this.gameStore.power
    const angle = this.gameStore.angle
    
    if (power > 5 && this.gameStore.arrowsRemaining > 0) {
      this.fireArrow(power, angle)
    } else {
      this.canShoot = true
    }
  }
  
  private drawAimPreview(power: number, angle: number): void {
    this.aimLine.clear()
    
    const startX = this.bowX
    const startY = this.bowY
    const speed = (power / 100) * MAX_POWER * ARROW_SPEED_MULTIPLIER
    const radians = angle * (Math.PI / 180)
    
    let x = startX
    let y = startY
    let vx = speed * Math.cos(radians)
    let vy = -speed * Math.sin(radians)
    
    this.aimLine.lineStyle(3, 0xFFFFFF, 0.7)
    this.aimLine.moveTo(x, y)
    
    for (let i = 0; i < 150; i++) {
      x += vx
      y += vy
      vy += GRAVITY
      
      const wind = this.gameStore.wind
      const windEffect = wind.strength * 0.4
      x += (wind.direction === 'left' ? -windEffect : windEffect) * 0.02
      
      if (i % 3 === 0) {
        this.aimLine.lineTo(x, y)
      }
      
      if (y > this.h + 50 || x < -50 || x > this.w + 50) {
        break
      }
    }
  }
  
  private fireArrow(power: number, angle: number): void {
    this.gameStore.useArrow()
    
    const speed = (power / 100) * MAX_POWER * ARROW_SPEED_MULTIPLIER
    const radians = angle * (Math.PI / 180)
    
    const arrow: Arrow = {
      id: this.arrowId++,
      position: { x: this.bowX, y: this.bowY },
      velocity: {
        x: speed * Math.cos(radians),
        y: -speed * Math.sin(radians)
      },
      angle: angle,
      active: true,
      score: null
    }
    
    this.activeArrows.push(arrow)
    
    const arrowGfx = new PIXI.Graphics()
    arrowGfx.beginFill(0x8B4513)
    arrowGfx.drawRect(-25, -2, 50, 4)
    arrowGfx.endFill()
    
    arrowGfx.beginFill(0x4A4A4A)
    arrowGfx.moveTo(22, 0)
    arrowGfx.lineTo(12, -6)
    arrowGfx.lineTo(12, 6)
    arrowGfx.closePath()
    arrowGfx.endFill()
    
    arrowGfx.beginFill(0xE74C3C)
    arrowGfx.drawPolygon([-25, 0, -15, -5, -20, 0, -15, 5])
    arrowGfx.endFill()
    
    const texture = this.app.renderer.generateTexture(arrowGfx)
    const sprite = new PIXI.Sprite(texture)
    sprite.anchor.set(0.5, 0.5)
    sprite.position.set(arrow.position.x, arrow.position.y)
    sprite.rotation = -arrow.angle * (Math.PI / 180)
    sprite.name = `arrow-${arrow.id}`
    
    this.arrows.addChild(sprite)
  }
  
  private checkHit(arrow: Arrow): HitResult | null {
    const dx = arrow.position.x - this.targetX
    const dy = arrow.position.y - this.targetY
    const dist = Math.sqrt(dx * dx + dy * dy)
    
    if (dist > this.targetRadius + 20) {
      if (arrow.position.y > this.h + 50 || 
          arrow.position.x < -50 || 
          arrow.position.x > this.w + 50) {
        return { hit: false, score: 0, ring: 0 }
      }
      return null
    }
    
    for (const ring of this.rings) {
      if (dist <= ring.radius) {
        return { hit: true, score: ring.score, ring: ring.score }
      }
    }
    
    return { hit: true, score: 0, ring: 0 }
  }
  
  private updateArrow(arrow: Arrow): boolean {
    if (!arrow.active) return false
    
    arrow.velocity.y += GRAVITY
    
    const wind = this.gameStore.wind
    const windEffect = wind.strength * 0.4
    arrow.velocity.x += (wind.direction === 'left' ? -windEffect : windEffect) * 0.015
    
    arrow.position.x += arrow.velocity.x
    arrow.position.y += arrow.velocity.y
    
    arrow.angle = Math.atan2(-arrow.velocity.y, arrow.velocity.x) * (180 / Math.PI)
    
    const sprite = this.arrows.getChildByName(`arrow-${arrow.id}`) as PIXI.Sprite
    if (sprite) {
      sprite.position.set(arrow.position.x, arrow.position.y)
      sprite.rotation = -arrow.angle * (Math.PI / 180)
    }
    
    const hit = this.checkHit(arrow)
    if (hit !== null) {
      arrow.active = false
      arrow.score = hit.score
      
      if (hit.hit) {
        this.showHitEffect(arrow.position, hit.score)
      }
      
      this.gameStore.addScore(hit)
      this.onScore(hit.score)
      
      setTimeout(() => {
        this.canShoot = true
        this.onWindChange()
      }, 500)
      
      return true
    }
    
    return false
  }
  
  private showHitEffect(pos: Point, score: number): void {
    const effect = new PIXI.Graphics()
    
    let color = 0x7f8c8d
    for (const ring of this.rings) {
      if (score >= ring.score) {
        color = ring.color
        break
      }
    }
    
    effect.beginFill(color, 0.8)
    effect.drawCircle(0, 0, 15)
    effect.endFill()
    
    effect.position.set(pos.x, pos.y)
    this.stage.addChild(effect)
    
    let alpha = 1
    let scale = 1
    
    const animate = () => {
      alpha -= 0.02
      scale += 0.05
      effect.alpha = alpha
      effect.scale.set(scale)
      
      if (alpha > 0) {
        requestAnimationFrame(animate)
      } else {
        this.stage.removeChild(effect)
      }
    }
    
    animate()
  }
  
  private gameLoop(): void {
    if (!this.ready) return
    
    for (let i = this.activeArrows.length - 1; i >= 0; i--) {
      const arrow = this.activeArrows[i]
      if (this.updateArrow(arrow)) {
        setTimeout(() => {
          const sprite = this.arrows.getChildByName(`arrow-${arrow.id}`)
          if (sprite) {
            this.arrows.removeChild(sprite)
          }
        }, 2000)
        
        if (!arrow.active) {
          this.activeArrows.splice(i, 1)
        }
      }
    }
  }
  
  public start(): void {
  }
  
  public destroy(): void {
    this.removeEvents()
    this.app.destroy(true)
  }
}
