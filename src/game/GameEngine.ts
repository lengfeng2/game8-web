import * as PIXI from 'pixi.js'
import type { Point, Arrow, HitResult, Wind } from '../types'
import type { useGameStore } from '../stores/gameStore'

const GRAVITY = 0.15
const MAX_POWER = 20
const ARROW_SPEED_MULTIPLIER = 0.15

type GameStore = ReturnType<typeof useGameStore>

export class GameEngine {
  private app: PIXI.Application
  private container: PIXI.Container
  private bow: PIXI.Container
  private target: PIXI.Container
  private arrows: PIXI.Container
  private aimLine: PIXI.Graphics
  
  private isDragging: boolean = false
  private dragStart: Point = { x: 0, y: 0 }
  private dragCurrent: Point = { x: 0, y: 0 }
  private bowPosition: Point = { x: 0, y: 0 }
  private targetPosition: Point = { x: 0, y: 0 }
  
  private activeArrows: Arrow[] = []
  private arrowIdCounter: number = 0
  private canShoot: boolean = true
  
  private gameStore: GameStore
  private onScoreCallback: (score: number) => void
  private onArrowUsedCallback: () => void
  
  private targetRadius: number = 120
  private rings: { score: number; radius: number; color: number }[] = [
    { score: 10, radius: 20, color: 0xf39c12 },
    { score: 9, radius: 40, color: 0xe74c3c },
    { score: 8, radius: 60, color: 0x9b59b6 },
    { score: 7, radius: 80, color: 0x3498db },
    { score: 6, radius: 100, color: 0x1abc9c },
    { score: 5, radius: 120, color: 0x2ecc71 },
  ]
  
  constructor(
    canvas: HTMLCanvasElement,
    gameStore: GameStore,
    onScoreCallback: (score: number) => void,
    onArrowUsedCallback: () => void
  ) {
    this.gameStore = gameStore
    this.onScoreCallback = onScoreCallback
    this.onArrowUsedCallback = onArrowUsedCallback
    
    this.app = new PIXI.Application({
      canvas,
      backgroundColor: 0x87CEEB,
      resizeTo: canvas.parentElement || window,
      antialias: true,
    })
    
    this.container = new PIXI.Container()
    this.app.stage.addChild(this.container)
    
    this.bow = new PIXI.Container()
    this.target = new PIXI.Container()
    this.arrows = new PIXI.Container()
    this.aimLine = new PIXI.Graphics()
    
    this.container.addChild(this.aimLine)
    this.container.addChild(this.arrows)
    this.container.addChild(this.bow)
    this.container.addChild(this.target)
    
    this.setupEventListeners()
    this.createBackground()
    this.createBow()
    this.createTarget()
  }
  
