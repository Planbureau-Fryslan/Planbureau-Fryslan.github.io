/*
Gebruik:
Bij eerste storyboard:
	<link rel="stylesheet" type="text/css" href="https://planbureau-fryslan.github.io/dashboards/styles.css">
	<script type="text/javascript" src="https://planbureau-fryslan.github.io/dashboards/script.js"></script>
Bij alle storyboards (dit hele blok wordt gegeven door embedcode_maken.yxwz):
	<div id="<unique_identifier>"></div>
	<script>load_storyboard(unique_identifier,config)</script>
*/


const $ = query => document.querySelector(query), $$ = query => document.querySelectorAll(query)
var dashboardwidth,device

function get_layout(dashboarddiv,config) {
	if (document.body.offsetWidth > 1280) {
		// Gebaseerd op breedte waarop de webpagina het menu links verbergt (regel 46 in https://planbureau.frl/wp-content/themes/fsp/assets/js/functions.js?x80738&ver=6.9.1)
		// Desktop layout
		dashboardwidth = config.storyWidth+'px'
		device = 'D'
	} else if (document.body.offsetWidth > 500) {
		// Tablet layout
		dashboardwidth = config.storyWidth+'px'
		device = 'T'
	} else {
		// Phone layout
		dashboardwidth = `${dashboarddiv.offsetWidth}px`
		device = 'P'
	}
	console.log(`${device == 'D' ? 'Desktop' : device == 'T' ? 'Tablet' : device == 'P' ? 'Phone' : null} gedetecteerd`)
}


function load_storyboard(container,config) {
	/*
	container: id van de div waar het storyboard in geplaatst wordt
	config: een object met:
		- workbookname: De naam van het workbook in Tableau Public
		- storyWidth: de breedte (px) van het storyboard
		- StoryButtonWidth (optioneel; standaard 150px): de breedte (px) van de knoppen van het storyboard
		- dashboards: een array van objecten voor alle dashboards, waarbij elk object deze keys heeft:
			- name: De naam van het dashboards (in Tableau)
			- caption: Het label dat in de storyboardknop moet komen.
			- heights: De hoogtes van de dashboards: Desktop, Tablet en Phone
		De configuratie in 'config' kan gegenereerd worden met de Alteryx App embedcode_maken.yxwz
	*/
	const storyboardcontainer = $(`#${container}`)
	console.log('container:',container)


	const storybuttonscontainer = document.createElement('div')
	storybuttonscontainer.id = `${container}_storybuttonscontainer`
	storybuttonscontainer.classList.add('storybuttonscontainer')
	storyboardcontainer.appendChild(storybuttonscontainer)
	
	const storybuttons = document.createElement('div')
	storybuttons.id = `${container}_storybuttons`
	storybuttons.classList.add('storybuttons')
	storybuttonscontainer.appendChild(storybuttons)

	const dashboarddiv = document.createElement('div')
	dashboarddiv.id = `${container}_dashboard`
	dashboarddiv.classList.add('dashboard')
	storyboardcontainer.appendChild(dashboarddiv)

	if (device == null) {
		// get_layout alleen uitvoeren bij het eerste dashboard, omdat dit voor alle dashboards hetzelfde is (alleen afhankelijk van breedte van het scherm)
		get_layout(dashboarddiv,config)
	}
	if (device == 'P') {
		// Wat ruimte creëren t.o.v. i-knop.
		storyboardcontainer.style.paddingTop = '1em'
	}

	const StoryButtonWidth = config.StoryButtonWidth ? config.StoryButtonWidth : 150
	const num_dashboards = config.dashboards.length
	storybuttons.style.width = `${StoryButtonWidth * num_dashboards}px`
	storybuttonscontainer.style.width = dashboardwidth;
	
	for (let dashboard of config.dashboards) {
		console.log('dashboard',dashboard)
		let dashboardheight = dashboard.heights[device]
		console.log(dashboard.name,dashboard.heights,dashboardheight)
		if ((device == 'D' || device == 'T') && dashboardheight < 500) {
			// Ervoor zorgen dat het embedding-script van Tableau Public niet alsnog de Phone-layout geeft.
			dashboardheight = 500
		}
		storybuttons.innerHTML += `<div class="storybutton" style="width: ${StoryButtonWidth}px" onclick="switch_view('${container}','${dashboard.name}')" id="button_${container}_${dashboard.name}">${dashboard.caption}</div>`
		content = `<div class='tableauContainer' id='tableau_${container}_${dashboard.name}'>
				<div class='tableauPlaceholder' id='viz_${container}_${dashboard.name}' style='position: relative'>
					<object class='tableauViz'  style='display:none;width:${dashboardwidth};height:${dashboardheight+27}px'>
						<param name='host_url' value='https%3A%2F%2Fpublic.tableau.com%2F' />
						<param name='embed_code_version' value='3' />
						<param name='path' value='views&#47;${config.workbookname}&#47;${dashboard.name}?:language=nl-NL&amp;:embed=true&amp;:sid=&amp;:redirect=auth' />
						<param name='toolbar' value='yes' />
						<param name='animate_transition' value='yes' />
						<param name='display_static_image' value='no' />
						<param name='display_spinner' value='yes' />
						<param name='display_overlay' value='yes' />
						<param name='display_count' value='yes' />
						<param name='language' value='nl-NL' />
					</object>
				</div></div>`
		dashboarddiv.innerHTML += content;
		var vizElement = $(`#viz_${container}_${dashboard.name}`).getElementsByTagName('object')[0];
		var scriptElement = document.createElement('script');
		scriptElement.src = 'https://public.tableau.com/javascripts/api/viz_v1.js';
		vizElement.parentNode.insertBefore(scriptElement, vizElement);
	}
	switch_view(container,config.dashboards[0].name)
}

function switch_view(container,name) {
	$(`#${container}`).querySelectorAll('.storybutton.active, .tableauContainer.active').forEach((node,index) => {node.classList.remove('active')})
	$(`#button_${container}_${name}`).classList.add('active')
	$(`#tableau_${container}_${name}`).classList.add('active')
}