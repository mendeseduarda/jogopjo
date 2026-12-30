import Phaser from 'phaser';

type Exhibit = { x: number; y: number; title: string; text: string; kind: 'vase' | 'trident' | 'shield' };
const exhibits: Exhibit[] = [
  { x: 224, y: 224, title: 'Ânfora grega', text: 'Pinturas em cerâmica guardavam histórias de viagens, heróis e criaturas. Cada detalhe parece esconder uma aventura.', kind: 'vase' },
  { x: 400, y: 192, title: 'O senhor dos mares', text: 'O tridente representa Poseidon, deus dos mares. Por algum motivo, Percy demora um pouco mais diante desta peça.', kind: 'trident' },
  { x: 576, y: 224, title: 'Escudo de bronze', text: 'Um escudo antigo. As marcas no bronze fazem imaginar quantas histórias seus donos teriam para contar.', kind: 'shield' },
];

export class MuseumScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Container;
  private legs!: Phaser.GameObjects.Graphics;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private solids: Phaser.Geom.Rectangle[] = [];
  private touch: Record<string, boolean> = {};
  private prompt!: Phaser.GameObjects.Text;
  private pendingInteraction = false;
  private visited = new Set<string>();
  private objective: HTMLElement | null = null;
  private dialogUntil = 0;
  constructor() { super('museum'); }
  setTouch(key: string, active: boolean): void { this.touch[key] = active; if (key === 'interact' && active) this.pendingInteraction = true; }
  clearInput(): void { this.touch = {}; this.pendingInteraction = false; this.input.keyboard?.resetKeys(); }
  create(): void {
    this.solids = []; this.visited.clear(); this.touch = {}; this.pendingInteraction = false;
    const g = this.add.graphics();
    const rect = (x:number,y:number,w:number,h:number,c:number) => { g.fillStyle(c); g.fillRect(x,y,w,h); };
    // Native pixel tiles: integer geometry and a fixed palette, no smoothing.
    rect(0,0,800,608,0x142c32);
    rect(32,64,736,512,0x505b55);
    for(let y=96;y<560;y+=32) for(let x=48;x<752;x+=32) {
      rect(x,y,31,31,((x/32+y/32)%2<1)?0xb2ad88:0xa7a381);
      rect(x+2,y+2,27,1,0xc7c09b); rect(x+30,y+1,1,30,0x8e9276);
      if((x+y)%96===0) rect(x+10,y+18,5,1,0x999b79);
    }
    rect(40,64,720,48,0x596e69); rect(40,64,720,6,0xd9c99e); rect(40,106,720,6,0x283f41);
    for(let x=48;x<750;x+=32) { rect(x,76,26,16,0x819184); rect(x+2,78,22,2,0xaab69c); }
    rect(40,112,8,448,0xd9c99e);rect(752,112,8,448,0xd9c99e);
    rect(40,552,312,8,0xd9c99e);rect(448,552,312,8,0xd9c99e);
    rect(352,528,96,48,0x516c68);rect(364,530,72,44,0x294a50);
    rect(320,304,160,208,0x94604d);rect(326,308,148,200,0xc29360);rect(330,312,140,192,0x995c4a);
    for(let y=320;y<500;y+=16) {rect(334,y,4,6,0xe0b67a);rect(462,y,4,6,0xe0b67a);}
    // Wall tapestries and windows.
    for(const x of [152,360,568]) { rect(x,68,80,34,0x233e47);rect(x+4,72,72,26,0x80afac);rect(x+38,72,4,26,0xe1ce9d);rect(x+4,84,72,3,0xe1ce9d); }
    for(const x of [96,688]) for(const y of [168,328,472]) {
      rect(x-13,y+8,34,20,0x7d856c);rect(x-12,y-20,24,40,0xcabe94);rect(x-8,y-20,4,36,0xf0dfb4);rect(x+7,y-20,3,36,0x948f73);rect(x-16,y-24,32,7,0xe4d1a2);rect(x-16,y+16,32,8,0xe4d1a2);
      this.solids.push(new Phaser.Geom.Rectangle(x-17,y+2,34,24));
    }
    for(const e of exhibits) {
      rect(e.x-28,e.y+6,60,28,0x82866a);rect(e.x-24,e.y-6,48,32,0xb7b593);rect(e.x-24,e.y-10,48,8,0xe5d6aa);rect(e.x-20,e.y+24,40,4,0x777e69);
      if(e.kind==='vase') {rect(e.x-10,e.y-38,20,26,0xb77445);rect(e.x-6,e.y-44,12,8,0xe2ad67);rect(e.x-14,e.y-34,4,14,0xe2ad67);rect(e.x+10,e.y-34,4,14,0xe2ad67);rect(e.x-9,e.y-28,18,5,0x553f35);rect(e.x-8,e.y-16,16,4,0xe2ad67);}
      if(e.kind==='trident') {rect(e.x-2,e.y-54,4,42,0xd9ac55);rect(e.x-13,e.y-54,4,18,0xf2d58a);rect(e.x+9,e.y-54,4,18,0xf2d58a);rect(e.x-13,e.y-38,26,4,0xd9ac55);rect(e.x-2,e.y-59,4,8,0xf2d58a);}
      if(e.kind==='shield') {rect(e.x-14,e.y-42,28,25,0xce9c51);rect(e.x-10,e.y-46,20,33,0xce9c51);rect(e.x-10,e.y-38,20,17,0x815c3e);rect(e.x-3,e.y-35,6,11,0xe6c477);rect(e.x-6,e.y-32,12,5,0xe6c477);}
      this.solids.push(new Phaser.Geom.Rectangle(e.x-28,e.y-14,56,46));
      rect(e.x-10,e.y+36,20,7,0xddd2ae);
    }
    for(const x of [192,536]) {rect(x,372,72,18,0x6b4d3c);rect(x,368,72,8,0xb17f51);rect(x+5,390,5,6,0x443d34);rect(x+62,390,5,6,0x443d34);this.solids.push(new Phaser.Geom.Rectangle(x,368,72,26));}
    for(const x of [68,716]) {rect(x,516,16,16,0x976349);rect(x-4,502,24,16,0x376354);rect(x+2,494,12,24,0x508069);rect(x+6,492,4,10,0x86a273);this.solids.push(new Phaser.Geom.Rectangle(x-4,510,24,24));}
    this.add.text(400,125,'GALERIA DOS DEUSES',{fontFamily:'monospace',fontSize:'10px',color:'#3d5753',fontStyle:'bold'}).setOrigin(.5);
    this.player = this.add.container(400,464);
    const sprite=this.add.graphics();
    sprite.fillStyle(0x263e3c,.35);sprite.fillRect(-8,-2,16,5);
    this.legs=this.add.graphics();
    sprite.fillStyle(0x203337);sprite.fillRect(-6,-28,12,9);sprite.fillRect(-8,-25,16,6);
    sprite.fillStyle(0xe0aa79);sprite.fillRect(-5,-22,10,8);sprite.fillRect(-9,-13,3,9);sprite.fillRect(6,-13,3,9);
    sprite.fillStyle(0x213d3d);sprite.fillRect(-3,-20,2,2);sprite.fillRect(3,-20,2,2);
    sprite.fillStyle(0xe59543);sprite.fillRect(-6,-14,12,11);sprite.fillStyle(0xf9bd63);sprite.fillRect(-5,-14,3,10);sprite.fillStyle(0x3b5a55);sprite.fillRect(-2,-10,4,3);
    this.player.add([this.legs,sprite]); this.drawLegs(0);
    this.cameras.main.startFollow(this.player,true,1,1,0,16).setRoundPixels(true);
    this.fitCamera();
    this.scale.on('resize', this.fitCamera, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off('resize', this.fitCamera, this));
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,E,SPACE') as Record<string,Phaser.Input.Keyboard.Key>;
    this.keys.E.on('down', () => { this.pendingInteraction = true; });
    this.keys.SPACE.on('down', () => { this.pendingInteraction = true; });
    this.input.keyboard!.addCapture(['UP','DOWN','LEFT','RIGHT','SPACE']);
    this.prompt=this.add.text(0,0,'E · EXAMINAR',{fontFamily:'monospace',fontSize:'9px',color:'#fff0c4',backgroundColor:'#254a4e',padding:{x:6,y:4}}).setOrigin(.5).setDepth(10).setVisible(false);
    this.objective=document.querySelector<HTMLElement>('.game-objective');
  }
  private fitCamera(): void {
    // Fill the viewport while keeping the camera entirely inside the museum.
    const zoom = Math.max(this.scale.width / 640, this.scale.height / 400);
    this.cameras.main.setZoom(zoom).setBounds(48,112,704,440);
  }
  private drawLegs(step:number):void {
    this.legs.clear().fillStyle(0x345568).fillRect(-5,-4,4,6+step).fillRect(1,-4,4,6-step);
    this.legs.fillStyle(0x243740).fillRect(-6,1+step,5,3).fillRect(1,1-step,5,3);
  }
  private canMove(x:number,y:number):boolean {
    if(x<57||x>743||y<125||y>539)return false;
    const feet=new Phaser.Geom.Rectangle(x-7,y-3,14,9);
    return !this.solids.some(r=>Phaser.Geom.Intersects.RectangleToRectangle(feet,r));
  }
  update(time:number,delta:number):void {
    if(!this.player||!this.keys)return;
    const down=(...names:string[])=>names.some(n=>this.keys[n]?.isDown);
    let dx=Number(down('D','RIGHT')||!!this.touch.right)-Number(down('A','LEFT')||!!this.touch.left);
    let dy=Number(down('S','DOWN')||!!this.touch.down)-Number(down('W','UP')||!!this.touch.up);
    const len=Math.hypot(dx,dy)||1;const speed=90*Math.min(delta,40)/1000;
    dx=dx/len*speed;dy=dy/len*speed;
    if(this.canMove(this.player.x+dx,this.player.y))this.player.x+=dx;
    if(this.canMove(this.player.x,this.player.y+dy))this.player.y+=dy;
    this.drawLegs(dx||dy?Math.floor(time/140)%2:0);
    const nearby=exhibits.find(e=>Math.hypot(e.x-this.player.x,e.y+32-this.player.y)<63);
    this.prompt.setVisible(!!nearby);
    if(nearby)this.prompt.setPosition(nearby.x,nearby.y-70);
    const interact=this.pendingInteraction;
    this.pendingInteraction=false;
    if(interact&&nearby) {
      this.visited.add(nearby.title);
      if(this.objective) this.objective.textContent=this.visited.size===3?'GALERIA EXPLORADA · 3/3':`EXPLORE A GALERIA · ${this.visited.size}/3`;
      const panel=document.querySelector<HTMLElement>('.exhibit-dialog');
      if(panel){panel.replaceChildren();const title=document.createElement('strong');title.textContent=nearby.title;const p=document.createElement('p');p.textContent=nearby.text;panel.append(title,p);panel.hidden=false;}
      this.dialogUntil=time+6500;
    }
    if(time>this.dialogUntil){const panel=document.querySelector<HTMLElement>('.exhibit-dialog');if(panel)panel.hidden=true;}
  }
}
