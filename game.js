
//SELECT CANVAS
const cvs = document.getElementById("can");
const ctx = cvs.getContext("2d");

//GAME VARS AND CONSTS
let frames = 0;
const degree = Math.PI/180;



//CREATE EVENTLISTENER
cvs.addEventListener('click', click, false);
cvs.addEventListener('click', reset, false);

//LOAD SPRITES
const bg_sprite = new Image();
bg_sprite.src = "img/bg_sprite.png"

const fg_sprite = new Image();
fg_sprite.src = "img/floor_sprite.png"

const bird_sprite = new Image();
bird_sprite.src = "img/Birdspritesheet.png"

const start_sprite = new Image();
start_sprite.src = "img/Start.png"

const gameover_sprite = new Image();
gameover_sprite.src = "img/Gameover.png"

const pipes_sprite  = new Image();
pipes_sprite.src = "img/pipes_sprite.png"

//LOAD SOUNDS
const DIE = new Audio();
DIE.src = "audio/sfx_die.wav"

const FLAP = new Audio();
FLAP.src = "audio/sfx_flap.wav"

const HIT = new Audio();
HIT.src = "audio/sfx_hit.wav"

const POINT = new Audio();
POINT.src = "audio/sfx_point.wav"

const SWOOSHING = new Audio();
SWOOSHING.src = "audio/sfx_swooshing.wav"


//GAME STATE
const state = {
    current : 0,
    start : 0,
    game : 1,
    over : 2
}


function reset(ev){
    if(state.current == state.over){
    pipes.reset();
    bird.speedReset();
    score.reset();
    state.current = state.start;
    }
}

//GAME CONTROL
document.onkeydown = function(e){
    if(e.keyCode == 32){
        space = true;
        switch(state.current){
            case state.start:
                state.current = state.game;
                SWOOSHING.play();
                break;
            case state.game:
                if(bird.y - bird.radius <= 0) return;
                bird.flap();
                FLAP.play();
                break;
            case state.over:
                if(e.keyCode == 32){
                    pipes.reset();
                bird.speedReset();
                score.reset();
                state.current = state.start;
                }
                
                break;
        }
    }
};

function click(evt){

    switch(state.current){
        case state.start:
            state.current = state.game;
            SWOOSHING.play();
            break;
        case state.game:
            if(bird.y - bird.radius <= 0) return;
            bird.flap();
            FLAP.play();
            break;
        case state.over:
            //CHECK IF START IS CLICKED
            reset();
            break;
        }
    

};


//BACKGROUND
const bg ={
    x: 0,
    y: 0,

    draw : function(){
        ctx.drawImage(bg_sprite, this.x, this.y);
    }

}

//FOREGROUND
const fg ={
    x: 0,
    y: 450,
    w: 350,
    dx : 2,

    draw : function(){
        ctx.drawImage(fg_sprite, this.x, this.y);
        ctx.drawImage(fg_sprite, this.x + this.w, this.y);
    },

    update : function(){
        if(state.current == state.game){
            this.x = (this.x - this.dx)%(this.w/2);
        }
    }
}

//PIPES
const pipes = {
    position : [],

    top : {
        sX : 75,
        sY : 0,
    },
    bottom : {
        sX : 0,
        sY : 0,
    },

    w : 75,
    h: 550,
    gap : 100,
    maxYPos : -250,
    dX : 2,

    draw : function(){
        for(let i = 0; i < this.position.length; i++){
            let p = this.position[i];

            let  topYPos = p.y;
            let bottomYPos = p.y + this.h + this.gap;

            //TOP PIPE
            ctx.drawImage(pipes_sprite, this.top.sX, this.top.sY, this.w, this.h, p.x, topYPos, this.w, this.h);
            
            //BOTTOM PIPE
            ctx.drawImage(pipes_sprite, this.bottom.sX, this.bottom.sY, this.w, this.h, p.x, bottomYPos, this.w, this.h);
            
        }
    },

    update : function(){
        if(state.current !== state.game) return;

        if(frames%100 == 0){
            this.position.push({
                x : cvs.width,
                y : this.maxYPos * (Math.random() +1)
            });
        }
        for(let i = 0; i < this.position.length; i++){
            let p = this.position[i];

            //MOVING THE PIPES
            p.x -= this.dX;
            let bottomPipeYPos = p.y + this.h + this.gap;

            //COLLISION
            //TOP
            if(bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + this.w && bird.y + bird.radius > p.y && bird.y - bird.radius < p.y + this.h){
                state.current = state.over;
                HIT.play();
                DIE.play();
                
            }

            //BOTTOM
            if(bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + this.w && bird.y + bird.radius > bottomPipeYPos && bird.y - bird.radius < bottomPipeYPos + this.h){
                state.current = state.over;
                HIT.play();
                DIE.play();
                
            }

            //DELETING THE PIPES THAT ARE GONE
            if(p.x + this.w <= 0){
                this.position.shift();

                score.value += 1;
                POINT.play();
                score.best = Math.max(score.value, score.best);
                localStorage.setItem("best", score.best);
            }
        }
    },

    reset : function(){
        this.position = [];
    }
}

