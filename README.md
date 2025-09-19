# PlatyPopup
JavaScript component for interactive Popups.

## Dependencies

* [HealDocument](https://github.com/TRP-Solutions/heal-document)
* [TinyTemplate](https://github.com/TRP-Solutions/tiny-template)
* [UfoAjax](https://github.com/TRP-Solutions/ufo-ajax)

In addition, the sample uses [MintMarkup](https://github.com/TRP-Solutions/mint-markup)

## JavaScript class
```JavaScript
PlatyPopup.open(anchor, options)
````
* `anchor` is the element that the popup will position itself relative to.
* `options` is an object using some of these properties:
	* `url` (string): If this is present, an Ufo request is sent to the given URL to fetch the popup element.
	* `template` (string): If this is present, the popup element is created from a TinyTemplate with the given name.
	* `popup` (Element): If this is present, it is used directly as the popup element. The element given should be a `<platy-popup>` element.
	* `cache` (boolean): If `true` the popup element is cached on the anchor and reused the next time a popup is to be opened on the same anchor.
	* `position` (enum-like string:`"below"`|`"above"`|`"left"`|`"right"`): Determines where the popup is places in relation to the anchor. Defaults to `"below"`.
	* `onopen` (function): If this is present, it is attached to the PlatyPopup instance object and called when the popup is opened.
	* `onclose` (function): If this is present, it is attached to the PlatyPopup instance object and called when the popup is closed.

The currently open popup can be access through `PlatyPopup.active`. Calling `PlatyPopup.active.close()` with close any current open popup.

## HealDocument Plugin
```PHP
\TRP\HealDocument\HealDocument::register_plugin('\TRP\PlatyPopup\PlatyPopup');
```

Registering this plugin adds two methods to other Heal Components:
* `$element->popup()` creates and returns a `<platy-popup>` element.
* `$element->popup_template(string $name)` creates a TinyTemplate compatible template element with a popup element. `$name` is the name of the template. Returns the popup element.

## UfoAjax integration
```PHP
\TRP\PlatyPopup\PlatyPopup::popup_ufo(string $id)
```

This method takes a temporary template id and returns a `PlatyPopup` component.

When `PlatyPopup` component is created in this way, the `$popup->ufo_output()` method can be used to output the component via Ufo to a template prepared by the JavaScript class.

## CSS
The JavaScript controls the positioning of the popup element by using the CSS properties `top` and `left` and assumes `position:absolute` is set.

`lib/PlatyPopup.css` supplies a baseline styling, and additional styling should applied to match the look and feel of the site.

### Pointer
The popup's pointer is created using CSS and a custom property `--platy-popup-pointer-position` is used to specify the pointer position along with the `data-platy-popup` HTML attribute.

* When `data-platy-popup` is `"below"` or `"above"` the pointer position is intended as `top:var(--platy-popup-pointer-position)`.
* When `data-platy-popup` is `"left"` or `"right"` the pointer position is intended as `left:var(--platy-popup-pointer-position)`.