  private setupEventListeners(): void {
    const canvas = this.app.view as HTMLCanvasElement
    
    canvas.addEventListener('mousedown', this.onPointerDown.bind(this))
    canvas.addEventListener('mousemove', this.onPointerMove.bind(this))
    canvas.addEventListener('mouseup', this.onPointerUp.bind(this))
    canvas.addEventListener('mouseleave', this.onPointerUp.bind(this))
    
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault()
      const touch = e.touches[0]
      this.onPointerDown({ clientX: touch.clientX, clientY: touch.clientY } as MouseEvent)
    })
    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault()
      const touch = e.touches[0]
      this.onPointerMove({ clientX: touch.clientX, clientY: touch.clientY } as MouseEvent)
    })
    canvas.addEventListener('touchend', (e) => {
      e.preventDefault()
      this.onPointerUp(e as unknown as MouseEvent)
    })
    
    window.addEventListener('resize', this.onResize.bind(this))
  }
  
  private onResize(): void {
    this.app.renderer.resize(this.app.view.width, this.app.view.height)
    this.updatePositions()
  }
  
  private createBackground(): void {
    const ground = new PIXI.Graphics()
    ground.beginFill(0x7BC043)
    ground.drawRect(0, this.app.screen.height * 0.7, this.app.screen.width, this.app.screen.height * 0.3)
    ground.endFill()
    this.container.addChildAt(ground, 0)
    
    const skyGradient = new PIXI.Graphics()
    skyGradient.beginFill(0x87CEEB)
    skyGradient.drawRect(0, 0, this.app.screen.width, this.app.screen.height * 0.7)
    skyGradient.endFill()
    this.container.addChildAt(skyGradient, 0)
    
    this.updatePositions()
  }
  
  private createBow(): void {
    const bowGfx = new PIXI.Graphics()
    
    bowGfx.lineStyle(4, 0x8B4513)
    bowGfx.arc(0, 0, 40, -Math.PI / 2, Math.PI / 2)
    bowGfx.endFill()
    
    bowGfx.lineStyle(2, 0x4A4A4A)
    bowGfx.moveTo(0, -40)
    bowGfx.lineTo(0, 40)
    
    this.bow.addChild(bowGfx)
    this.bow.position.set(this.app.screen.width * 0.15, this.app.screen.height * 0.6)
    this.bowPosition = { x: this.bow.x, y: this.bow.y }
  }
  
  private createTarget(): void {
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
    stand.drawRect(-5, 0, 10, 150)
    stand.endFill()
    stand.position.set(0, this.targetRadius)
    
    this.target.addChild(stand)
    this.target.addChild(targetGfx)
    
    this.target.position.set(
      this.app.screen.width * 0.8,
      this.app.screen.height * 0.45
    )
    this.targetPosition = { x: this.target.x, y: this.target.y }
  }
  
  private updatePositions(): void {
    this.bow.position.set(this.app.screen.width * 0.15, this.app.screen.height * 0.6)
    this.bowPosition = { x: this.bow.x, y: this.bow.y }
    
    this.target.position.set(
      this.app.screen.width * 0.8,
      this.app.screen.height * 0.45
    )
    this.targetPosition = { x: this.target.x, y: this.target.y }
  }
  
  private onPointerDown(e: MouseEvent): void {
    if (!this.canShoot || this.gameStore.arrowsRemaining <= 0) return
    
    this.isDragging = true
    this.gameStore.setAiming(true)
    this.canShoot = false
    
    const rect = this.app.view.getBoundingClientRect()
    this.dragStart = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    }
    this.dragCurrent = { ...this.dragStart }
  }
  
  private onPointerMove(e: MouseEvent): void {
    if (!this.isDragging) return
    
    const rect = this.app.view.getBoundingClientRect()
    this.dragCurrent = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    }
    
    const dx = this.dragStart.x - this.dragCurrent.x
    const dy = this.dragStart.y - this.dragCurrent.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    const power = Math.min(100, (distance / 150) * 100)
    let angle = Math.atan2(dy, dx) * (180 / Math.PI)
    
    angle = Math.max(-80, Math.min(80, angle))
    
    this.gameStore.updateAiming(power, angle)
    this.updateBowRotation(angle)
    this.drawAimLine(power, angle)
  }
  
  private onPointerUp(_e: MouseEvent): void {
    if (!this.isDragging) return
    
    this.isDragging = false
    this.gameStore.setAiming(false)
    this.aimLine.clear()
    
    const power = this.gameStore.power
    const angle = this.gameStore.angle
    
    if (power > 5 && this.gameStore.arrowsRemaining > 0) {
      this.shootArrow(power, angle)
    } else {
      this.canShoot = true
    }
  }
  
  private updateBowRotation(angle: number): void {
    const radians = angle * (Math.PI / 180)
    this.bow.rotation = radians
  }
  
  private drawAimLine(power: number, angle: number): void {
    this.aimLine.clear()
    
    const startX = this.bowPosition.x
    const startY = this.bowPosition.y
    const speed = (power / 100) * MAX_POWER * ARROW_SPEED_MULTIPLIER
    const radians = angle * (Math.PI / 180)
    
    let x = startX
    let y = startY
    let vx = speed * Math.cos(radians)
    let vy = -speed * Math.sin(radians)
    
    this.aimLine.lineStyle(2, 0xFFFFFF, 0.5)
    this.aimLine.moveTo(x, y)
    
    for (let i = 0; i < 100; i++) {
      x += vx
      y += vy
      vy += GRAVITY
      
      const windEffect = this.getWindEffect()
      x += windEffect * 0.02
      
      if (i % 3 === 0) {
        this.aimLine.lineTo(x, y)
      }
      
      if (y > this.app.screen.height || x < 0 || x > this.app.screen.width) {
        break
      }
    }
    
    this.aimLine.endFill()
  }
  
  private getWindEffect(): number {
    const wind = this.gameStore.wind
    const baseEffect = wind.strength * 0.3
    return wind.direction === 'left' ? -baseEffect : baseEffect
  }
  
  private shootArrow(power: number, angle: number): void {
    this.gameStore.useArrow()
    
    const speed = (power / 100) * MAX_POWER * ARROW_SPEED_MULTIPLIER
    const radians = angle * (Math.PI / 180)
    
    const arrow: Arrow = {
      id: this.arrowIdCounter++,
      position: { x: this.bowPosition.x, y: this.bowPosition.y },
      velocity: {
        x: speed * Math.cos(radians),
        y: -speed * Math.sin(radians)
      },
      angle: angle,
      active: true,
      score: null
    }
    
    this.activeArrows.push(arrow)
    this.createArrowSprite(arrow)
  }
  
  private createArrowSprite(arrow: Arrow): void {
    const arrowGfx = new PIXI.Graphics()
    
    arrowGfx.beginFill(0x8B4513)
    arrowGfx.drawRect(-30, -2, 55, 4)
    arrowGfx.endFill()
    
    arrowGfx.beginFill(0x4A4A4A)
    arrowGfx.moveTo(25, 0)
    arrowGfx.lineTo(15, -8)
    arrowGfx.lineTo(15, 8)
    arrowGfx.closePath()
    arrowGfx.endFill()
    
    arrowGfx.beginFill(0xE74C3C)
    arrowGfx.drawPolygon([
      -30, 0,
      -20, -6,
      -25, 0,
      -20, 6
    ])
    arrowGfx.endFill()
    
    const arrowSprite = new PIXI.Sprite(arrowGfx.generateTexture())
    arrowSprite.anchor.set(0.5, 0.5)
    arrowSprite.position.set(arrow.position.x, arrow.position.y)
    arrowSprite.rotation = -arrow.angle * (Math.PI / 180)
    arrowSprite.name = `arrow-${arrow.id}`
    
    this.arrows.addChild(arrowSprite)
  }
  
  private checkCollision(arrow: Arrow): HitResult | null {
    const dx = arrow.position.x - this.targetPosition.x
    const dy = arrow.position.y - this.targetPosition.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance > this.targetRadius + 10) {
      if (arrow.position.y > this.app.screen.height || 
          arrow.position.x < 0 || 
          arrow.position.x > this.app.screen.width) {
        return { hit: false, score: 0, ring: 0 }
      }
      return null
    }
    
    for (const ring of this.rings) {
      if (distance <= ring.radius) {
        return { hit: true, score: ring.score, ring: ring.score }
      }
    }
    
    return { hit: true, score: 0, ring: 0 }
  }
  
  private updateArrow(arrow: Arrow): boolean {
    if (!arrow.active) return false
    
    arrow.velocity.y += GRAVITY
    
    const windEffect = this.getWindEffect()
    arrow.velocity.x += windEffect * 0.01
    
    arrow.position.x += arrow.velocity.x
    arrow.position.y += arrow.velocity.y
    
    arrow.angle = Math.atan2(-arrow.velocity.y, arrow.velocity.x) * (180 / Math.PI)
    
    const arrowSprite = this.arrows.getChildByName(`arrow-${arrow.id}`) as PIXI.Sprite
    if (arrowSprite) {
      arrowSprite.position.set(arrow.position.x, arrow.position.y)
      arrowSprite.rotation = -arrow.angle * (Math.PI / 180)
    }
    
    const hitResult = this.checkCollision(arrow)
    if (hitResult !== null) {
      arrow.active = false
      arrow.score = hitResult.score
      
      if (hitResult.hit) {
        this.createHitEffect(arrow.position, hitResult.score)
      }
      
      this.gameStore.addScore(hitResult)
      this.onScoreCallback(hitResult.score)
      
      setTimeout(() => {
        this.canShoot = true
        this.onArrowUsedCallback()
      }, 500)
      
      return true
    }
    
    return false
  }
  
  private createHitEffect(position: Point, score: number): void {
    const effect = new PIXI.Graphics()
    
    const color = this.getScoreColor(score)
    
    effect.beginFill(color, 0.8)
    effect.drawCircle(0, 0, 15)
    effect.endFill()
    
    effect.position.set(position.x, position.y)
    this.container.addChild(effect)
    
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
        this.container.removeChild(effect)
      }
    }
    
    animate()
  }
  
  private getScoreColor(score: number): number {
    for (const ring of this.rings) {
      if (score >= ring.score) {
        return ring.color
      }
    }
    return 0x7f8c8d
  }
  
  private gameLoop = (): void => {
    for (let i = this.activeArrows.length - 1; i >= 0; i--) {
      const arrow = this.activeArrows[i]
      if (this.updateArrow(arrow)) {
        setTimeout(() => {
          const arrowSprite = this.arrows.getChildByName(`arrow-${arrow.id}`)
          if (arrowSprite) {
            this.arrows.removeChild(arrowSprite)
          }
        }, 2000)
        
        if (!arrow.active) {
          this.activeArrows.splice(i, 1)
        }
      }
    }
  }
  
  public start(): void {
    this.app.ticker.add(this.gameLoop)
  }
  
  public onArrowUsed(): void {
  }
  
  public destroy(): void {
    this.app.ticker.remove(this.gameLoop)
    this.app.destroy(true)
  }
}
