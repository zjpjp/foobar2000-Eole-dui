
// Comment window.NotifyOthers("bio_imgChange", 0) in scripts/timers.js

// Call it instead of the this.bar.yXXX definitions in const bar_metrics = (horizontal, vertical) => { with imgbar_metrics(nhh * 0.9);

function SimpleButtonManager(){
	this.buttons = {};
	this.cur_btn = null;
	this.cur_btn_down = null;	
	this.g_down = false;	

	this.enabled = false;
	this.addButton = function(name, x, y, w, h, text, tooltip_text, fonClick, fonDbleClick, N_img, H_img, state,opacity){
		this.buttons[name] = new SimpleButton(name, x, y, w, h, text, tooltip_text, fonClick, fonDbleClick, N_img, H_img, state,opacity);
	};
	this.chooseButton = function(x, y){
		if (!this.enabled) { this.cur_btn = null; return null; }
		for (var i in this.buttons) {
			if (this.buttons[i].containXY(x, y) && this.buttons[i].state != ButtonStates.hide && !this.buttons[i].hide) {
				this.cur_btn = this.buttons[i];
				return this.cur_btn;
			}
		}
		this.cur_btn = null;
		return this.cur_btn;		
	};
	this.draw = function(gr){
		for (var i in this.buttons) {
			this.buttons[i].draw(gr);
		}		
	}
	this.on_mouse = function(event, x, y) {
        switch(event) {
            case "move":
				var old = this.cur_btn;
				this.cur_btn = this.chooseButton(x, y);
				if (old == this.cur_btn) {
					this.cur_btn && this.cur_btn.onMouse("move", x, y);		
					if (this.g_down) return;
				} else if (this.g_down && this.cur_btn && this.cur_btn.state != ButtonStates.down) {
					this.cur_btn.onMouse("move", x, y);
					this.cur_btn.changeState(ButtonStates.down);
					return;
				} else {
					var repaint = false;
					if(old){
						old.changeState(ButtonStates.normal);
						old.onMouse("move", x, y);
						repaint = true;
					}
					if(this.cur_btn){
						this.cur_btn.changeState(ButtonStates.hover);
						this.cur_btn.onMouse("move", x, y);
						repaint = true;
					}	
					else g_tooltip.Deactivate();
					if(repaint) window.Repaint();
				}				
			break;
            case "leave":
				this.g_down = false;    
				if (this.cur_btn) {
					this.cur_btn.changeState(ButtonStates.normal);
					window.Repaint();
					this.cur_btn=null;        
				}
				g_tooltip.Deactivate();
			break;
            case "lbtn_up":
				this.g_down = false;      
				if (this.cur_btn_down != null && typeof this.cur_btn_down === 'object') {
					this.cur_btn_down.onClick();
					this.cur_btn_down.onMouse("leave", x, y);
				}
				return (this.cur_btn_down != null && typeof this.cur_btn_down === 'object');				
			break;
            case "lbtn_down":
				this.cur_btn_down = this.chooseButton(x, y);		
				if (this.cur_btn_down) {
					this.g_down = true;	
					this.cur_btn_down.changeState(ButtonStates.down);
					window.Repaint();
				}	
				return (this.cur_btn_down != null && typeof this.cur_btn_down === 'object');
			break;			
		}
	}	
}
function SimpleButton(name, x, y, w, h, text, tooltip_text, fonClick, fonDbleClick, N_img, H_img, state,opacity) {
    this.state = state ? state : ButtonStates.normal;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.name = name;	
    this.text = text;
    this.tooltip_text = tooltip_text;		
    this.fonClick = fonClick;
    this.fonDbleClick = fonDbleClick;
    this.N_img = N_img;
    this.H_img = H_img;   
	this.glyph = "";
	this.glyph_font = null;
	this.glyph_col = null;
	this.glyph_col_hover = null;
	this.opacity = opacity;
	this.first_draw=true;	
	this.tooltip_activated = false;
	if (typeof opacity == "undefined") this.opacity = 255;
	else this.opacity = opacity;

    this.containXY = function (x, y) {
		if(this.x<0) return (window.Width+this.x-this.w <= x) && (x <= window.Width+this.x) && (this.y <= y) && (y <= this.y + this.h);
        else return (this.x <= x) && (x <= this.x + this.w) && (this.y <= y) && (y <= this.y + this.h);
    }
    this.changeState = function (state) {
        var old_state = this.state;
        this.state = state;
		if(this.state==ButtonStates.hover && this.cursor != IDC_HAND) {
			g_cursor.setCursor(IDC_HAND,this.text);
			this.cursor = IDC_HAND;
		} else if(this.cursor != IDC_ARROW && this.state!=ButtonStates.hover && this.state!=ButtonStates.down){
			g_cursor.setCursor(IDC_ARROW,11);	
			this.cursor = IDC_ARROW;
		}			
        return old_state;
    }    
    this.draw = function (gr) {

		if(this.first_draw && this.text!="") {
			this.w = gr.CalcTextWidth(this.text, g_font.normal)+(this.N_img ? this.N_img.Width : 0);
		}
		this.first_draw=false;		

		if(this.x<0) var real_x_position = window.Width+this.x-this.w;
		else var real_x_position = this.x;		

        if (this.state == ButtonStates.hide || this.hide) return;
        var b_img=this.N_img;        
        switch (this.state)
        {
        case ButtonStates.normal:
            b_img=this.N_img;
            break;
        case ButtonStates.hover:
            b_img=this.H_img;
            break;
        case ButtonStates.down:
            break;

        case ButtonStates.hide:
            return;
        }

        if (this.glyph && this.glyph_font) {
            var gcol = (this.state == ButtonStates.hover)
                ? (this.glyph_col_hover || this.glyph_col || colors.normal_txt)
                : (this.glyph_col || colors.normal_txt);
            gr.GdiDrawText(this.glyph, this.glyph_font, gcol,
                real_x_position, this.y, this.w, this.h,
                DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
        } else if (b_img) {
            gr.DrawImage(b_img, real_x_position, this.y, b_img.Width, b_img.Height, 0, 0, b_img.Width, b_img.Height,0,this.opacity);
        }

		if(this.text!="") {
			var text_x = real_x_position + (b_img ? b_img.Width : 0);
			gr.GdiDrawText(this.text, g_font.normal, colors.normal_txt, text_x, this.y, this.w, this.h, DT_LEFT| DT_VCENTER | DT_NOPREFIX);			
		}			

    }

    this.onClick = function () {        
        this.fonClick && this.fonClick();
    }
    this.onDbleClick = function () {
        if(this.fonDbleClick) {this.fonDbleClick && this.fonDbleClick();}
    }    
    this.onMouse = function (state,x,y) {    
		switch(state){
			case 'lbtn_down':
				this.fonDown && this.fonDown();
			break;				
			case 'lbtn_up':
				this.fonUp && this.fonUp();
				if (this.containXY(x, y) && this.state != ButtonStates.hide && !this.hide){
					this.changeState(ButtonStates.hover);
				}
			break;
			case 'dble_click':
				if(this.fonDbleClick) {this.fonDbleClick && this.fonDbleClick();}
				else this.onMouse('lbtn_up',x,y);
			break;
			case 'leave':
				if(this.tooltip_activated){
					this.tooltip_activated = false;
					g_tooltip.Deactivate();
				}
			break;			
			case 'move':
				if(this.text=='' && this.tooltip_text!='' && g_tooltip.activeZone != this.name){
					var tooltip_text = this.tooltip_text;
					g_tooltip.ActivateDelay(tooltip_text, x+10, y+20, globalProperties.tooltip_button_delay, 1200, false, this.name);
					this.tooltip_activated = true;
				} else if(this.tooltip_activated && this.state!=ButtonStates.hover && g_tooltip.activeZone == this.name){
					this.tooltip_activated = false;
					g_tooltip.Deactivate();
				}
			break;					
		}
    }  	
}
var on_size_2Call = false;

var lyrics_btn_h = 21;
var lyrics_glyph_font = gdi.Font("Segoe Fluent Icons", 15, 0);
var lyrics_glyph_left = "\uEDE2";
var lyrics_glyph_right = "\uEDE1";
var g_cursor = new oCursor();
var g_bio_resizing = new Resizing("biography", false, true);
function bioBorderResizeAllowed() {
	try {
		return main_panel_state.isEqual(2) && layout_state.isEqual(0) && lyrics_state.isActive();
	} catch (eBioRA) { return false; }
}
var g_tooltip = new oTooltip();
var btns_manager = new SimpleButtonManager();
btns_manager.addButton("lyricsIncrease",-70, 48, 15, lyrics_btn_h, "Extend Lyrics", "缩小简介宽度", function () {
		lyrics_state.increment(1);
		positionButtons();
		g_tooltip.Deactivate();
		window.Repaint();		
    },false,null,null,ButtonStates.normal,255);
btns_manager.buttons.lyricsIncrease.glyph = lyrics_glyph_left;
btns_manager.buttons.lyricsIncrease.glyph_font = lyrics_glyph_font;
btns_manager.addButton("lyricsReduce",-43, 48, 15, lyrics_btn_h, "Reduce Lyrics", "缩小歌词宽度", function () {
		lyrics_state.decrement(1);
		positionButtons();
		g_tooltip.Deactivate();
		window.Repaint();		
    },false,null,null,ButtonStates.normal,255);
btns_manager.buttons.lyricsReduce.glyph = lyrics_glyph_right;
btns_manager.buttons.lyricsReduce.glyph_font = lyrics_glyph_font;

btns_manager.enabled = show_lyrics_btns;

function positionButtons(){
	btns_manager.buttons.lyricsIncrease.first_draw = true;
	btns_manager.buttons.lyricsIncrease.glyph = lyrics_glyph_left;
	btns_manager.buttons.lyricsIncrease.glyph_font = lyrics_glyph_font;
	btns_manager.buttons.lyricsIncrease.text = "";
	btns_manager.buttons.lyricsIncrease.w = 15;
	btns_manager.buttons.lyricsIncrease.x = -70;
	btns_manager.buttons.lyricsReduce.first_draw = true;
	btns_manager.buttons.lyricsReduce.glyph = lyrics_glyph_right;
	btns_manager.buttons.lyricsReduce.glyph_font = lyrics_glyph_font;
	btns_manager.buttons.lyricsReduce.text = "";
	btns_manager.buttons.lyricsReduce.w = 15;
	btns_manager.buttons.lyricsReduce.x = -43;
	btns_manager.buttons.lyricsReduce.y = 48;
	btns_manager.buttons.lyricsIncrease.y = 48;
	var hideBoth = !lyrics_state.isActive();
	btns_manager.buttons.lyricsReduce.hide = hideBoth;
	btns_manager.buttons.lyricsIncrease.hide = hideBoth;
}

var colors = {};
function get_colors() {
	if(ui.blur.dark){	
		colors.bg = GetGrey(40);			
		colors.faded_txt = GetGrey(245);
		colors.normal_txt = GetGrey(245);
		colors.imgseekbar = GetGrey(255);
	} else {	
		colors.bg = GetGrey(40);				
		colors.faded_txt = GetGrey(100);
		colors.normal_txt = GetGrey(245);		
		colors.imgseekbar = GetGrey(50);
	}	
};
properties = {
	panelName: 'WSHartist_bio',
    globalFontAdjustement: window.GetProperty("MAINPANEL: Global Font Adjustement", 0),
	panelFontAdjustement: window.GetProperty("MAINPANEL: Panel font Adjustement", 0),		
}
positionButtons();
get_colors();
get_font();

var eoleBioDarkTxtCache = null;
function eoleBioDarkTxt() {
	if (eoleBioDarkTxtCache) return eoleBioDarkTxtCache;
	var v = 0;
	try {
		if (typeof get_colors_global === 'function') {
			var keepTxt = colors.normal_txt, keepFaded = colors.faded_txt,
				keepBg = colors.bg, keepSeek = colors.imgseekbar;
			try { get_colors_global(); } catch (e0) {}
			colors.normal_txt = keepTxt;
			colors.faded_txt = keepFaded;
			colors.bg = keepBg;
			colors.imgseekbar = keepSeek;
		}
		if (typeof darkcolors !== 'undefined' && darkcolors && typeof darkcolors.normal_txt === 'number') v = darkcolors.normal_txt;
	} catch (e1) {}
	if (!v) v = (typeof GetGrey === 'function') ? GetGrey(200) : RGB(200, 200, 200);
	eoleBioDarkTxtCache = v;
	return v;
}
var EOLE_BIO_DARK_TXT_H = GetGrey(230);

(function () {
	if (typeof ui === 'undefined' || !ui || typeof ui.getUIColours !== 'function') return;

	var orig_getUIColours = ui.getUIColours;
	ui.getUIColours = function () {

		var customColours = !!(ppt.themed && ppt.themeColour && (ppt.theme == 0 || ppt.theme == 6 || ppt.theme == 7));
		var ret = orig_getUIColours.apply(this, arguments);
		try {
			if (!customColours && eoleDarkState === true && Number(ppt.theme) === 0 &&
				!this.blur.dark && !this.blur.light) {
				this.col.txt = eoleBioDarkTxt();
				this.col.txt_h = EOLE_BIO_DARK_TXT_H;
			}
		} catch (e) {}
		return ret;
	};

	try { ui.getColours(); } catch (e) {}
})();