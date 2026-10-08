/*
PlatyPopup is licensed under the Apache License 2.0 license
https://github.com/trp-solutions/PlatyPopup/blob/main/LICENSE
*/
class PlatyPopup {
	// PlatyPopup.options is for external configuration
	static options = {};

	// These properties are for internal use
	static active = undefined;
	static lastMousedownTarget = undefined;

	static open(anchor, options){
		options = options || {};

		const uses_template_option = typeof options.template != 'undefined';
		const uses_url_option = typeof options.url != 'undefined';
		const template_parent = options.template_parent || document.body;

		if((uses_template_option || uses_url_option) && typeof (TinyTemplate||{}).activate != 'function'){
			console.error('PlatyPopup Error: Missing dependency TinyTemplate');
			return;
		}
		if(uses_url_option && typeof (Ufo||{}).get != 'function'){
			console.error('PlatyPopup Error: Missing dependency UfoAjax');
			return;
		}

		let popup;
		if(options.cache && anchor.platyPopupCache instanceof Element){
			popup = anchor.platyPopupCache;
		} else if(uses_url_option){
			if(uses_template_option){
				const template_name = "platy-popup-temp-"+options.template;
				const template_elem = template_parent.querySelector('template[data-tmpl-name="'+template_name+'"]');
				if(template_elem && template_elem.content.childElementCount > 0){
					popup = TinyTemplate.activate(template_name, {}, template_parent, true);
				}
			}
			if(!popup){
				popup = this.ufo_get(options.url, options.template, template_parent);
			}
		} else if(uses_template_option){
			popup = TinyTemplate.activate(options.template, {}, template_parent, true);
		} else if(options.popup instanceof Element){
			popup = options.popup;
		}
		if(!popup){
			console.error('PlatyPopup Error: Failed opening popup. %o is not an Element', popup);
			return;
		}

		if(options.cache && typeof anchor.platyPopupCache == 'undefined'){
			anchor.platyPopupCache = popup;
		}

		const instance = new PlatyPopup(popup, anchor, options);
		instance.open();

		return instance;
	}

	static loading_popup(){
		if(TinyTemplate && TinyTemplate.activate){
			var popup = TinyTemplate.activate('platy-popup-loading', {}, undefined, true);
		}
		if(!popup){
			popup = document.createElement('platy-popup');
		}
		popup.dataset.platyPopupLoading = '';
		return popup;
	}

	static ufo_get(url, template_name, template_parent){
		const popup = this.loading_popup();
		const delimiter = (url.indexOf('?')==-1 ? "?" : "&");
		const id = Math.random().toString(32).substring(2);
		popup.dataset.platyPopupTarget = id;

		if(!Ufo.callback_functions.platy_popup_fetched){
			// preparing callback for when the Ufo request outputs content on the 'platy-popup' channel
			Ufo.callback_functions.platy_popup_fetched = ()=>this.ufo_fetched_callback();
			Ufo.callback_add('platy-popup','inner','platy_popup_fetched');
		}

		// creating template that Ufo::output can target
		const template = document.createElement('template');
		const name = "platy-popup-temp-"+(template_name || id);
		template.dataset.tmplName = name;
		template.id = name;
		template.dataset.platyPopupTarget = id;
		template.dataset.platyPopupState = 'fetching';
		if(typeof template_name == 'undefined'){
			template.dataset.platyPopupTemporary = '';
		}
		template_parent.appendChild(template);

		// sending the request along with the id for the target template
		Ufo.get('platy-popup',url + delimiter + 'platy-popup=' + id);

		return popup;
	}

	// Callbacks and event handlers
	static ufo_fetched_callback(){
		const templates = document.querySelectorAll('template[data-tmpl-name][data-platy-popup-target]');
		for(let i=0; i < templates.length; i++){
			let template = templates[i];
			let template_is_fetching = template.dataset.platyPopupState == 'fetching';
			if(template_is_fetching){
				if(template.content.childElementCount > 0){
					template.dataset.platyPopupState = 'ready';
				} else {
					continue;
				}
			}
			if(this.active && this.active.popup.dataset.platyPopupTarget == template.dataset.platyPopupTarget){
				let new_popup = TinyTemplate.activate(template.dataset.tmplName, {}, template.parentElement, true);
				this.active.replace(new_popup);
				this.active.onready();
			}
			if(typeof template.dataset.platyPopupTemporary != 'undefined'){
				template.remove();
			} else {
				delete template.dataset.platyPopupTarget;
			}
		}
	}

