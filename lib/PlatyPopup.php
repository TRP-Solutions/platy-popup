<?php
/*
PlatyPopup is licensed under the Apache License 2.0 license
https://github.com/TRP-Solutions/platy-popup/blob/main/LICENSE.txt
*/
declare(strict_types=1);
namespace TRP\PlatyPopup;

use \TRP\HealDocument\{HealDocument,Plugin,Component};

class PlatyPopup extends Plugin {
	public const UFO_ID_RE = '/^[A-Za-z0-9_-]+$/u';

	// Shadowing static method from \TRP\HealDocument\Plugin
	public static function can_create(string $component_name): bool {
		if($component_name == 'popup_ufo'){
			return false;
		}
		return parent::can_create($component_name);
	}

	public static function popup(Component $parent){
		return new static($parent);
	}

	public static function popup_template(Component $parent, string $name){
		$template = $parent->el('template',['data-tmpl-name'=>$name]);
		return static::popup($template);
	}

	public static function popup_ufo(string $id){
		if(!preg_match(self::UFO_ID_RE,$id)){
			throw new \Exception('Invalid PlatyPopup id');
		}
		return new static(output_id: "platy-popup-temp-$id");
	}

	protected function __construct(protected ?Component $parent = null, protected ?string $output_id = null){
		$this->parent ??= new HealDocument();
		$this->primary_element = $this->parent->el('platy-popup');
	}

	public function ufo_output(){
		if(!isset($this->output_id)){
			throw new \Exception('This PlatyPopup component was not created with PlatyPopup::popup_ufo');
		}
		\Ufo::output($this->output_id, $this->parent);
	}
}
