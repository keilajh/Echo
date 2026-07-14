import { supabase } from "./supabase.js";


let currentUser;



async function startNotifications(){


const {

data:{
user

}

}= await supabase.auth.getUser();



if(!user){

return;

}



currentUser = user;



listenMessages();



}







function listenMessages(){



supabase

.channel("notification-channel")

.on(

"postgres_changes",

{

event:"INSERT",

schema:"public",

table:"messages",

filter:

`receiver_id=eq.${currentUser.id}`

},


async(payload)=>{


showNotification();


}


)

.subscribe();



}








function showNotification(){


const box =

document.getElementById(
"notificationBox"
);



if(!box){

return;

}





box.innerHTML = `


<div class="notification-title">

💌 New Message

</div>


<div class="notification-text">

Someone sent you a message

</div>


`;





box.style.display="block";





box.onclick=()=>{


window.location.href="inbox.html";


};







setTimeout(()=>{


box.style.display="none";


},5000);



}





startNotifications();