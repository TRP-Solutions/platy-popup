<?php
/*
PlatyPopup is licensed under the Apache License 2.0 license
https://github.com/TRP-Solutions/platy-popup/blob/main/LICENSE.txt
*/
declare(strict_types=1);

require_once __DIR__.'/../../ufo-ajax/lib/ufo.php';
require_once "autoload.php";

$popup = \TRP\PlatyPopup\PlatyPopup::popup_ufo($_GET['platy-popup']??'');

$popup->te('Popup loaded with UfoAjax');

if(isset($_GET['delay'])){
	$popup->el('br');
	$popup->te('Including 0.5 seconds delay');

	usleep(500000);
}

$popup->ufo_output();