//SCORE
const score = {
    best : parseInt(localStorage.getItem("best")) || 0,
    value : 0,

    draw : function(){
        ctx.fillStyle = "#FFF";
        
        
        if(state.current == state.game){
            ctx.lineWidth = 2;
            ctx.font = "35px Cooper Black";
            ctx.fillText(this.value, cvs.width/2, 50);


        }else if(state.current == state.over){
            //SCORE VALUE
            ctx.font = "45px Cooper Black";
            ctx.fillText(this.value, 220, 212);
            //BEST SCORE
            ctx.fillText(this.best, 220, 315);
        }

    },

    reset : function(){
        this.value = 0;
    }
}

//BIRD
const bird = {
    animation : [
        {sX: 0, sY: 0},
        {sX: 30, sY: 0},
        {sX: 0, sY: 0},
        {sX: 60, sY: 0},
        {sX: 0, sY: 0}
    ],
    x: 50,
    y: 150,
    w: 30,
    h: 30,
    radius : 15,

    //BIRD PHYSICS
    frames: 0,
    gravity: 0.20,
    jump: 4.3,
    speed: 0,
    rotation: 0,


    draw : function(){
        let bird = this.animation[this.frames];

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.drawImage(bird_sprite, bird.sX, bird.sY, this.w, this.h,- this.w/2,- this.h/2, this.w, this.h);

        ctx.restore();
    },

    flap : function(){
        this.speed = - this.jump;
    },
    
   

    update : function(){
        //IF STATE IS START
        this.period = state.current == state.start ? 10 : 5;
        //INCREMENT FRAME BY 1 EACH PERIOD
        this.frames += frames%this.period == 0 ? 1 : 0;
        //FRAME = 0 TO 4 AT 4 = 0
        this.frames = this.frames%this.animation.length;

        //GAME OVER LOGIC AND GAME LOGIC
        if(state.current == state.start){
            this.y = 150; //RESET POSITION
            this.rotation = 0*degree;
        }else{
            this.speed += this.gravity;
            this.y += this.speed;


            if(this.y + this.h/2 >= cvs.height - 100){
                this.y = cvs.height - 100 - this.h/2;
                if(state.current == state.game){
                    state.current = state.over;
                    HIT.play();
                    DIE.play();
                }
            }

            if(this.y + this.h/2 <= cvs.height - 550){
                this.y = cvs.height -550 - this.h/2;
                if(state.current == state.game){
                    state.current = state.over;
                    HIT.play();
                    DIE.play();
                }
            }

            //FALLING BIRD THE ROTATION
            if(this.speed >= this.jump){
                this.rotation = 60*degree;
                this.frames = 1;
            }else{
                this.rotation =-25 * degree;
            }
        }
    },
    speedReset : function(){
        this.speed = 0;
    },
    
    
    }


//START IMAGE
const start = {
    x: 0,
    y: 0,
    w: 350,
    h: 550,

    draw : function(){
        if(state.current == state.start){
        ctx.drawImage(start_sprite, this.x, this.y, this.w, this.h);
        }
    }
}

//GAME OVER
const gameOver = {
    x: 0,
    y:0,
    w:350,
    h:550,

    draw : function(){
        if(state.current == state.over){
        ctx.drawImage(gameover_sprite, this.x, this.y, this.w, this.h);
        }
    }
}



//DRAW
function draw(){
    ctx.fillStyle = '#70c5ce';
    ctx.fillRect(0, 0, cvs.width, cvs.height);

    bg.draw();
    pipes.draw();
    fg.draw();
    bird.draw();
    start.draw();
    gameOver.draw();
    score.draw();
    
}

//UPDATE
function update(){
    bird.update();
    fg.update();
    pipes.update();
}

//LOOP
function loop(){
    update();
    draw();
    frames++;
    requestAnimationFrame(loop);
}

function mouse(e)
{
    var x = e.pageX - document.getElementById('game-object').offsetLeft;
    var y = e.pageY - document.getElementById('game-object').offsetTop;
    document.getElementById('x').innerHTML = x;
    document.getElementById('y').innerHTML = y;
}



loop();


