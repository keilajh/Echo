import { supabase } from "./supabase.js";



async function setOnline(){


const {

data:{
user

}

}= await supabase.auth.getUser();





if(!user){

return;

}





await supabase

.from("profiles")

.update({

online:true,

last_seen:new Date()

})


.eq(

"id",

user.id

);



}







async function setOffline(){



const {

data:{
user

}

}= await supabase.auth.getUser();





if(!user){

return;

}






await supabase

.from("profiles")

.update({

online:false,

last_seen:new Date()

})


.eq(

"id",

user.id

);



}








// User enters app

setOnline();






// User leaves app

window.addEventListener(

"beforeunload",

()=>{

setOffline();

}

);





// Update activity

setInterval(()=>{


setOnline();


},30000);