	static mousedown_monitor(event) {
		PlatyPopup.lastMousedownTarget = event.target;
	}

	static mouseup_monitor(event) {
		if(PlatyPopup.active){
			const popup = PlatyPopup.active.popup;
			if(
				!popup.contains(event.target)
				&& !popup.contains(PlatyPopup.lastMousedownTarget)
			) {
				event.PlatyPopupClosedAnchor = PlatyPopup.active.anchor;
				PlatyPopup.active.close();
			}
			PlatyPopup.lastMousedownTarget = undefined;
		}
	}

	// Internal helper methods
	static find_position(element){
		var x = element.offsetLeft;
		var y = element.offsetTop;
		var offsetParent = element.offsetParent;
		element = element.parentElement;
		while(element && element != offsetParent){
			x -= element.scrollLeft;
			y -= element.scrollTop;
			element = element.parentElement;
		}
		element = offsetParent;

		while (element
			&& (
					!this.overflow_is_scroll_or_auto(element)
					&& getComputedStyle(element)["position"]!="absolute"
				||
					element.dataset.platyPopupParent == 'no'
			)) {
			x += element.offsetLeft - element.scrollLeft;
			y += element.offsetTop - element.scrollTop;
			element = element.offsetParent;
		}

		if(!element || element.tagName=="HTML") element = document.body;
		return {x: x, y: y, parent: element};
	}

	static overflow_is_scroll_or_auto(element){
		var overflow = getComputedStyle(element).getPropertyValue("overflow");
		// if overflow-x and overflow-y is different, Edge returns an empty string for overflow
		overflow = overflow ? overflow.split(' ') : [
			getComputedStyle(element).getPropertyValue("overflow-x"),
			getComputedStyle(element).getPropertyValue("overflow-y")
		];
		return overflow.indexOf('auto') != -1 || overflow.indexOf('scroll') != -1;
	}

	static css_property(property, element, fallback_element){
		while(element && !value){
			var value = getComputedStyle(element).getPropertyValue('--platy-popup-'+property);
			element = element.parentElement;
		}
		if(!value && fallback_element){
			return this.css_property(property, fallback_element);
		}
		return value;
	}

	// Public instance methods
	constructor(popup, anchor, options){
		this.popup = popup;
		this.anchor = anchor;
		this.position = options.position || 'below';
		if(typeof options.onopen == 'function'){
			this.onopen = options.onopen;
		}
		if(typeof options.onready == 'function'){
			this.onready = options.onready;
		}
		if(typeof options.onclose == 'function'){
			this.onclose = options.onclose;
		}
		this.calculcate_coordinates();
	}

	open(){
		if(PlatyPopup.active){
			PlatyPopup.active.close();
		}
		PlatyPopup.active = this;

		if(this.position == 'left'){
			this.place_left();
		} else if(this.position == 'right'){
			this.place_right();
		} else if(this.position == 'above'){
			this.place_above();
		} else {
			this.place_below();
		}

		document.addEventListener("mousedown", PlatyPopup.mousedown_monitor, true);
		document.addEventListener("mouseup", PlatyPopup.mouseup_monitor, true);

		this.onopen();
		if(typeof this.popup.dataset.platyPopupLoading == 'undefined'){
			this.onready();
		}
	}

	calculcate_coordinates(){
		const position = PlatyPopup.find_position(this.anchor);
		this.anchor_left = position.x;
		this.anchor_right = position.x + this.anchor.offsetWidth;
		this.anchor_halfwidth = Math.floor(this.anchor.offsetWidth/2);
		this.anchor_x = this.anchor_left + this.anchor_halfwidth;
		this.anchor_top = position.y;
		this.anchor_bottom = position.y + this.anchor.offsetHeight;
		this.anchor_halfheight = Math.floor(this.anchor.offsetHeight/2);
		this.anchor_y = this.anchor_top + this.anchor_halfheight;
		this.anchor_offset_parent = position.parent;
		this.pointer_size = PlatyPopup.css_property('pointer-size', this.popup, this.anchor_offset_parent);
	}

