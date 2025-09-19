<?php
/*
PlatyPopup is licensed under the Apache License 2.0 license
https://github.com/TRP-Solutions/platy-popup/blob/main/LICENSE.txt
*/
declare(strict_types=1);

spl_autoload_register(function($name){
	$name = explode('\\',$name);
	if($name[0] == 'TRP'){
		$lib = $name[1];
		$lib = strtolower(preg_replace('/([a-z])([A-Z])/','$1-$2',$lib));
		$class = $name[2];
		$file = __DIR__."/../../$lib/lib/$class.php";
		if(file_exists($file)){
			require_once $file;
		}
	}
});
