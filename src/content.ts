export const chapters = [
  {id:'orbit', nav:'Stone House', label:'Kitchen, Bar & Banquet · Wakad', title:'Stone House', note:'Come for dinner. Stay for one more round. Bring everyone back for the big day.', action:'Explore Stone House'},
  {id:'india', nav:'Cloud descent', label:'Pimpri-Chinchwad, Maharashtra', title:'Through the clouds', note:'Follow the descent to Wakad, on the western side of Pune.', action:'See Wakad'},
  {id:'pune', nav:'Wakad', label:'Pimpri-Chinchwad', title:'The way to Wakad', note:'Follow Wakad Road into Kaspate Wasti. We’ll meet you at the stone entrance.', action:'Find Stone House'},
  {id:'arrival', nav:'Arrival', label:'Wakad Road', title:'Welcome to our house', note:'Through the stone façade and into the warm light. There’s a table waiting for your kind of evening.', action:'Step inside'},
  {id:'kitchen', nav:'Kitchen', label:'The kitchen', title:'Order for the table', note:'Start with a mezze platter, pass around the dim sum and save a slice of Chicken Kheema Nanza for the friend who’s running late.', action:'See menu highlights'},
  {id:'bar', nav:'After dark', label:'The bar', title:'Stay for another round', note:'Pull up a chair at our green bar. Start with a cocktail and see who’s playing before you head over.', action:'Explore the club'},
  {id:'terrace', nav:'Terrace', label:'The terrace', title:'Dinner under the lights', note:'Take a seat under the timber pergola and let dinner stretch into the evening.', action:'Book a table'},
  {id:'banquet-entry', nav:'Banquet entrance', label:'Private celebrations · Right-hand entrance', title:'Walk in this way', note:'Follow the front of Stone House to the far right for the separate banquet entrance.', action:'Step into the banquet'},
  {id:'banquet', nav:'Banquet', label:'Private celebrations', title:'Bring everyone together', note:'From the first toast to the last photo, make room for the people you want around you. We’ll talk through the food, the seating and the day itself.', action:'Explore the banquet'},
  {id:'visit', nav:'Visit', label:'Find us in Wakad', title:'See you at Stone House', note:'Wakad Road, Kaspate Wasti, Wakad, Pimpri-Chinchwad, Maharashtra 411057', action:'Plan your visit'},
] as const

export const flightStages = [0, .23, .43, 1, 2, 3, 4, 5, 6, 7] as const
export const venueName = 'Stone House Kitchen, Bar & Banquet'
export const mapsPhotos = 'https://share.google/XIWBcnnw9qkOwoKte'
export const gallery = 'https://www.swiggy.com/restaurants/pune/wakad/stone-house-kitchen-bar-banquet-1391065/dineout/photos'
export const instagram = 'https://www.instagram.com/stonehouse.pune/'

export const phone = '+919145415577'
export const map = 'https://www.google.com/maps/search/?api=1&query=Stone+House+Kitchen+Bar+Banquet+Wakad&query_place_id=ChIJb-dBxs-5wjsRMW9b9rVRgXI'
export const dining = 'https://www.zomato.com/pune/stone-house-kitchen-and-bar-wakad'
export const menu = [
  {group:'From the kitchen', items:['Chicken Kheema Nanza', 'Murgh Dum Kabab', 'Cheese Garlic Naan']},
  {group:'For the table', items:['Mezze Platter', 'Veg Exotic Dim Sum', 'Corn Cheese Balls']},
  {group:'From the bar', items:['Sangria Mojito', 'Fruit Cocktail']},
]

export const reservations = 'https://www.district.in/dining/pune/stone-house-kitchen-and-bar-wakad'

export const pageLabels = {kitchen:'Kitchen',club:'Club',banquet:'Banquet',gallery:'Gallery',visit:'Visit'} as const
