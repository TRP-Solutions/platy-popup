<?php
/*
PlatyPopup is licensed under the Apache License 2.0 license
https://github.com/TRP-Solutions/platy-popup/blob/main/LICENSE.txt
*/
declare(strict_types=1);

require_once "autoload.php";

\TRP\HealDocument\HealDocument::register_plugin('\TRP\MintMarkup\MintMarkup');
\TRP\HealDocument\HealDocument::register_plugin('\TRP\PlatyPopup\PlatyPopup');

$doc = new \TRP\MintMarkup\Document('PlatyPopup', lang: 'en');
$doc->stylesheet(
	'../lib/PlatyPopup.css',
);
$doc->style(<<<CSS
input {
	margin: .25rem .5rem;
}
.button-area {
	display: flex;
	gap: 2rem;
	margin: 1rem;
	margin-bottom: 2rem;
}
.space-between {
	justify-content: space-between;
}
.code {
	margin: 1rem;
	display: inline-block;
	border: 1px solid black;
	padding: .5rem 1rem;
}

.code * {
	margin: 0px;
	padding: 0px;
}

.scrollable {
	height: 300px;
	width: 800px;
	overflow: scroll;
	border: 1px solid black;
	padding: .5rem 1rem;
	position: relative;
}

.scrollable .spacing {
	margin: 1rem 0rem;
	border: 1px dashed #888;
	height: 500px;
}
CSS);
$doc->javascript(
	'../lib/PlatyPopup.js',
	'../../tiny-template/TinyTemplate.js',
	'../../ufo-ajax/lib/ufo.js',
);
$js = <<<JS
function popup_closed(){
	var outer_input = this.anchor.parentElement.querySelector('input');
	var inner_input = this.popup.querySelector('input');
	outer_input.value = inner_input.value;
}

function popup_opened(){
	var outer_input = this.anchor.parentElement.querySelector('input');
	var inner_input = this.popup.querySelector('input');
	inner_input.value = outer_input.value;
}
JS;
$doc->script()->te($js);


$header = $doc->header();
$header->el('h1')->te('PlatyPopup');

$div = $doc->el('div',['class'=>'button-area']);
$div->button('Popup',onclick:"PlatyPopup.open(this, {template:'popup_template_1'});");
$div->button('Other popup',onclick:"PlatyPopup.open(this, {template:'popup_template_2'});");
$div->button('Popup above',onclick:"PlatyPopup.open(this, {template:'popup_template_1', position:'above'});");
$div->button('Popup to the left',onclick:"PlatyPopup.open(this, {template:'popup_template_1', position:'left'});");
$div->button('Popup to the right',onclick:"PlatyPopup.open(this, {template:'popup_template_1', position:'right'});");
$div = $doc->el('div',['class'=>'button-area space-between']);
$div->button('Popup to the left with too little space',onclick:"PlatyPopup.open(this, {template:'popup_template_1', position:'left'});");
$div->button('Popup to the right with too little space',onclick:"PlatyPopup.open(this, {template:'popup_template_1', position:'right'});")->at(['style'=>'justify-self:end;']);
$div = $doc->el('div',['class'=>'button-area']);
$div->button('Popup with UfoAjax',onclick:"PlatyPopup.open(this, {url:'ufo-popup.php'});");
$div->button('Popup with UfoAjax (delayed)',onclick:"PlatyPopup.open(this, {url:'ufo-popup.php?delay'});");
$div->button('Non-cached popup with input',onclick:"PlatyPopup.open(this, {template:'popup_with_input'});");
$div->button('Cached popup with input',onclick:"PlatyPopup.open(this, {template:'popup_with_input',cache:true});");
$subdiv = $doc->el('div');
$subdiv->labelled_input('Value from popup');
$subdiv->button('Popup with onclose:popup_closed',onclick:"PlatyPopup.open(this, {template:'popup_with_input',onclose:popup_closed});");
$subdiv = $doc->el('div');
$subdiv->labelled_input('Value to popup');
$subdiv->button('Popup with onopen:popup_opened',onclick:"PlatyPopup.open(this, {template:'popup_with_input',onopen:popup_opened});");
$subdiv = $doc->el('div');
$subdiv->labelled_input('Value in popup');
$subdiv->button('Popup with onopen and onclose',onclick:"PlatyPopup.open(this, {template:'popup_with_input',onopen:popup_opened,onclose:popup_closed});");

$popup = $doc->popup_template('popup_template_1');
$popup->te('Popup Template 1');

$popup = $doc->popup_template('popup_template_2');
$popup->te('Popup Template 2');

$popup = $doc->popup_template('popup_with_input');
$popup->labelled_input('Popup with input');

$div = $doc->el('div',['class'=>'code']);
$div->el('p')->te('Event Handlers');
$div->el('pre')->te($js);

$div = $doc->el('div',['class'=>'scrollable']);
$div->button('Popup',onclick:"PlatyPopup.open(this, {template:'popup_template_1'});");
$div->el('div',['class'=>'spacing']);
$div->button('Popup',onclick:"PlatyPopup.open(this, {template:'popup_template_1'});");

echo $doc;