	place_above(){
		this.anchor_x_offset = undefined;
		this.anchor_y_offset = '-'+this.pointer_size;
		this.popup.dataset.platyPopup = 'above';
		if(this.popup.parentElement != this.anchor_offset_parent){
			this.anchor_offset_parent.appendChild(this.popup);
		}
		this.center();
	}

	place_below(){
		this.anchor_x_offset = undefined;
		this.anchor_y_offset = this.pointer_size;
		this.popup.dataset.platyPopup = 'below';
		if(this.popup.parentElement != this.anchor_offset_parent){
			this.anchor_offset_parent.appendChild(this.popup);
		}
		this.center();
	}

	place_left(){
		this.anchor_x_offset = '-'+this.pointer_size;
		this.anchor_y_offset = undefined;
		this.popup.dataset.platyPopup = 'left';
		if(this.popup.parentElement != this.anchor_offset_parent){
			this.anchor_offset_parent.appendChild(this.popup);
		}
		this.center();
	}

	place_right(){
		this.anchor_x_offset = this.pointer_size;
		this.anchor_y_offset = undefined;
		this.popup.dataset.platyPopup = 'right';
		if(this.popup.parentElement != this.anchor_offset_parent){
			this.anchor_offset_parent.appendChild(this.popup);
		}
		this.center();
	}

	center(){
		const boundingRect = this.popup.getBoundingClientRect();
		let top = this.anchor_bottom;
		let left = this.anchor_right;

		if(this.position == 'below' || this.position == 'above'){
			let popup_halfwidth = boundingRect.width/2;
			left = this.anchor_x - popup_halfwidth;
			if(left < 0){
				left = this.anchor_left;
				this.place_pointer(this.anchor_halfwidth+'px');
			} else {
				this.place_pointer(popup_halfwidth+'px');
			}
		} else if(this.position == 'left'){
			left = this.anchor_left - boundingRect.width;
			if(left < 0){
				this.position = 'right';
				this.place_right();
				return;
			}
		}

		if(this.position == 'left' || this.position == 'right'){
			let popup_halfheight = boundingRect.height/2;
			top = this.anchor_y - popup_halfheight;
			const pointer_x = this.position=='left' ? '-1 * ' : '100% + ';
			if(top < 0){
				top = this.anchor_top;
				this.place_pointer(this.anchor_halfheight+'px');
			} else {
				this.place_pointer(popup_halfheight+'px');
			}
		} else if(this.position == 'above'){
			top = this.anchor_top - boundingRect.height;
			if(top < 0){
				this.position = 'below';
				this.place_below();
				return;
			}
		}
		this.place(left, top);
	}

	replace(new_popup){
		new_popup.dataset.platyPopup = this.popup.dataset.platyPopup;
		this.popup.replaceWith(new_popup);
		this.popup = new_popup;
		this.center();
	}

	close(){
		this.popup.remove();
		if(PlatyPopup.active === this){
			PlatyPopup.active = undefined;
			document.removeEventListener("mousedown", PlatyPopup.mousedown_monitor, true);
			document.removeEventListener("mouseup", PlatyPopup.mouseup_monitor, true);
		}
		this.onclose();
	}

	// Event handling endpoints
	onopen(){

	}

	onready(){

	}

	onclose(){

	}

	// Internal instance methods
	place_pointer(position){
		this.popup.style.setProperty('--platy-popup-pointer-position', position);
	}

	place(x, y){
		let left = x+'px';
		let top = y+'px';
		if(this.anchor_x_offset){
			left = 'calc('+this.anchor_x_offset+' + '+left+')';
		}
		if(this.anchor_y_offset){
			top = 'calc('+this.anchor_y_offset+' + '+top+')';
		}
		this.popup.style.left = left;
		this.popup.style.top = top;
	}
}
